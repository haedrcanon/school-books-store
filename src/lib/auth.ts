import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { verifyPassword } from "@/lib/password";

const SESSION_COOKIE_NAME = "school_books_admin_session";
const SESSION_SECRET =
  process.env.AUTH_SESSION_SECRET ||
  "school-books-store-change-this-secret-in-production";

export type AdminSession = {
  userId: number;
  username: string;
  displayName: string;
  role: string;
  isOriginalAdmin: boolean;
  exp: number;
};

function base64UrlEncode(input: string) {
  return Buffer.from(input, "utf8").toString("base64url");
}

function base64UrlDecode(input: string) {
  return Buffer.from(input, "base64url").toString("utf8");
}

function sign(value: string) {
  return createHmac("sha256", SESSION_SECRET).update(value).digest("base64url");
}

function encodeSession(payload: AdminSession) {
  const body = base64UrlEncode(JSON.stringify(payload));
  const signature = sign(body);
  return `${body}.${signature}`;
}

function decodeSession(token: string) {
  const [body, signature] = token.split(".");

  if (!body || !signature) {
    return null;
  }

  const expectedSignature = sign(body);
  const safeA = Buffer.from(signature);
  const safeB = Buffer.from(expectedSignature);

  if (safeA.length !== safeB.length) {
    return null;
  }

  if (!timingSafeEqual(safeA, safeB)) {
    return null;
  }

  try {
    const payload = JSON.parse(base64UrlDecode(body)) as AdminSession;

    if (!payload.exp || payload.exp < Math.floor(Date.now() / 1000)) {
      return null;
    }

    return payload;
  } catch {
    return null;
  }
}

export async function createAdminSessionCookie(session: AdminSession) {
  const cookieStore = await cookies();

  cookieStore.set(SESSION_COOKIE_NAME, encodeSession(session), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires: new Date(session.exp * 1000),
  });
}

export async function clearAdminSessionCookie() {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE_NAME);
}

export async function getAdminSession() {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;

  if (!token) {
    return null;
  }

  return decodeSession(token);
}

export async function requireAdminSession() {
  const session = await getAdminSession();

  if (!session) {
    redirect("/login");
  }

  return session;
}

export async function authenticateAdminUser(
  username: string,
  password: string,
) {
  const cleanUsername = username.trim();
  const cleanPassword = password.trim();

  if (!cleanUsername || !cleanPassword) {
    return { ok: false, message: "اسم المستخدم وكلمة المرور مطلوبان." };
  }

  const user = await prisma.adminUser.findUnique({
    where: { username: cleanUsername },
  });

  if (!user) {
    return { ok: false, message: "بيانات الدخول غير صحيحة." };
  }

  if (!user.isActive) {
    return { ok: false, message: "هذا الحساب موقوف." };
  }

  if (!verifyPassword(cleanPassword, user.passwordHash)) {
    return { ok: false, message: "بيانات الدخول غير صحيحة." };
  }

  const session: AdminSession = {
    userId: user.id,
    username: user.username,
    displayName: user.displayName,
    role: user.role,
    isOriginalAdmin: user.isOriginalAdmin,
    exp: Math.floor(Date.now() / 1000) + 60 * 60 * 12,
  };

  await createAdminSessionCookie(session);

  return { ok: true, session };
}