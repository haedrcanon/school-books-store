import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient, UserRole } from "../src/generated/prisma/client";
import { hashPassword } from "../src/lib/password";

const adapter = new PrismaPg({ connectionString: process.env.DIRECT_URL! });
const prisma = new PrismaClient({ adapter });

async function main() {
  const stages = [
    { slug: "primary", name: "ط·آ§ط¸â€‍ط¸â€¦ط·آ±ط·آ­ط¸â€‍ط·آ© ط·آ§ط¸â€‍ط·آ§ط·آ¨ط·ع¾ط·آ¯ط·آ§ط·آ¦ط¸ظ¹ط·آ©", sortOrder: 1 },
    { slug: "middle", name: "ط·آ§ط¸â€‍ط¸â€¦ط·آ±ط·آ­ط¸â€‍ط·آ© ط·آ§ط¸â€‍ط¸â€¦ط·ع¾ط¸ث†ط·آ³ط·آ·ط·آ©", sortOrder: 2 },
    { slug: "preparatory", name: "ط·آ§ط¸â€‍ط¸â€¦ط·آ±ط·آ­ط¸â€‍ط·آ© ط·آ§ط¸â€‍ط·آ¥ط·آ¹ط·آ¯ط·آ§ط·آ¯ط¸ظ¹ط·آ©", sortOrder: 3 }
  ];

  for (const stage of stages) {
    await prisma.educationStage.upsert({
      where: { slug: stage.slug },
      update: {
        name: stage.name,
        sortOrder: stage.sortOrder,
        isActive: true
      },
      create: {
        name: stage.name,
        slug: stage.slug,
        sortOrder: stage.sortOrder,
        isActive: true
      }
    });
  }

  const primary = await prisma.educationStage.findUniqueOrThrow({
    where: { slug: "primary" }
  });
  const middle = await prisma.educationStage.findUniqueOrThrow({
    where: { slug: "middle" }
  });
  const preparatory = await prisma.educationStage.findUniqueOrThrow({
    where: { slug: "preparatory" }
  });

  const grades = [
    { slug: "grade-1-primary", stageId: primary.id, name: "ط·آ§ط¸â€‍ط·آ£ط¸ث†ط¸â€‍ ط·آ§ط·آ¨ط·ع¾ط·آ¯ط·آ§ط·آ¦ط¸ظ¹", sortOrder: 1, priceIqd: 25000 },
    { slug: "grade-2-primary", stageId: primary.id, name: "ط·آ§ط¸â€‍ط·آ«ط·آ§ط¸â€ ط¸ظ¹ ط·آ§ط·آ¨ط·ع¾ط·آ¯ط·آ§ط·آ¦ط¸ظ¹", sortOrder: 2, priceIqd: 26000 },
    { slug: "grade-6-primary", stageId: primary.id, name: "ط·آ§ط¸â€‍ط·آ³ط·آ§ط·آ¯ط·آ³ ط·آ§ط·آ¨ط·ع¾ط·آ¯ط·آ§ط·آ¦ط¸ظ¹", sortOrder: 6, priceIqd: 42000 },
    { slug: "grade-1-middle", stageId: middle.id, name: "ط·آ§ط¸â€‍ط·آ£ط¸ث†ط¸â€‍ ط¸â€¦ط·ع¾ط¸ث†ط·آ³ط·آ·", sortOrder: 1, priceIqd: 43000 },
    { slug: "grade-3-middle", stageId: middle.id, name: "ط·آ§ط¸â€‍ط·آ«ط·آ§ط¸â€‍ط·آ« ط¸â€¦ط·ع¾ط¸ث†ط·آ³ط·آ·", sortOrder: 3, priceIqd: 48000 },
    { slug: "grade-5-preparatory", stageId: preparatory.id, name: "ط·آ§ط¸â€‍ط·آ®ط·آ§ط¸â€¦ط·آ³ ط·آ§ط¸â€‍ط·آ¥ط·آ¹ط·آ¯ط·آ§ط·آ¯ط¸ظ¹", sortOrder: 5, priceIqd: 58000 },
    { slug: "grade-6-scientific", stageId: preparatory.id, name: "ط·آ§ط¸â€‍ط·آ³ط·آ§ط·آ¯ط·آ³ ط·آ§ط¸â€‍ط·آ¹ط¸â€‍ط¸â€¦ط¸ظ¹", sortOrder: 6, priceIqd: 65000 }
  ];

  for (const grade of grades) {
    await prisma.educationGrade.upsert({
      where: { slug: grade.slug },
      update: {
        stageId: grade.stageId,
        name: grade.name,
        sortOrder: grade.sortOrder,
        priceIqd: grade.priceIqd,
        isActive: true
      },
      create: {
        stageId: grade.stageId,
        name: grade.name,
        slug: grade.slug,
        sortOrder: grade.sortOrder,
        priceIqd: grade.priceIqd,
        isActive: true
      }
    });
  }

  await prisma.adminUser.upsert({
    where: { username: "admin" },
    update: {
      displayName: "ط·آ§ط¸â€‍ط¸â€¦ط·آ¯ط¸ظ¹ط·آ± ط·آ§ط¸â€‍ط·آ£ط·آµط¸â€‍ط¸ظ¹",
      role: UserRole.SUPER_ADMIN,
      isActive: true,
      isOriginalAdmin: true
    },
    create: {
      username: "admin",
      displayName: "ط·آ§ط¸â€‍ط¸â€¦ط·آ¯ط¸ظ¹ط·آ± ط·آ§ط¸â€‍ط·آ£ط·آµط¸â€‍ط¸ظ¹",
      passwordHash: hashPassword("123456"),
      role: UserRole.SUPER_ADMIN,
      isActive: true,
      isOriginalAdmin: true
    }
  });

  console.log("Seed completed successfully.");
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
