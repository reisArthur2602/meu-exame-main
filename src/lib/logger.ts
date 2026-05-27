import "server-only";
import { headers } from "next/headers";
import { prisma } from "./prisma";

export type LogAction =
  | "USER_LOGIN"
  | "USER_LOGIN_FAILED"
  | "USER_LOGOUT"
  | "USER_CREATED"
  | "USER_UPDATED"
  | "USER_DELETED"
  | "EXAM_UPLOADED"
  | "EXAM_DELETED"
  | "EXAM_ACCESSED"
  | "EXAM_ACCESS_DENIED";

export async function logEvent(params: {
  action: LogAction;
  userId?: string | null;
  details?: string;
}): Promise<void> {
  try {
    let ip: string | null = null;
    try {
      const h = await headers();
      ip =
        h.get("x-forwarded-for")?.split(",")[0]?.trim() ||
        h.get("x-real-ip") ||
        null;
    } catch {
      /* fora de contexto de request */
    }

    await prisma.log.create({
      data: {
        action: params.action,
        userId: params.userId ?? null,
        details: params.details ?? null,
        ipAddress: ip,
      },
    });
  } catch (err) {
    // Logging não deve quebrar o fluxo principal
    console.error("Falha ao registrar log:", err);
  }
}
