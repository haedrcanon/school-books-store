import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/auth";
import { loginAction } from "./actions";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const session = await getAdminSession();

  if (session) {
    redirect("/admin");
  }

  const { error } = await searchParams;

  return (
    <section className="min-h-screen bg-[radial-gradient(circle_at_top_left,rgba(137,168,154,0.18),transparent_28%),linear-gradient(180deg,#09131b_0%,#0f1d28_55%,#162734_100%)] px-4 py-10">
      <div className="mx-auto max-w-md">
        <div className="rounded-[32px] border border-white/10 bg-white/8 p-8 shadow-[0_24px_60px_rgba(0,0,0,0.35)] backdrop-blur-xl">
          <div className="mb-6">
            <div className="text-xs font-extrabold tracking-[0.25em] text-[#c7a96b]">
              ADMIN LOGIN
            </div>
            <h1 className="mt-3 text-3xl font-extrabold text-white">
              تسجيل دخول الإدارة
            </h1>
          </div>

          <form action={loginAction} className="grid gap-4">
            <input
              name="username"
              placeholder="اسم المستخدم"
              className="rounded-[22px] border border-white/12 bg-white/8 px-5 py-4 text-base font-bold text-white placeholder:text-white/45"
            />

            <input
              name="password"
              type="password"
              placeholder="كلمة المرور"
              className="rounded-[22px] border border-white/12 bg-white/8 px-5 py-4 text-base font-bold text-white placeholder:text-white/45"
            />

            {error ? (
              <div className="rounded-[22px] border border-red-400/25 bg-red-500/12 px-4 py-3 text-sm font-extrabold text-red-200">
                {error}
              </div>
            ) : null}

            <button className="rounded-[24px] bg-[linear-gradient(180deg,#e8c57a_0%,#c89c47_100%)] px-6 py-4 text-base font-extrabold text-[#0c1822] shadow-[0_16px_32px_rgba(200,156,71,0.22)]">
              دخول
            </button>
          </form>

          <div className="mt-6 rounded-[22px] border border-white/8 bg-black/15 px-4 py-4 text-sm font-bold leading-7 text-white/75">
            اسم المستخدم الافتراضي: <span className="text-white">admin</span>
            <br />
            كلمة المرور الافتراضية: <span className="text-white">123456</span>
          </div>
        </div>
      </div>
    </section>
  );
}