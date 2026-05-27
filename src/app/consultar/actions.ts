"use server";

import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { consultExamSchema } from "@/lib/validations";
import { logEvent } from "@/lib/logger";

type ConsultResult =
  | { ok: true; examId: string; fileName: string; patientName: string }
  | { ok: false; error: string };

export async function consultExam(formData: FormData): Promise<ConsultResult> {
  const raw = {
    cpf: String(formData.get("cpf") || ""),
    protocol: String(formData.get("protocol") || "").trim(),
  };

  const parsed = consultExamSchema.safeParse(raw);
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    return { ok: false, error: issue?.message || "Dados inválidos." };
  }

  const exam = await prisma.exam.findFirst({
    where: {
      patientCpf: parsed.data.cpf,
      protocol: parsed.data.protocol,
    },
  });

  if (!exam) {
    await logEvent({
      action: "EXAM_ACCESS_DENIED",
      details: `Tentativa de consulta sem sucesso. CPF: ${parsed.data.cpf.slice(0, 3)}***. Protocolo: ${parsed.data.protocol}`,
    });
    return {
      ok: false,
      error: "Não encontramos um exame com esses dados. Verifique o CPF e o protocolo.",
    };
  }

  await logEvent({
    action: "EXAM_ACCESSED",
    details: `Exame "${exam.protocol}" acessado por consulta pública.`,
  });

  return {
    ok: true,
    examId: exam.id,
    fileName: exam.fileName,
    patientName: exam.patientName,
  };
}
