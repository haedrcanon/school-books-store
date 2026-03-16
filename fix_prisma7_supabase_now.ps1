$ErrorActionPreference = "Stop"

$projectRoot = "D:\SchoolBooksStore\school-books-store"
Set-Location $projectRoot

function Write-NoBomFile {
    param(
        [string]$Path,
        [string]$Content
    )

    $fullPath = Join-Path $projectRoot $Path
    $dir = Split-Path $fullPath -Parent
    if (-not (Test-Path $dir)) {
        New-Item -ItemType Directory -Force -Path $dir | Out-Null
    }

    $utf8NoBom = New-Object System.Text.UTF8Encoding($false)
    [System.IO.File]::WriteAllText($fullPath, $Content, $utf8NoBom)
}

$packageJson = @'
{
  "name": "school-books-store",
  "version": "0.1.0",
  "private": true,
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "lint": "eslint",
    "postinstall": "prisma generate",
    "db:push": "prisma db push",
    "db:seed": "prisma db seed",
    "waseet:test-create-order-raw": "tsx scripts/test-waseet-create-order-raw.ts"
  },
  "dependencies": {
    "@prisma/adapter-pg": "^7.5.0",
    "@prisma/client": "^7.5.0",
    "dotenv": "^17.3.1",
    "next": "16.1.6",
    "pg": "^8.16.3",
    "react": "19.2.0",
    "react-dom": "19.2.0"
  },
  "devDependencies": {
    "@tailwindcss/postcss": "^4",
    "@types/node": "^20",
    "@types/react": "^19",
    "@types/react-dom": "^19",
    "babel-plugin-react-compiler": "1.0.0",
    "eslint": "^9",
    "eslint-config-next": "16.1.6",
    "prisma": "^7.5.0",
    "tailwindcss": "^4",
    "tsx": "^4.21.0",
    "typescript": "^5"
  }
}
'@

$schemaPrisma = @'
generator client {
  provider = "prisma-client"
  output   = "../src/generated/prisma"
}

datasource db {
  provider = "postgresql"
}

enum OrderStatus {
  RECEIVED
  PENDING_CONFIRMATION
  PREPARING
  READY_FOR_PICKUP
  OUT_FOR_DELIVERY
  COMPLETED
  CANCELED
}

enum UserRole {
  SUPER_ADMIN
  TRACKING_STAFF
  PRINT_STAFF
  VIEWER
}

enum WaseetPrepStatus {
  NOT_PREPARED
  READY_TO_FILL
  CUSTOMER_INFO_READY
  ORDER_INFO_READY
  SENT_TO_WASEET
}

model EducationStage {
  id        Int              @id @default(autoincrement())
  name      String           @unique
  slug      String           @unique
  sortOrder Int              @default(0)
  isActive  Boolean          @default(true)
  grades    EducationGrade[]
  createdAt DateTime         @default(now())
  updatedAt DateTime         @updatedAt
}

model EducationGrade {
  id         Int            @id @default(autoincrement())
  stageId    Int
  name       String
  slug       String         @unique
  priceIqd   Int
  sortOrder  Int            @default(0)
  isActive   Boolean        @default(true)
  stage      EducationStage @relation(fields: [stageId], references: [id], onDelete: Restrict)
  orders     Order[]
  createdAt  DateTime       @default(now())
  updatedAt  DateTime       @updatedAt

  @@index([stageId])
  @@unique([stageId, name])
}

model Order {
  id                   Int              @id @default(autoincrement())
  orderNumber          String           @unique
  trackingToken        String           @unique
  customerName         String
  governorate          String
  addressNote          String
  phone                String
  classCount           Int              @default(1)
  customerNote         String?
  stageSnapshotName    String
  gradeSnapshotName    String
  priceSnapshotIqd     Int
  currentStatus        OrderStatus      @default(RECEIVED)
  waseetStatus         WaseetPrepStatus @default(NOT_PREPARED)
  waseetCustomerName   String?
  waseetPrimaryPhone   String?
  waseetSecondaryPhone String?
  waseetCity           String?
  waseetCityId         Int?
  waseetRegion         String?
  waseetRegionId       Int?
  waseetNearestPoint   String?
  waseetProductLabel   String?
  waseetPackageSize    String?
  waseetPackageSizeId  Int?
  waseetOrderType      String?
  waseetItemsCount     Int?
  waseetAmountIqd      Int?
  waseetPriceType      String?
  waseetMerchantNotes  String?
  waseetReplacement    Boolean          @default(false)
  waseetShipmentNumber String?
  waseetLabelNote      String?
  waseetPreparedAt     DateTime?
  waseetSentAt         DateTime?
  waseetOrderId        Int?
  waseetQrId           Int?
  waseetQrLink         String?
  waseetStatusText     String?
  waseetLastError      String?
  gradeId              Int?
  grade                EducationGrade?  @relation(fields: [gradeId], references: [id], onDelete: SetNull)
  statusLogs           OrderStatusLog[]
  createdAt            DateTime         @default(now())
  updatedAt            DateTime         @updatedAt

  @@index([trackingToken])
  @@index([phone])
  @@index([governorate])
  @@index([createdAt])
  @@index([waseetStatus])
  @@index([waseetShipmentNumber])
}

