import { prisma } from "@/lib/db";
import { requireAdminSession } from "@/lib/auth";
import { changeOriginalAdminPasswordAction } from "../auth-actions";

export default async function AccountPage({
  searchParams,
}: {
  searchParams: Promise<{ ok?: string; error?: string }>;
}) {
  const session = await requireAdminSession();
  const { ok, error } = await searchParams;

  const user = await prisma.adminUser.findUniqueOrThrow({
    where: { id: session.userId },
  });

  return (
    <section className="admin-page">
      <div className="admin-hero">
        <div className="admin-kicker">account</div>
        <div className="admin-title">حسابي</div>
        <div className="admin-hero__text">
          صفحة واضحة للهاتف لعرض بيانات الحساب الحالي وتغيير كلمة المرور بطريقة أسهل.
        </div>
      </div>

      {ok ? <div className="admin-alert admin-alert-success">{ok}</div> : null}
      {error ? <div className="admin-alert admin-alert-error">{error}</div> : null}

      <div className="admin-panel">
        <div className="admin-panel__head">
          <div className="admin-panel__kicker">profile</div>
          <div className="admin-panel__title">بيانات الحساب</div>
        </div>

        <div className="admin-form-grid">
          <div className="admin-soft">
            <div className="admin-field__label">الاسم الظاهر</div>
            <div className="admin-field__value">{user.displayName}</div>
          </div>
          <div className="admin-soft">
            <div className="admin-field__label">اسم المستخدم</div>
            <div className="admin-field__value">{user.username}</div>
          </div>
          <div className="admin-soft">
            <div className="admin-field__label">الصلاحية</div>
            <div className="admin-field__value">{user.role}</div>
          </div>
          <div className="admin-soft">
            <div className="admin-field__label">نوع الحماية</div>
            <div className="admin-field__value">
              {user.isOriginalAdmin ? "المدير الأصلي" : "مستخدم عادي"}
            </div>
          </div>
        </div>
      </div>

      <div className="admin-panel">
        <div className="admin-panel__head">
          <div className="admin-panel__kicker">security</div>
          <div className="admin-panel__title">تغيير كلمة المرور</div>
        </div>

        {user.isOriginalAdmin ? (
          <form action={changeOriginalAdminPasswordAction} className="admin-form-grid">
            <input
              name="currentPassword"
              type="password"
              placeholder="كلمة المرور الحالية"
              className="admin-input"
            />
            <input
              name="newPassword"
              type="password"
              placeholder="كلمة المرور الجديدة"
              className="admin-input"
            />
            <input
              name="confirmPassword"
              type="password"
              placeholder="تأكيد كلمة المرور الجديدة"
              className="admin-input"
            />
            <button className="admin-button admin-button--primary" type="submit">
              حفظ كلمة المرور
            </button>
          </form>
        ) : (
          <div className="admin-note">
            هذا الحساب لا يملك صلاحية تغيير رمز المدير الأصلي. تغيير كلمة المرور الحساسة
            يتم من حساب المدير الأصلي نفسه فقط.
          </div>
        )}
      </div>
    </section>
  );
}
