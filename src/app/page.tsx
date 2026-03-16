import Link from "next/link";

export default function HomePage() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="overflow-hidden rounded-[34px] border border-[#c8a96b]/20 bg-[linear-gradient(135deg,#0b1120_0%,#151c2c_50%,#20263b_100%)] shadow-[0_30px_100px_rgba(5,10,25,0.45)]">
        <div className="grid gap-8 px-6 py-10 lg:grid-cols-[1.1fr_0.9fr] lg:px-10">
          <div>
            <div className="text-xs font-extrabold tracking-[0.22em] text-[#d6bd8a]">
              IRAQ SCHOOL ORDERS
            </div>

            <h1 className="mt-4 text-4xl font-extrabold leading-[1.7] text-white sm:text-5xl">
              اطلب كتب الصف بسهولة
            </h1>

            <p className="mt-5 max-w-2xl text-lg leading-9 text-white/75">
              اختر المرحلة ثم الصف ثم أكمل بياناتك. لا توجد بكجات، فقط المراحل
              والصفوف والسعر الخاص بكل صف.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/checkout"
                className="rounded-[24px] bg-[linear-gradient(180deg,#ead2a1_0%,#c8a96b_100%)] px-6 py-4 text-base font-extrabold text-[#0f1625] shadow-[0_16px_36px_rgba(200,169,107,0.24)]"
              >
                ابدأ الطلب
              </Link>

              <Link
                href="/admin"
                className="rounded-[24px] border border-white/20 bg-white/10 px-6 py-4 text-base font-extrabold text-white"
              >
                فتح الإدارة
              </Link>
            </div>
          </div>

          <div className="grid gap-4">
            {[
              "اختيار المرحلة",
              "اختيار الصف",
              "إدخال البيانات",
              "الحصول على رابط المتابعة",
            ].map((item, index) => (
              <div
                key={item}
                className="rounded-[28px] border border-[#c8a96b]/18 bg-white/10 p-5"
              >
                <div className="text-xs font-extrabold tracking-[0.18em] text-[#d6bd8a]">
                  STEP {index + 1}
                </div>
                <div className="mt-3 text-xl font-extrabold text-white">
                  {item}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
