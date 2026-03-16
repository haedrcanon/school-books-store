import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Cairo } from "next/font/google";
import "./globals.css";

const cairo = Cairo({
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "متجر البكجات المدرسية",
  description: "متجر ويب بسيط لبيع وحجز البكجات المدرسية مع متابعة الطلب.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <html lang="ar" dir="rtl">
      <body className={`${cairo.className} min-h-screen bg-[var(--bg)] text-[var(--fg)] antialiased`}>
        {children}
      </body>
    </html>
  );
}
