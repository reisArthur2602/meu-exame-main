import "server-only";
import { Client as FtpClient } from "basic-ftp";
import { Readable } from "node:stream";
import path from "node:path";
import fs from "node:fs/promises";
import { createWriteStream, createReadStream } from "node:fs";

const FTP_HOST = process.env.FTP_HOST?.trim();
const FTP_PORT = parseInt(process.env.FTP_PORT || "21", 10);
const FTP_USER = process.env.FTP_USER?.trim() || "";
const FTP_PASSWORD = process.env.FTP_PASSWORD?.trim() || "";
const FTP_SECURE = process.env.FTP_SECURE === "true";
const FTP_BASE_DIR = process.env.FTP_BASE_DIR?.trim() || "/exams";

const LOCAL_BASE_DIR = path.join(process.cwd(), "storage", "exams");

/**
 * Quando FTP_HOST não está definido, usamos o disco local (./storage/exams).
 * Isso permite rodar o projeto sem um servidor FTP em dev.
 */
function useLocalFallback(): boolean {
  return !FTP_HOST;
}

async function ensureLocalDir() {
  await fs.mkdir(LOCAL_BASE_DIR, { recursive: true });
}

async function withFtpClient<T>(fn: (client: FtpClient) => Promise<T>): Promise<T> {
  const client = new FtpClient();
  client.ftp.verbose = false;
  try {
    await client.access({
      host: FTP_HOST!,
      port: FTP_PORT,
      user: FTP_USER,
      password: FTP_PASSWORD,
      secure: FTP_SECURE,
    });
    return await fn(client);
  } finally {
    client.close();
  }
}

/** Sobe um arquivo PDF. Retorna o caminho relativo dentro do storage do FTP. */
export async function uploadPdf(
  buffer: Buffer,
  fileName: string
): Promise<{ ftpPath: string; fileName: string }> {
  const safeName = sanitizeFileName(fileName);
  const finalName = `${Date.now()}-${safeName}`;

  if (useLocalFallback()) {
    await ensureLocalDir();
    const localPath = path.join(LOCAL_BASE_DIR, finalName);
    await fs.writeFile(localPath, buffer);
    return { ftpPath: finalName, fileName: safeName };
  }

  await withFtpClient(async (client) => {
    await client.ensureDir(FTP_BASE_DIR);
    const stream = Readable.from(buffer);
    await client.uploadFrom(stream, finalName);
  });

  return { ftpPath: finalName, fileName: safeName };
}

/** Baixa um PDF do storage e retorna o buffer. */
export async function downloadPdf(ftpPath: string): Promise<Buffer> {
  if (useLocalFallback()) {
    const localPath = path.join(LOCAL_BASE_DIR, ftpPath);
    return fs.readFile(localPath);
  }

  return withFtpClient(async (client) => {
    await client.cd(FTP_BASE_DIR);
    const chunks: Buffer[] = [];
    const tmpStream = new (await import("node:stream")).PassThrough();
    tmpStream.on("data", (c: Buffer) => chunks.push(c));
    await client.downloadTo(tmpStream, ftpPath);
    return Buffer.concat(chunks);
  });
}

/** Remove o arquivo do storage. */
export async function deletePdf(ftpPath: string): Promise<void> {
  if (useLocalFallback()) {
    const localPath = path.join(LOCAL_BASE_DIR, ftpPath);
    try {
      await fs.unlink(localPath);
    } catch {
      /* ignore */
    }
    return;
  }

  await withFtpClient(async (client) => {
    await client.cd(FTP_BASE_DIR);
    try {
      await client.remove(ftpPath);
    } catch {
      /* ignore */
    }
  });
}

function sanitizeFileName(name: string): string {
  return name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-zA-Z0-9._-]/g, "_")
    .toLowerCase()
    .slice(0, 80);
}

export function getStorageMode(): "ftp" | "local" {
  return useLocalFallback() ? "local" : "ftp";
}

/** Para testes de integração */
export async function testFtpConnection(): Promise<{ ok: boolean; error?: string }> {
  if (useLocalFallback()) {
    return { ok: true };
  }
  try {
    await withFtpClient(async (client) => {
      await client.pwd();
    });
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Erro desconhecido" };
  }
}
