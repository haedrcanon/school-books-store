$ErrorActionPreference = "Stop"

$projectRoot = "D:\SchoolBooksStore\school-books-store"
if (-not (Test-Path $projectRoot)) {
    throw "Project path not found: $projectRoot"
}

Set-Location $projectRoot

$timestamp = Get-Date -Format "yyyyMMdd_HHmmss"
$backupRoot = Join-Path $projectRoot ".patch-backups\supabase_switch_$timestamp"

function Ensure-Dir {
    param([string]$Path)
    New-Item -ItemType Directory -Force -Path $Path | Out-Null
}

function Backup-File {
    param([string]$RelativePath)
    $source = Join-Path $projectRoot $RelativePath
    if (Test-Path $source) {
        $dest = Join-Path $backupRoot $RelativePath
        Ensure-Dir (Split-Path $dest -Parent)
        Copy-Item $source $dest -Force
    }
}

function Write-FileUtf8 {
    param(
        [string]$RelativePath,
        [string]$Content
    )
    $target = Join-Path $projectRoot $RelativePath
    Ensure-Dir (Split-Path $target -Parent)
    Set-Content -Path $target -Value $Content -Encoding UTF8
}

function Set-EnvValue {
    param(
        [string]$EnvPath,
        [string]$Key,
        [string]$Value
    )

    if (-not (Test-Path $EnvPath)) {
        "" | Set-Content -Path $EnvPath -Encoding UTF8
    }

    $raw = Get-Content $EnvPath -Raw
    $escapedKey = [Regex]::Escape($Key)
    $line = "$Key=`"$Value`""

    if ($raw -match "(?m)^$escapedKey=") {
        $raw = [Regex]::Replace($raw, "(?m)^$escapedKey=.*$", $line)
    }
    else {
        if ($raw.Length -gt 0 -and -not $raw.EndsWith("`r`n") -and -not $raw.EndsWith("`n")) {
            $raw += [Environment]::NewLine
        }
        $raw += $line + [Environment]::NewLine
    }

    Set-Content -Path $EnvPath -Value $raw -Encoding UTF8
}

Ensure-Dir $backupRoot

$filesToBackup = @(
    "prisma\schema.prisma",
    "prisma.config.ts",
    "src\lib\db.ts",
    "prisma\seed.ts",
    ".env"
)

foreach ($file in $filesToBackup) {
    Backup-File $file
}

if (Test-Path ".\prisma\migrations") {
    Move-Item ".\prisma\migrations" ".\prisma\migrations_sqlite_backup_$timestamp" -Force
    Write-Host "Old SQLite migrations renamed." -ForegroundColor Yellow
}

$defaultProjectRef = "gqbboonrsakptblemkpf"
Write-Host ""
$projectRef = Read-Host "Project Ref [$defaultProjectRef]"
if ([string]::IsNullOrWhiteSpace($projectRef)) {
    $projectRef = $defaultProjectRef
}

Write-Host ""
$dbPassword = Read-Host "New Supabase database password"
if ([string]::IsNullOrWhiteSpace($dbPassword)) {
    throw "Database password is required."
}

$encodedPassword = [System.Net.WebUtility]::UrlEncode($dbPassword)

$databaseUrl = "postgresql://postgres.${projectRef}:${encodedPassword}@aws-1-ap-northeast-1.pooler.supabase.com:6543/postgres?pgbouncer=true&connection_limit=1&sslmode=require"
$directUrl   = "postgresql://postgres.${projectRef}:${encodedPassword}@aws-1-ap-northeast-1.pooler.supabase.com:5432/postgres?sslmode=require"

$schemaPrisma = @'
generator client {
  provider = "prisma-client"
  output   = "../src/generated/prisma"
}

datasource db {
  provider  = "postgresql"
  url       = env("DATABASE_URL")
  directUrl = env("DIRECT_URL")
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
  displayName     String   @default("ط§ظ„ظ…ط¯ظٹط± ط§ظ„ط£طµظ„ظٹ")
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
import { PrismaClient } from "@/generated/prisma/client";

const globalForPrisma = globalThis as unknown as {
  schoolBooksPrisma?: PrismaClient;
};

export const prisma =
  globalForPrisma.schoolBooksPrisma ??
  new PrismaClient();

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.schoolBooksPrisma = prisma;
}
'@

$seedTs = @'
import "dotenv/config";
import { PrismaClient, UserRole } from "../src/generated/prisma/client";
import { hashPassword } from "../src/lib/password";

const prisma = new PrismaClient();

