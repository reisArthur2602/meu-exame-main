import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { downloadPdf } from "@/lib/storage";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  const exam = await prisma.exam.findUnique({ where: { id } });
  if (!exam) {
    return new Response("Exame não encontrado", { status: 404 });
  }

  try {
    const buffer = await downloadPdf(exam.ftpPath);
    return new Response(new Uint8Array(buffer), {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `inline; filename="${encodeURIComponent(exam.fileName)}"`,
        "Cache-Control": "private, no-store",
      },
    });
  } catch (e) {
    console.error("Erro ao baixar PDF:", e);
    return new Response("Erro ao recuperar o arquivo do exame.", {
      status: 500,
    });
  }
}
