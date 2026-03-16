"use server";

import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { clearAdminSessionCookie, requireAdminSession } from "@/lib/auth";
import { hashPassword, verifyPassword } from "@/lib/password";

function goToAccount(params: Record<string, string>): never {
  const search = new URLSearchParams(params);
  redirect(`/admin/account?${search.toString()}`);
}

export async function logoutAction() {
  await clearAdminSessionCookie();
  redirect("/login");
}

export async function changeOriginalAdminPasswordAction(formData: FormData) {
  const session = await requireAdminSession();

  if (!session.isOriginalAdmin) {
    goToAccount({ error: "غير مصرح" });
  }

  const currentPassword = String(formData.get("currentPassword") ?? "").trim();
  const newPassword = String(formData.get("newPassword") ?? "").trim();
  const confirmPassword = String(formData.get("confirmPassword") ?? "").trim();

  if (!currentPassword || !newPassword || !confirmPassword) {
    goToAccount({ error: "أكمل الحقول" });
  }

  if (newPassword.length < 6) {
    goToAccount({ error: "كلمة المرور الجديدة قصيرة" });
  }

  if (newPassword !== confirmPassword) {
    goToAccount({ error: "كلمتا المرور غير متطابقتين" });
  }

  const user = await prisma.adminUser.findUnique({
    where: { id: session.userId },
  });

  if (!user || !user.isOriginalAdmin) {
    goToAccount({ error: "الحساب غير صالح" });
  }

  if (!verifyPassword(currentPassword, user.passwordHash)) {
    goToAccount({ error: "كلمة المرور الحالية غير صحيحة" });
  }

  await prisma.adminUser.update({
    where: { id: user.id },
    data: {
      passwordHash: hashPassword(newPassword),
    },
  });

  goToAccount({ ok: "تم تغيير كلمة المرور" });
}