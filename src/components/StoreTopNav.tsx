"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const navItems = [
  { href: "/", label: "الرئيسية" },
  { href: "/checkout", label: "إنشاء الطلب" },
  { href: "/admin", label: "الإدارة" },
];

export default function StoreTopNav() {
  const pathname = usePathname();

  return (
    <nav className="flex flex-wrap items-center gap-3">
      {navItems.map((item) => {
        const isActive =
          item.href === "/"
            ? pathname === "/"
            : pathname === item.href || pathname.startsWith(`${item.href}/`);

        return (
          <Link
            key={item.href}
            href={item.href}
            className={`inline-flex min-w-[122px] items-center justify-center rounded-[18px] border px-5 py-3 text-sm font-extrabold transition duration-200 ${
              isActive
                ? "border-[#d4af37]/70 bg-[linear-gradient(180deg,#e3c764_0%,#caa534_100%)] text-[#081223] shadow-[0_10px_30px_rgba(212,175,55,0.22)]"
                : "border-[#d4af37]/22 bg-[linear-gradient(180deg,rgba(18,32,58,0.96)_0%,rgba(10,22,40,0.96)_100%)] text-[#f8f3df] hover:border-[#d4af37]/45 hover:text-white hover:shadow-[0_12px_28px_rgba(0,0,0,0.20)]"
            }`}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
