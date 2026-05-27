import { z } from "zod";
import { isValidCpf, onlyDigits } from "./utils";

export const loginSchema = z.object({
  email: z.string().email("Email inválido"),
  password: z.string().min(6, "Senha deve ter pelo menos 6 caracteres"),
});

export const cpfField = z
  .string()
  .min(11, "CPF deve ter 11 dígitos")
  .transform((v) => onlyDigits(v))
  .refine((v) => v.length === 11, "CPF deve ter 11 dígitos")
  .refine((v) => isValidCpf(v), "CPF inválido");

export const examUploadSchema = z.object({
  patientName: z.string().min(3, "Nome deve ter pelo menos 3 caracteres").max(120),
  patientCpf: cpfField,
  protocol: z
    .string()
    .min(3, "Protocolo deve ter pelo menos 3 caracteres")
    .max(60)
    .regex(/^[A-Za-z0-9-]+$/, "Protocolo aceita apenas letras, números e hífen"),
});

export const consultExamSchema = z.object({
  cpf: cpfField,
  protocol: z.string().min(1, "Informe o protocolo").max(60),
});

export const userCreateSchema = z.object({
  name: z.string().min(3, "Nome muito curto").max(120),
  email: z.string().email("Email inválido"),
  password: z.string().min(6, "Senha deve ter pelo menos 6 caracteres"),
  role: z.enum(["ADMIN", "DEFAULT"]),
});

export const userUpdateSchema = z.object({
  id: z.string(),
  name: z.string().min(3).max(120),
  email: z.string().email(),
  role: z.enum(["ADMIN", "DEFAULT"]),
  active: z.boolean(),
  password: z.string().min(6).optional().or(z.literal("")),
});

export type LoginInput = z.infer<typeof loginSchema>;
export type ExamUploadInput = z.infer<typeof examUploadSchema>;
export type ConsultExamInput = z.infer<typeof consultExamSchema>;
export type UserCreateInput = z.infer<typeof userCreateSchema>;
export type UserUpdateInput = z.infer<typeof userUpdateSchema>;