model OrderStatusLog {
  id        Int         @id @default(autoincrement())
  orderId   Int
  status    OrderStatus
  note      String?
  order     Order       @relation(fields: [orderId], references: [id], onDelete: Cascade)
  createdAt DateTime    @default(now())

  @@index([orderId])
  @@index([status])
}

model AdminUser {
  id              Int      @id @default(autoincrement())
  username        String   @unique
  displayName     String   @default("المدير الأصلي")
  passwordHash    String
  role            UserRole @default(SUPER_ADMIN)
  isActive        Boolean  @default(true)
  isOriginalAdmin Boolean  @default(false)
  createdAt       DateTime @default(now())
  updatedAt       DateTime @updatedAt

  @@index([role])
  @@index([isActive])
}
'@

$prismaConfig = @'
import "dotenv/config";
import { defineConfig, env } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    seed: "tsx prisma/seed.ts",
  },
  datasource: {
    url: env("DIRECT_URL"),
  },
});
'@

$dbTs = @'
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/generated/prisma/client";

const globalForPrisma = globalThis as unknown as {
  schoolBooksPrisma?: PrismaClient;
};

const connectionString = process.env.DATABASE_URL!;
const adapter = new PrismaPg({ connectionString });

export const prisma =
  globalForPrisma.schoolBooksPrisma ??
  new PrismaClient({ adapter });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.schoolBooksPrisma = prisma;
}
'@

$seedTs = @'
import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient, UserRole } from "../src/generated/prisma/client";
import { hashPassword } from "../src/lib/password";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL! });
const prisma = new PrismaClient({ adapter });

async function main() {
  const stages = [
    { slug: "primary", name: "المرحلة الابتدائية", sortOrder: 1 },
    { slug: "middle", name: "المرحلة المتوسطة", sortOrder: 2 },
    { slug: "preparatory", name: "المرحلة الإعدادية", sortOrder: 3 }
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
    { slug: "grade-1-primary", stageId: primary.id, name: "الأول ابتدائي", sortOrder: 1, priceIqd: 25000 },
    { slug: "grade-2-primary", stageId: primary.id, name: "الثاني ابتدائي", sortOrder: 2, priceIqd: 26000 },
    { slug: "grade-6-primary", stageId: primary.id, name: "السادس ابتدائي", sortOrder: 6, priceIqd: 42000 },
    { slug: "grade-1-middle", stageId: middle.id, name: "الأول متوسط", sortOrder: 1, priceIqd: 43000 },
    { slug: "grade-3-middle", stageId: middle.id, name: "الثالث متوسط", sortOrder: 3, priceIqd: 48000 },
    { slug: "grade-5-preparatory", stageId: preparatory.id, name: "الخامس الإعدادي", sortOrder: 5, priceIqd: 58000 },
    { slug: "grade-6-scientific", stageId: preparatory.id, name: "السادس العلمي", sortOrder: 6, priceIqd: 65000 }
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
      displayName: "المدير الأصلي",
      role: UserRole.SUPER_ADMIN,
      isActive: true,
      isOriginalAdmin: true
    },
    create: {
      username: "admin",
      displayName: "المدير الأصلي",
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
'@

Write-NoBomFile -Path "package.json" -Content $packageJson
Write-NoBomFile -Path "prisma\schema.prisma" -Content $schemaPrisma
Write-NoBomFile -Path "prisma.config.ts" -Content $prismaConfig
Write-NoBomFile -Path "src\lib\db.ts" -Content $dbTs
Write-NoBomFile -Path "prisma\seed.ts" -Content $seedTs

Write-Host ""
Write-Host "Files patched for Prisma 7 + Supabase." -ForegroundColor Green

Write-Host ""
Write-Host "Running npm install..." -ForegroundColor Cyan
npm install
if ($LASTEXITCODE -ne 0) { throw "npm install failed." }

Write-Host ""
Write-Host "Running prisma generate..." -ForegroundColor Cyan
npx prisma generate
if ($LASTEXITCODE -ne 0) { throw "prisma generate failed." }

Write-Host ""
Write-Host "Running prisma db push..." -ForegroundColor Cyan
npx prisma db push
if ($LASTEXITCODE -ne 0) { throw "prisma db push failed." }

Write-Host ""
Write-Host "Running prisma db seed..." -ForegroundColor Cyan
npx prisma db seed
if ($LASTEXITCODE -ne 0) { throw "prisma db seed failed." }

Write-Host ""
Write-Host "Running next build..." -ForegroundColor Cyan
npm run build
if ($LASTEXITCODE -ne 0) { throw "npm run build failed." }

Write-Host ""
Write-Host "Done successfully." -ForegroundColor Green