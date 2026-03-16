"use server";

import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { requireAdminSession } from "@/lib/auth";
import { hashPassword } from "@/lib/password";
import { UserRole } from "@/generated/prisma/client";

function toText(formData: FormData, key: string) {
  return String(formData.get(key) ?? "").trim();
}

function toInt(formData: FormData, key: string) {
  const value = Number(formData.get(key));
  return Number.isFinite(value) ? value : 0;
}

function toBool(formData: FormData, key: string) {
  return formData.get(key) === "on";
}

function go(params: Record<string, string>): never {
  const query = new URLSearchParams(params).toString();
  redirect(`/admin/users?${query}`);
}

export async function createUserAction(formData: FormData) {
  await requireAdminSession();

  const username = toText(formData, "username");
  const displayName = toText(formData, "displayName");
  const password = toText(formData, "password");
  const role = toText(formData, "role") as UserRole;

  if (!username || !displayName || !password || !role) {
    go({ error: "أكمل الحقول" });
  }

  if (password.length < 6) {
    go({ error: "كلمة المرور قصيرة" });
  }

  try {
    await prisma.adminUser.create({
      data: {
        username,
        displayName,
        passwordHash: hashPassword(password),
        role,
        isActive: true,
        isOriginalAdmin: false,
      },
    });
  } catch {
    go({ error: "تعذر إضافة المستخدم" });
  }

  go({ ok: "تمت إضافة المستخدم" });
}

export async function updateUserAction(formData: FormData) {
  const session = await requireAdminSession();

  const id = toInt(formData, "id");
  const displayName = toText(formData, "displayName");
  const role = toText(formData, "role") as UserRole;
  const isActive = toBool(formData, "isActive");

  if (!id || !displayName || !role) {
    go({ error: "بيانات غير مكتملة" });
  }

  const user = await prisma.adminUser.findUnique({
    where: { id },
  });

  if (!user) {
    go({ error: "المستخدم غير موجود" });
  }

  if (user.isOriginalAdmin) {
    go({ error: "المدير الأصلي محمي" });
  }

  if (session.userId === user.id && role === UserRole.VIEWER) {
    go({ error: "لا يمكن خفض صلاحية حسابك الحالي إلى مشاهدة فقط" });
  }

  await prisma.adminUser.update({
    where: { id },
    data: {
      displayName,
      role,
      isActive,
    },
  });

  go({ ok: "تم حفظ المستخدم" });
}

export async function resetUserPasswordAction(formData: FormData) {
  await requireAdminSession();

  const id = toInt(formData, "id");
  const newPassword = toText(formData, "newPassword");

  if (!id || !newPassword) {
    go({ error: "بيانات غير مكتملة" });
  }

  if (newPassword.length < 6) {
    go({ error: "كلمة المرور قصيرة" });
  }

  const user = await prisma.adminUser.findUnique({
    where: { id },
  });

  if (!user) {
    go({ error: "المستخدم غير موجود" });
  }

  if (user.isOriginalAdmin) {
    go({ error: "تغيير رمز المدير الأصلي يتم من حسابه فقط" });
  }

  await prisma.adminUser.update({
    where: { id },
    data: {
      passwordHash: hashPassword(newPassword),
    },
  });

  go({ ok: "تم تغيير كلمة المرور" });
}

export async function deleteUserAction(formData: FormData) {
  const session = await requireAdminSession();
  const id = toInt(formData, "id");

  if (!id) {
    go({ error: "معرّف غير صالح" });
  }

  const user = await prisma.adminUser.findUnique({
    where: { id },
  });

  if (!user) {
    go({ error: "المستخدم غير موجود" });
  }

  if (user.isOriginalAdmin) {
    go({ error: "لا يمكن حذف المدير الأصلي" });
  }

  if (session.userId === user.id) {
    go({ error: "لا يمكن حذف حسابك الحالي" });
  }

  await prisma.adminUser.delete({
    where: { id },
  });

  go({ ok: "تم حذف المستخدم" });
}