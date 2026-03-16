import Link from "next/link";
import type { ReactNode } from "react";
import { requireAdminSession } from "@/lib/auth";
import { logoutAction } from "./auth-actions";
import "./admin.css";

const navItems = [
  { href: "/admin", label: "الرئيسية" },
  { href: "/admin/stages", label: "المراحل" },
  { href: "/admin/grades", label: "الصفوف والأسعار" },
  { href: "/admin/orders", label: "الطلبات" },
  { href: "/admin/reports", label: "التقارير" },
  { href: "/admin/users", label: "المستخدمون" },
  { href: "/admin/account", label: "حسابي" },
  { href: "/", label: "المتجر" },
] as const;

const roleLabels = {
  SUPER_ADMIN: "مدير",
  TRACKING_STAFF: "موظف متابعة",
  PRINT_STAFF: "موظف طباعة",
  VIEWER: "مشاهدة فقط",
} as const;

type RoleLabelKey = keyof typeof roleLabels;

function getRoleLabel(role: string) {
  if (role in roleLabels) {
    return roleLabels[role as RoleLabelKey];
  }

  return role;
}

export default async function AdminLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  const session = await requireAdminSession();

  return (
    <div className="admin-shell">
      <header className="admin-topbar sticky top-0 z-40">
        <div className="admin-topbar__inner mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
          <div className="admin-topbar__brand">
            <div className="admin-topbar__kicker">SCHOOL BOOKS STORE</div>
            <div className="admin-topbar__title">لوحة الإدارة</div>
            <div className="admin-topbar__meta">
              <span>{session.displayName}</span>
              <span>•</span>
              <span>
                {session.isOriginalAdmin ? "المدير الأصلي" : getRoleLabel(session.role)}
              </span>
            </div>
          </div>

          <div className="admin-topbar__actions">
            <nav className="admin-nav-scroll" aria-label="روابط لوحة الإدارة">
              {navItems.map((item) => (
                <Link key={item.href} href={item.href} className="admin-nav-button">
                  {item.label}
                </Link>
              ))}
            </nav>

            <form action={logoutAction} className="admin-logout-form">
              <button className="admin-button admin-button--danger" type="submit">
                تسجيل الخروج
              </button>
            </form>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-5 pb-10 sm:px-6 lg:px-8">
        {children}
      </main>
    </div>
  );
}