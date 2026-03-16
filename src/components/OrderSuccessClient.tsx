"use client";

import { useEffect, useState } from "react";

function formatPriceIqd(value: number) {
  return `${new Intl.NumberFormat("ar-IQ").format(value)} د.ع`;
}

type OrderSuccessClientProps = {
  orderNumber: string;
  token: string;
  stage: string;
  grade: string;
  price: number;
};

function fallbackCopyText(text: string) {
  const textarea = document.createElement("textarea");
  textarea.value = text;
  textarea.setAttribute("readonly", "");
  textarea.style.position = "fixed";
  textarea.style.top = "-1000px";
  textarea.style.left = "-1000px";
  document.body.appendChild(textarea);
  textarea.focus();
  textarea.select();
  textarea.setSelectionRange(0, text.length);

  let copied = false;

  try {
    copied = document.execCommand("copy");
  } catch {
    copied = false;
  }

  document.body.removeChild(textarea);
  return copied;
}

export default function OrderSuccessClient({
  orderNumber,
  token,
  stage,
  grade,
  price,
}: OrderSuccessClientProps) {
  const [origin, setOrigin] = useState("");
  const [copyMessage, setCopyMessage] = useState("");

  useEffect(() => {
    setOrigin(window.location.origin);
  }, []);

  const trackingUrl = origin && token ? `${origin}/track/${token}` : "";

  const handleCopy = async () => {
    if (!trackingUrl) {
      setCopyMessage("تعذر تجهيز رابط المتابعة.");
      return;
    }

    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(trackingUrl);
        setCopyMessage("تم نسخ رابط المتابعة بنجاح");
        return;
      }

      const copied = fallbackCopyText(trackingUrl);
      setCopyMessage(copied ? "تم نسخ رابط المتابعة بنجاح" : "تعذر نسخ الرابط");
    } catch {
      const copied = fallbackCopyText(trackingUrl);
      setCopyMessage(copied ? "تم نسخ رابط المتابعة بنجاح" : "تعذر نسخ الرابط");
    }
  };

  const handleWhatsAppShare = () => {
    if (!trackingUrl) {
      setCopyMessage("تعذر تجهيز رابط المتابعة.");
      return;
    }

    const message = `مرحبًا، هذا رابط متابعة طلبي رقم ${orderNumber}\n${trackingUrl}`;
    const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, "_blank", "noopener,noreferrer");
  };

  return (
    <section className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="overflow-hidden rounded-[34px] border border-[#c8a96b]/20 bg-[linear-gradient(135deg,#0b1120_0%,#151c2c_50%,#20263b_100%)] p-8 shadow-[0_30px_100px_rgba(5,10,25,0.45)]">
        <div className="inline-flex rounded-full bg-emerald-500/15 px-4 py-2 text-sm font-extrabold text-emerald-200">
          تم تأكيد الطلب
        </div>

        <h1 className="mt-5 text-3xl font-extrabold text-white">
          تم تسجيل طلبك بنجاح
        </h1>

        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          <div className="rounded-2xl border border-white/10 bg-white/10 p-5">
            <p className="text-sm font-bold text-white/70">رقم الطلب</p>
            <p className="mt-2 text-2xl font-extrabold text-[#ead2a1]">
              {orderNumber}
            </p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/10 p-5">
            <p className="text-sm font-bold text-white/70">السعر</p>
            <p className="mt-2 text-2xl font-extrabold text-[#ead2a1]">
              {formatPriceIqd(price)}
            </p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/10 p-5">
            <p className="text-sm font-bold text-white/70">المرحلة</p>
            <p className="mt-2 text-lg font-extrabold text-white">{stage}</p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/10 p-5">
            <p className="text-sm font-bold text-white/70">الصف</p>
            <p className="mt-2 text-lg font-extrabold text-white">{grade}</p>
          </div>
        </div>

        <div className="mt-6 rounded-2xl border border-white/10 bg-white/10 p-5">
          <p className="text-sm font-bold text-white/70">رابط المتابعة</p>
          <p className="mt-2 break-all text-sm font-extrabold text-white">
            {trackingUrl || "يتم تجهيز الرابط..."}
          </p>
        </div>

        <div className="mt-8 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={handleWhatsAppShare}
            className="rounded-[24px] bg-[linear-gradient(180deg,#ead2a1_0%,#c8a96b_100%)] px-6 py-4 text-base font-extrabold text-[#0f1625]"
          >
            مشاركة عبر واتساب
          </button>

          <button
            type="button"
            onClick={handleCopy}
            className="rounded-[24px] border border-white/15 bg-white/10 px-6 py-4 text-base font-extrabold text-white"
          >
            نسخ الرابط
          </button>
        </div>

        {copyMessage ? (
          <div className="mt-4 rounded-2xl border border-[#c8a96b]/20 bg-[#c8a96b]/10 px-4 py-3 text-sm font-extrabold text-[#f1dfb0]">
            {copyMessage}
          </div>
        ) : null}
      </div>
    </section>
  );
}