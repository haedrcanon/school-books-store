PRAGMA foreign_keys=OFF;

ALTER TABLE "AdminUser" RENAME TO "AdminUser_old";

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
  "id",
  "username",
  "displayName",
  "passwordHash",
  "role",
  "isActive",
  "isOriginalAdmin",
  "createdAt",
  "updatedAt"
)
SELECT
  "id",
  "username",
  COALESCE("displayName", "fullName", 'المدير الأصلي'),
  "passwordHash",
  CASE
    WHEN "role" = 'ADMIN' THEN 'SUPER_ADMIN'
    WHEN "role" = 'SUPER_ADMIN' THEN 'SUPER_ADMIN'
    WHEN "role" = 'TRACKING_STAFF' THEN 'TRACKING_STAFF'
    WHEN "role" = 'PRINT_STAFF' THEN 'PRINT_STAFF'
    WHEN "role" = 'VIEWER' THEN 'VIEWER'
    ELSE 'SUPER_ADMIN'
  END,
  COALESCE("isActive", 1),
  CASE
    WHEN "username" = 'admin' THEN 1
    ELSE COALESCE("isOriginalAdmin", 0)
  END,
  COALESCE("createdAt", CURRENT_TIMESTAMP),
  COALESCE("updatedAt", CURRENT_TIMESTAMP)
FROM "AdminUser_old";

DROP TABLE "AdminUser_old";

INSERT OR IGNORE INTO "AdminUser" (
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
  'aa9a1a4a33299ea46539cb4d8b763b21:7c5022411ce4b07fac0037d29ebc6aa5c26b44c732ffc9c608d8e413b6433c4276890297fb9ef1669eab1f961c17ec6b264563c1630753bcafedea57ccc7ee3f',
  'SUPER_ADMIN',
  1,
  1
);

UPDATE "AdminUser"
SET
  "displayName" = 'المدير الأصلي',
  "passwordHash" = 'aa9a1a4a33299ea46539cb4d8b763b21:7c5022411ce4b07fac0037d29ebc6aa5c26b44c732ffc9c608d8e413b6433c4276890297fb9ef1669eab1f961c17ec6b264563c1630753bcafedea57ccc7ee3f',
  "role" = 'SUPER_ADMIN',
  "isActive" = 1,
  "isOriginalAdmin" = 1,
  "updatedAt" = CURRENT_TIMESTAMP
WHERE "username" = 'admin';

PRAGMA foreign_keys=ON;