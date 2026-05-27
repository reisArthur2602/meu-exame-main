"use server";

import { revalidatePath } from "next/cache";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { userCreateSchema, userUpdateSchema } from "@/lib/validations";
import { logEvent } from "@/lib/logger";

type ActionResult = { ok: true; message: string } | { ok: false; error: string };

export async function createUserAction(formData: FormData): Promise<ActionResult> {
  let session;
  try {
    session = await requireAdmin();
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Não autorizado." };
  }

  const parsed = userCreateSchema.safeParse({
    name: String(formData.get("name") || "").trim(),
    email: String(formData.get("email") || "").trim().toLowerCase(),
    password: String(formData.get("password") || ""),
    role: String(formData.get("role") || "DEFAULT"),
  });
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message || "Dados inválidos." };
  }

  const exists = await prisma.user.findUnique({ where: { email: parsed.data.email } });
  if (exists) {
    return { ok: false, error: "Já existe um usuário com esse email." };
  }

  const hash = await bcrypt.hash(parsed.data.password, 10);

  const newUser = await prisma.user.create({
    data: {
      name: parsed.data.name,
      email: parsed.data.email,
      password: hash,
      role: parsed.data.role,
    },
  });

  await logEvent({
    action: "USER_CREATED",
    userId: session.userId,
    details: `Usuário "${newUser.email}" criado com role ${newUser.role}.`,
  });

  revalidatePath("/admin/membros");
  return { ok: true, message: "Usuário criado com sucesso." };
}

export async function updateUserAction(formData: FormData): Promise<ActionResult> {
  let session;
  try {
    session = await requireAdmin();
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Não autorizado." };
  }

  const password = String(formData.get("password") || "");

  const parsed = userUpdateSchema.safeParse({
    id: String(formData.get("id") || ""),
    name: String(formData.get("name") || "").trim(),
    email: String(formData.get("email") || "").trim().toLowerCase(),
    role: String(formData.get("role") || "DEFAULT"),
    active: formData.get("active") === "on",
    password: password || undefined,
  });
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message || "Dados inválidos." };
  }

  const existing = await prisma.user.findUnique({ where: { id: parsed.data.id } });
  if (!existing) return { ok: false, error: "Usuário não encontrado." };

  // não pode rebaixar a si mesmo
  if (parsed.data.id === session.userId && parsed.data.role !== "ADMIN") {
    return { ok: false, error: "Você não pode remover seu próprio acesso de admin." };
  }
  if (parsed.data.id === session.userId && !parsed.data.active) {
    return { ok: false, error: "Você não pode desativar a si mesmo." };
  }

  // email único
  if (parsed.data.email !== existing.email) {
    const dup = await prisma.user.findUnique({ where: { email: parsed.data.email } });
    if (dup) return { ok: false, error: "Email já em uso." };
  }

  const data: {
    name: string;
    email: string;
    role: "ADMIN" | "DEFAULT";
    active: boolean;
    password?: string;
  } = {
    name: parsed.data.name,
    email: parsed.data.email,
    role: parsed.data.role,
    active: parsed.data.active,
  };

  if (parsed.data.password) {
    data.password = await bcrypt.hash(parsed.data.password, 10);
  }

  await prisma.user.update({ where: { id: parsed.data.id }, data });

  await logEvent({
    action: "USER_UPDATED",
    userId: session.userId,
    details: `Usuário "${existing.email}" atualizado.`,
  });

  revalidatePath("/admin/membros");
  return { ok: true, message: "Usuário atualizado." };
}

export async function deleteUserAction(userId: string): Promise<ActionResult> {
  let session;
  try {
    session = await requireAdmin();
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Não autorizado." };
  }

  if (userId === session.userId) {
    return { ok: false, error: "Você não pode excluir a si mesmo." };
  }

  const target = await prisma.user.findUnique({
    where: { id: userId },
    include: { _count: { select: { exams: true } } },
  });
  if (!target) return { ok: false, error: "Usuário não encontrado." };

  if (target._count.exams > 0) {
    return {
      ok: false,
      error:
        "Não é possível excluir: este usuário possui exames vinculados. Desative-o em vez de excluir.",
    };
  }

  await prisma.user.delete({ where: { id: userId } });

  await logEvent({
    action: "USER_DELETED",
    userId: session.userId,
    details: `Usuário "${target.email}" excluído.`,
  });

  revalidatePath("/admin/membros");
  return { ok: true, message: "Usuário excluído." };
}
