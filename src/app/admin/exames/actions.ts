"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth";
import { uploadPdf, deletePdf } from "@/lib/storage";
import { examUploadSchema } from "@/lib/validations";
import { logEvent } from "@/lib/logger";
import { maskCpf } from "@/lib/utils";

type ActionResult = { ok: true; message: string } | { ok: false; error: string };

export async function uploadExamAction(formData: FormData): Promise<ActionResult> {
  let session;
  try {
    session = await requireUser();
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Não autorizado." };
  }

  const file = formData.get("file");
  if (!(file instanceof File) || file.size === 0) {
    return { ok: false, error: "Selecione um arquivo PDF." };
  }

  if (file.type !== "application/pdf" && !file.name.toLowerCase().endsWith(".pdf")) {
    return { ok: false, error: "O arquivo precisa estar no formato PDF." };
  }

  const MAX = 25 * 1024 * 1024;
  if (file.size > MAX) {
    return { ok: false, error: "Arquivo maior que 25MB." };
  }

  const parsed = examUploadSchema.safeParse({
    patientName: String(formData.get("patientName") || "").trim(),
    patientCpf: String(formData.get("patientCpf") || ""),
    protocol: String(formData.get("protocol") || "").trim(),
  });
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message || "Dados inválidos." };
  }

  // protocolo único
  const dup = await prisma.exam.findUnique({ where: { protocol: parsed.data.protocol } });
  if (dup) {
    return { ok: false, error: "Já existe um exame com esse protocolo." };
  }

  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);

  let uploaded;
  try {
    uploaded = await uploadPdf(buffer, file.name || `${parsed.data.protocol}.pdf`);
  } catch (e) {
    console.error("Falha no upload para storage:", e);
    return {
      ok: false,
      error:
        "Não foi possível enviar o arquivo para o storage. Verifique a configuração do FTP.",
    };
  }

  await prisma.exam.create({
    data: {
      patientName: parsed.data.patientName,
      patientCpf: parsed.data.patientCpf,
      protocol: parsed.data.protocol,
      ftpPath: uploaded.ftpPath,
      fileName: uploaded.fileName,
      uploadedById: session.userId,
    },
  });

  await logEvent({
    action: "EXAM_UPLOADED",
    userId: session.userId,
    details: `Exame "${parsed.data.protocol}" para CPF ${maskCpf(parsed.data.patientCpf)} carregado.`,
  });

  revalidatePath("/admin/exames");
  revalidatePath("/admin");

  return { ok: true, message: "Exame enviado com sucesso!" };
}

export async function deleteExamAction(examId: string): Promise<ActionResult> {
  let session;
  try {
    session = await requireUser();
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Não autorizado." };
  }

  const exam = await prisma.exam.findUnique({ where: { id: examId } });
  if (!exam) return { ok: false, error: "Exame não encontrado." };

  try {
    await deletePdf(exam.ftpPath);
  } catch {
    /* segue apagando do DB mesmo se falhar no storage */
  }

  await prisma.exam.delete({ where: { id: examId } });

  await logEvent({
    action: "EXAM_DELETED",
    userId: session.userId,
    details: `Exame "${exam.protocol}" removido.`,
  });

  revalidatePath("/admin/exames");
  return { ok: true, message: "Exame removido." };
}
