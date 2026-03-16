import sqlite3, secrets, hashlib

db = r"D:\SchoolBooksStore\school-books-store\prisma\dev.db"
password = "123456"

salt = secrets.token_hex(16)
hash_hex = hashlib.scrypt(
    password.encode("utf-8"),
    salt=salt.encode("utf-8"),
    n=16384,
    r=8,
    p=1,
    dklen=64
).hex()

stored = f"{salt}:{hash_hex}"

conn = sqlite3.connect(db)
cur = conn.cursor()

cur.execute("""
UPDATE AdminUser
SET displayName = ?, passwordHash = ?, role = ?, isActive = ?, isOriginalAdmin = ?, updatedAt = CURRENT_TIMESTAMP
WHERE username = ?
""", ("المدير الأصلي", stored, "SUPER_ADMIN", 1, 1, "admin"))

if cur.rowcount == 0:
    cur.execute("""
    INSERT INTO AdminUser
    (username, displayName, passwordHash, role, isActive, isOriginalAdmin, createdAt, updatedAt)
    VALUES (?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
    """, ("admin", "المدير الأصلي", stored, "SUPER_ADMIN", 1, 1))

conn.commit()

rows = cur.execute("""
SELECT id, username, displayName, role, isActive, isOriginalAdmin,
       length(passwordHash), substr(passwordHash,1,20)
FROM AdminUser
""").fetchall()

print(rows)
conn.close()
