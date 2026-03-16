"use server";

import { redirect } from "next/navigation";
import { authenticateAdminUser } from "@/lib/auth";

export async function loginAction(formData: FormData) {
  const username = String(formData.get("username") ?? "");
  const password = String(formData.get("password") ?? "");

  const result = await authenticateAdminUser(username, password);

  if (!result.ok) {
    const params = new URLSearchParams();
    params.set("error", result.message ?? "تعذر تسجيل الدخول.");
    redirect(`/login?${params.toString()}`);
  }

  redirect("/admin");
}