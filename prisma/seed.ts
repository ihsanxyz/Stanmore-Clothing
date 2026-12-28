import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { CATEGORIES, PRODUCTS } from "../src/data/products";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding STANMORE database...");

  // 1. Seed Categories
  const categoryMap = new Map<string, number>();
  for (const cat of CATEGORIES) {
    const record = await prisma.category.upsert({
      where: { slug: cat.slug },
      update: {
        name: cat.name,
        description: cat.description,
      },
      create: {
        name: cat.name,
        slug: cat.slug,
        description: cat.description,
      },
    });
    categoryMap.set(cat.slug, record.id);
  }
  console.log(`Seeded ${CATEGORIES.length} categories.`);

  // 2. Seed Products, Variants & Images
  for (const product of PRODUCTS) {
    const categoryId = categoryMap.get(product.category.slug);
    if (!categoryId) continue;

    const existing = await prisma.product.findUnique({
      where: { slug: product.slug },
    });

    if (existing) {
      await prisma.product.update({
        where: { id: existing.id },
        data: {
          name: product.name,
          description: product.description,
          categoryId,
          published: product.published,
          featured: product.featured,
        },
      });
    } else {
      await prisma.product.create({
        data: {
          name: product.name,
          slug: product.slug,
          description: product.description,
          categoryId,
          published: product.published,
          featured: product.featured,
          images: {
            create: product.images.map((img) => ({
              url: img.url,
              alt: img.alt,
              sortOrder: img.sortOrder,
            })),
          },
          variants: {
            create: product.variants.map((v) => ({
              size: v.size,
              color: v.color,
              colorHex: v.colorHex,
              price: v.price,
              stock: v.stock,
              sku: v.sku,
            })),
          },
        },
      });
    }
  }
  console.log(`Seeded ${PRODUCTS.length} products.`);

  // 3. Seed Admin User
  const adminEmail = "admin@stanmore.example";
  const adminPasswordHash = await bcrypt.hash("StanmoreAdmin2026!", 10);

  await prisma.user.upsert({
    where: { email: adminEmail },
    update: { role: "ADMIN" },
    create: {
      name: "Stanmore Admin",
      email: adminEmail,
      password: adminPasswordHash,
      role: "ADMIN",
    },
  });
  console.log(`Seeded admin user: ${adminEmail}`);
}

main()
  .catch((err) => {
    console.error("Seed error:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
