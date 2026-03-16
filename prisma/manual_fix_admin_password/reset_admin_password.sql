INSERT OR IGNORE INTO "AdminUser" (
  "username",
  "displayName",
  "passwordHash",
  "role",
  "isActive",
  "isOriginalAdmin",
  "createdAt",
  "updatedAt"
)
VALUES (
  'admin',
  'المدير الأصلي',
  '',
  'SUPER_ADMIN',
  1,
  1,
  CURRENT_TIMESTAMP,
  CURRENT_TIMESTAMP
);

UPDATE "AdminUser"
SET
  "displayName" = 'المدير الأصلي',
  "passwordHash" = '',
  "role" = 'SUPER_ADMIN',
  "isActive" = 1,
  "isOriginalAdmin" = 1,
  "updatedAt" = CURRENT_TIMESTAMP
WHERE "username" = 'admin';