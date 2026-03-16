PRAGMA foreign_keys=OFF;

DROP TABLE IF EXISTS "AdminUser_backup";
ALTER TABLE "AdminUser" RENAME TO "AdminUser_backup";

CREATE TABLE "AdminUser" (
  "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
  "username" TEXT NOT NULL,
  "displayName" TEXT NOT NULL DEFAULT 'المدير الأصلي',
  "passwordHash" TEXT NOT NULL,
  "role" TEXT NOT NULL DEFAULT 'SUPER_ADMIN',
  "isActive" BOOLEAN NOT NULL DEFAULT 1,
  "isOriginalAdmin" BOOLEAN NOT NULL DEFAULT 0,
  "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE UNIQUE INDEX "AdminUser_username_key" ON "AdminUser"("username");
CREATE INDEX "AdminUser_role_idx" ON "AdminUser"("role");
CREATE INDEX "AdminUser_isActive_idx" ON "AdminUser"("isActive");

INSERT INTO "AdminUser" (
  "username",
  "displayName",
  "passwordHash",
  "role",
  "isActive",
  "isOriginalAdmin"
)
VALUES (
  'admin',
  'المدير الأصلي',
  '',
  'SUPER_ADMIN',
  1,
  1
);

DROP TABLE IF EXISTS "AdminUser_backup";

PRAGMA foreign_keys=ON;