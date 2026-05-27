"use server";

import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { createSession, destroySession } from "@/lib/auth";
import { loginSchema } from "@/lib/validations";
import { logEvent } from "@/lib/logger";

export async function loginAction(formData: FormData): Promise<{ error?: string }> {
  const raw = {
    email: String(formData.get("email") || "").trim().toLowerCase(),
    password: String(formData.get("password") || ""),
  };

  const parsed = loginSchema.safeParse(raw);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message || "Dados inválidos." };
  }

  const user = await prisma.user.findUnique({ where: { email: parsed.data.email } });
  if (!user || !user.active) {
    await logEvent({
      action: "USER_LOGIN_FAILED",
      details: `Tentativa de login com email não cadastrado ou inativo: ${parsed.data.email}`,
    });
    return { error: "Email ou senha incorretos." };
  }

  const valid = await bcrypt.compare(parsed.data.password, user.password);
  if (!valid) {
    await logEvent({
      action: "USER_LOGIN_FAILED",
      userId: user.id,
      details: `Senha incorreta para ${user.email}`,
    });
    return { error: "Email ou senha incorretos." };
  }

  await createSession({
    userId: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
  });

  await logEvent({
    action: "USER_LOGIN",
    userId: user.id,
    details: `Login realizado com sucesso por ${user.email}`,
  });

  redirect("/admin");
}

export async function logoutAction(): Promise<void> {
  await destroySession();
  redirect("/login");
}
