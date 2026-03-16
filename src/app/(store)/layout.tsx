import Link from "next/link";
import type { ReactNode } from "react";
import StoreTopNav from "@/components/StoreTopNav";

export default function StoreLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top,rgba(24,53,97,0.32)_0%,rgba(4,11,24,0)_36%),linear-gradient(180deg,#06101f_0%,#06152b_46%,#071225_100%)] text-white">
      <header className="sticky top-0 z-50 border-b border-[#d4af37]/16 bg-[linear-gradient(180deg,rgba(5,11,22,0.98)_0%,rgba(8,16,31,0.94)_100%)] shadow-[0_16px_44px_rgba(0,0,0,0.34)] backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-5 px-4 py-5 sm:px-6 lg:px-8">
          <div className="flex flex-col text-right">
            <span className="text-[11px] font-extrabold tracking-[0.22em] text-[#d4af37]">
              SCHOOL BOOKS STORE
            </span>
            <Link
              href="/"
              className="mt-1 text-2xl font-extrabold tracking-tight text-[#fff8df] sm:text-3xl"
            >
              متجر الطلبات المدرسية
            </Link>
          </div>

          <StoreTopNav />
        </div>
      </header>

      <main>{children}</main>

      <footer className="border-t border-[#d4af37]/14 bg-[linear-gradient(180deg,rgba(5,11,22,0.92)_0%,rgba(5,11,22,0.98)_100%)]">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-7 text-center sm:px-6 lg:px-8">
          <span className="text-sm font-bold text-[#e8dcc0]">
            مراحل + صفوف + أسعار + متابعة طلبات
          </span>
          <span className="text-xs font-bold text-[#bba97a]">
            واجهة المتجر ولوحة الإدارة بهوية موحدة وواضحة
          </span>
        </div>
      </footer>
    </div>
  );
}