async function main() {
  const stages = [
    { slug: "primary", name: "ط§ظ„ظ…ط±ط­ظ„ط© ط§ظ„ط§ط¨طھط¯ط§ط¦ظٹط©", sortOrder: 1 },
    { slug: "middle", name: "ط§ظ„ظ…ط±ط­ظ„ط© ط§ظ„ظ…طھظˆط³ط·ط©", sortOrder: 2 },
    { slug: "preparatory", name: "ط§ظ„ظ…ط±ط­ظ„ط© ط§ظ„ط¥ط¹ط¯ط§ط¯ظٹط©", sortOrder: 3 },
  ];

  for (const stage of stages) {
    await prisma.educationStage.upsert({
      where: { slug: stage.slug },
      update: {
        name: stage.name,
        sortOrder: stage.sortOrder,
        isActive: true,
      },
      create: {
        name: stage.name,
        slug: stage.slug,
        sortOrder: stage.sortOrder,
        isActive: true,
      },
    });
  }

  const primary = await prisma.educationStage.findUniqueOrThrow({
    where: { slug: "primary" },
  });
  const middle = await prisma.educationStage.findUniqueOrThrow({
    where: { slug: "middle" },
  });
  const preparatory = await prisma.educationStage.findUniqueOrThrow({
    where: { slug: "preparatory" },
  });

  const grades = [
    { slug: "grade-1-primary", stageId: primary.id, name: "ط§ظ„ط£ظˆظ„ ط§ط¨طھط¯ط§ط¦ظٹ", sortOrder: 1, priceIqd: 25000 },
    { slug: "grade-2-primary", stageId: primary.id, name: "ط§ظ„ط«ط§ظ†ظٹ ط§ط¨طھط¯ط§ط¦ظٹ", sortOrder: 2, priceIqd: 26000 },
    { slug: "grade-6-primary", stageId: primary.id, name: "ط§ظ„ط³ط§ط¯ط³ ط§ط¨طھط¯ط§ط¦ظٹ", sortOrder: 6, priceIqd: 42000 },
    { slug: "grade-1-middle", stageId: middle.id, name: "ط§ظ„ط£ظˆظ„ ظ…طھظˆط³ط·", sortOrder: 1, priceIqd: 43000 },
    { slug: "grade-3-middle", stageId: middle.id, name: "ط§ظ„ط«ط§ظ„ط« ظ…طھظˆط³ط·", sortOrder: 3, priceIqd: 48000 },
    { slug: "grade-5-preparatory", stageId: preparatory.id, name: "ط§ظ„ط®ط§ظ…ط³ ط§ظ„ط¥ط¹ط¯ط§ط¯ظٹ", sortOrder: 5, priceIqd: 58000 },
    { slug: "grade-6-scientific", stageId: preparatory.id, name: "ط§ظ„ط³ط§ط¯ط³ ط§ظ„ط¹ظ„ظ…ظٹ", sortOrder: 6, priceIqd: 65000 },
  ];

  for (const grade of grades) {
    await prisma.educationGrade.upsert({
      where: { slug: grade.slug },
      update: {
        stageId: grade.stageId,
        name: grade.name,
        sortOrder: grade.sortOrder,
        priceIqd: grade.priceIqd,
        isActive: true,
      },
      create: {
        stageId: grade.stageId,
        name: grade.name,
        slug: grade.slug,
        sortOrder: grade.sortOrder,
        priceIqd: grade.priceIqd,
        isActive: true,
      },
    });
  }

  await prisma.adminUser.upsert({
    where: { username: "admin" },
    update: {
      displayName: "ط§ظ„ظ…ط¯ظٹط± ط§ظ„ط£طµظ„ظٹ",
      role: UserRole.SUPER_ADMIN,
      isActive: true,
      isOriginalAdmin: true,
    },
    create: {
      username: "admin",
      displayName: "ط§ظ„ظ…ط¯ظٹط± ط§ظ„ط£طµظ„ظٹ",
      passwordHash: hashPassword("123456"),
      role: UserRole.SUPER_ADMIN,
      isActive: true,
      isOriginalAdmin: true,
    },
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

Write-FileUtf8 "prisma\schema.prisma" $schemaPrisma
Write-FileUtf8 "prisma.config.ts" $prismaConfig
Write-FileUtf8 "src\lib\db.ts" $dbTs
Write-FileUtf8 "prisma\seed.ts" $seedTs

$envPath = Join-Path $projectRoot ".env"
Set-EnvValue -EnvPath $envPath -Key "DATABASE_URL" -Value $databaseUrl
Set-EnvValue -EnvPath $envPath -Key "DIRECT_URL" -Value $directUrl

Write-Host ""
Write-Host "DATABASE_URL written to .env" -ForegroundColor Green
Write-Host "DIRECT_URL written to .env" -ForegroundColor Green
Write-Host "Backup folder: $backupRoot" -ForegroundColor Yellow

Write-Host ""
Write-Host "Cleaning old build folders..." -ForegroundColor Cyan
Remove-Item ".\node_modules" -Recurse -Force -ErrorAction SilentlyContinue
Remove-Item ".\.next" -Recurse -Force -ErrorAction SilentlyContinue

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
Write-Host "Project is now switched to Supabase PostgreSQL." -ForegroundColor Green
Write-Host "Old SQLite data was not migrated." -ForegroundColor Yellow



