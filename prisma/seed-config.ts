import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";

async function main() {
  const databaseUrl = process.env.DATABASE_URL;
  const shopify1Domain = process.env.SHOPIFY_1_DOMAIN;
  const shopify2Domain = process.env.SHOPIFY_2_DOMAIN;

  if (!databaseUrl) {
    throw new Error("DATABASE_URL is required");
  }

  if (!shopify1Domain || !shopify2Domain) {
    throw new Error("SHOPIFY_1_DOMAIN and SHOPIFY_2_DOMAIN are required");
  }

  const adapter = new PrismaPg({ connectionString: databaseUrl });
  const prisma = new PrismaClient({ adapter });

  try {
    const existing = await prisma.config.findFirst({
      orderBy: { id: "asc" },
    });

    const payload = {
      primaryStoreDomain: shopify1Domain,
      excludedVendors: [],
      matchingKeys: ["sku", "vendor", "title"],
    };

    if (existing) {
      const updated = await prisma.config.update({
        where: { id: existing.id },
        data: payload,
      });

      console.log("Updated config record", {
        id: updated.id,
        primaryStoreDomain: updated.primaryStoreDomain,
      });
      return;
    }

    const created = await prisma.config.create({
      data: payload,
    });

    console.log("Created config record", {
      id: created.id,
      primaryStoreDomain: created.primaryStoreDomain,
    });
  } finally {
    await prisma.$disconnect();
  }
}

void main().catch((error) => {
  console.error("Failed to seed config", error);
  process.exit(1);
});
