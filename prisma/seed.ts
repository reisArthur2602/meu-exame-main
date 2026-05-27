import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Iniciando seed...");

  const adminEmail = "admin@clinica.com";
  const adminPass = "admin123";

  const existing = await prisma.user.findUnique({ where: { email: adminEmail } });
  if (existing) {
    console.log("✓ Admin já existe, pulando criação.");
  } else {
    const hash = await bcrypt.hash(adminPass, 10);
    await prisma.user.create({
      data: {
        name: "Administrador",
        email: adminEmail,
        password: hash,
        role: "ADMIN",
        active: true,
      },
    });
    console.log(`✓ Usuário admin criado: ${adminEmail} / ${adminPass}`);
  }

  const defaultEmail = "atendente@clinica.com";
  const defaultPass = "atendente123";
  const existingDefault = await prisma.user.findUnique({ where: { email: defaultEmail } });
  if (existingDefault) {
    console.log("✓ Atendente já existe, pulando criação.");
  } else {
    const hash = await bcrypt.hash(defaultPass, 10);
    await prisma.user.create({
      data: {
        name: "Atendente Padrão",
        email: defaultEmail,
        password: hash,
        role: "DEFAULT",
        active: true,
      },
    });
    console.log(`✓ Usuário atendente criado: ${defaultEmail} / ${defaultPass}`);
  }

  console.log("🎉 Seed concluído!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
