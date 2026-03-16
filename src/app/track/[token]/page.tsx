import Link from "next/link";
import {
  formatDateTime,
  formatPriceIqd,
  getTrackOrderView,
} from "@/lib/store";

export default async function TrackPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  const order = await getTrackOrderView(token);

  if (!order) {
    return (
      <section className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="overflow-hidden rounded-[34px] border border-[#c8a96b]/20 bg-[linear-gradient(135deg,#0b1120_0%,#151c2c_50%,#20263b_100%)] p-8 shadow-[0_30px_100px_rgba(5,10,25,0.45)]">
          <h1 className="text-3xl font-extrabold text-white">
            لم يتم العثور على الطلب
          </h1>
          <p className="mt-4 text-base leading-8 text-white/75">
            تأكد من صحة رابط المتابعة.
          </p>

          <div className="mt-6">
            <Link
              href="/checkout"
              className="rounded-[24px] bg-[linear-gradient(180deg,#ead2a1_0%,#c8a96b_100%)] px-6 py-4 text-base font-extrabold text-[#0f1625]"
            >
              العودة إلى الطلب
            </Link>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="grid gap-6 lg:grid-cols-[0.95fr_1.05fr]">
        <div className="overflow-hidden rounded-[34px] border border-[#c8a96b]/20 bg-[linear-gradient(135deg,#0b1120_0%,#151c2c_50%,#20263b_100%)] p-6 shadow-[0_30px_100px_rgba(5,10,25,0.45)]">
          <h2 className="text-xl font-extrabold text-white">معلومات الطلب</h2>

          <div className="mt-6 grid gap-4">
            <div className="rounded-2xl border border-white/10 bg-white/10 p-4">
              <p className="text-sm font-bold text-white/70">رقم الطلب</p>
              <p className="mt-2 text-xl font-extrabold text-[#ead2a1]">
                {order.orderNumber}
              </p>
            </div>

            <div className="rounded-2xl border border-white/10 bg-white/10 p-4">
              <p className="text-sm font-bold text-white/70">اسم الزبون</p>
              <p className="mt-2 text-base font-extrabold text-white">
                {order.customerName}
              </p>
            </div>

            <div className="rounded-2xl border border-white/10 bg-white/10 p-4">
              <p className="text-sm font-bold text-white/70">المحافظة</p>
              <p className="mt-2 text-base font-extrabold text-white">
                {order.governorate}
              </p>
            </div>

            <div className="rounded-2xl border border-white/10 bg-white/10 p-4">
              <p className="text-sm font-bold text-white/70">العنوان أو أقرب نقطة</p>
              <p className="mt-2 text-base font-extrabold text-white">
                {order.addressNote}
              </p>
            </div>

            <div className="rounded-2xl border border-white/10 bg-white/10 p-4">
              <p className="text-sm font-bold text-white/70">الهاتف</p>
              <p className="mt-2 text-base font-extrabold text-white">
                {order.phone}
              </p>
            </div>

            <div className="rounded-2xl border border-white/10 bg-white/10 p-4">
              <p className="text-sm font-bold text-white/70">المرحلة</p>
              <p className="mt-2 text-base font-extrabold text-white">
                {order.stageName}
              </p>
            </div>

            <div className="rounded-2xl border border-white/10 bg-white/10 p-4">
              <p className="text-sm font-bold text-white/70">الصف</p>
              <p className="mt-2 text-base font-extrabold text-white">
                {order.gradeName}
              </p>
            </div>

            <div className="rounded-2xl border border-white/10 bg-white/10 p-4">
              <p className="text-sm font-bold text-white/70">السعر وقت الطلب</p>
              <p className="mt-2 text-base font-extrabold text-[#ead2a1]">
                {formatPriceIqd(order.priceIqd)}
              </p>
            </div>

            <div className="rounded-2xl border border-white/10 bg-white/10 p-4">
              <p className="text-sm font-bold text-white/70">الحالة الحالية</p>
              <p className="mt-2 text-base font-extrabold text-[#ead2a1]">
                {order.currentStatusLabel}
              </p>
            </div>

            <div className="rounded-2xl border border-white/10 bg-white/10 p-4">
              <p className="text-sm font-bold text-white/70">آخر تحديث</p>
              <p className="mt-2 text-base font-extrabold text-white">
                {formatDateTime(order.lastUpdatedAt)}
              </p>
            </div>
          </div>
        </div>

        <div className="grid gap-6">
          <div className="overflow-hidden rounded-[34px] border border-[#c8a96b]/20 bg-[linear-gradient(135deg,#0b1120_0%,#151c2c_50%,#20263b_100%)] p-6 shadow-[0_30px_100px_rgba(5,10,25,0.45)]">
            <h2 className="text-xl font-extrabold text-white">تسلسل حالة الطلب</h2>

            <div className="mt-6 grid gap-4">
              {order.timeline.map((step, index) => (
                <div
                  key={`${step.key}-${index}`}
                  className={`rounded-2xl border p-4 ${
                    step.active
                      ? "border-[#c8a96b]/40 bg-[#c8a96b]/12"
                      : step.done
                        ? "border-emerald-400/20 bg-emerald-500/10"
                        : "border-white/10 bg-white/10"
                  }`}
                >
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <p className="text-sm font-bold text-white/60">
                        المرحلة {index + 1}
                      </p>
                      <p className="mt-1 text-base font-extrabold text-white">
                        {step.label}
                      </p>
                    </div>

                    <span
                      className={`rounded-full px-3 py-1 text-xs font-extrabold ${
                        step.active
                          ? "bg-[#ead2a1] text-[#0f1625]"
                          : step.done
                            ? "bg-emerald-100 text-emerald-700"
                            : "bg-white text-slate-500"
                      }`}
                    >
                      {step.active ? "الحالة الحالية" : step.done ? "منجزة" : "لاحقًا"}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="overflow-hidden rounded-[34px] border border-[#c8a96b]/20 bg-[linear-gradient(135deg,#0b1120_0%,#151c2c_50%,#20263b_100%)] p-6 shadow-[0_30px_100px_rgba(5,10,25,0.45)]">
            <h2 className="text-xl font-extrabold text-white">سجل التحديثات</h2>

            <div className="mt-6 grid gap-4">
              {order.logs.map((log) => (
                <div
                  key={log.id}
                  className="rounded-2xl border border-white/10 bg-white/10 p-4"
                >
                  <p className="text-base font-extrabold text-white">
                    {log.statusLabel}
                  </p>
                  <p className="mt-2 text-sm leading-7 text-white/70">
                    {log.note || "تم تحديث حالة الطلب."}
                  </p>
                  <p className="mt-2 text-xs font-bold text-white/55">
                    {formatDateTime(log.createdAt)}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
