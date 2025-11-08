import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const defaultPassword = process.env.SEED_ACCOUNT_PASSWORD ?? "staxxer123";

  const passwordHash = await bcrypt.hash(defaultPassword, 12);

  const user = await prisma.user.upsert({
    where: { email: "accountant@staxxer.local" },
    update: { passwordHash },
    create: {
      email: "accountant@staxxer.local",
      name: "Staxxer Accountant",
      passwordHash,
    },
  });

  await prisma.setting.upsert({
    where: { id: "singleton" },
    update: { provider: "mock" },
    create: { id: "singleton", provider: "mock" },
  });

  const suppliers = [
    {
      name: "Bol.com B.V.",
      vatId: "NL123456789B01",
      country: "NL",
      defaultGl: "4850 – Office supplies",
      tags: ["ecommerce", "office"],
    },
    {
      name: "DHL Paket GmbH",
      vatId: "DE123456789",
      country: "DE",
      defaultGl: "4890 – Freight and shipping",
      tags: ["logistics"],
    },
    {
      name: "Acme Software Ltd",
      vatId: "GB123456789",
      country: "GB",
      defaultGl: "4900 – Software subscriptions",
      tags: ["saas", "software"],
    },
  ];

  for (const supplier of suppliers) {
    if (!supplier.vatId) {
      await prisma.supplier.create({ data: supplier });
      continue;
    }

    await prisma.supplier.upsert({
      where: { vatId: supplier.vatId },
      update: supplier,
      create: supplier,
    });
  }

  console.log(
    `Seed completed. Default login: ${user.email} / ${defaultPassword} (configurable via SEED_ACCOUNT_PASSWORD env).`,
  );
}

main()
  .catch((error) => {
    console.error("Seed failed", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
