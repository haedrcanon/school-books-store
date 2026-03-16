import { UserRole } from "@/generated/prisma/client";
import { prisma } from "@/lib/db";
import { requireAdminSession } from "@/lib/auth";
import {
  createUserAction,
  deleteUserAction,
  resetUserPasswordAction,
  updateUserAction,
} from "./actions";

const roleLabels: Record<UserRole, string> = {
  SUPER_ADMIN: "مدير",
  TRACKING_STAFF: "موظف متابعة",
  PRINT_STAFF: "موظف طباعة",
  VIEWER: "مشاهدة فقط",
};

const roles = Object.entries(roleLabels) as Array<[UserRole, string]>;

export default async function UsersPage({
  searchParams,
}: {
  searchParams: Promise<{ ok?: string; error?: string }>;
}) {
  await requireAdminSession();
  const { ok, error } = await searchParams;

  const users = await prisma.adminUser.findMany({
    orderBy: [{ isOriginalAdmin: "desc" }, { id: "asc" }],
  });

  return (
    <section className="admin-page">
      <div className="admin-hero">
        <div className="admin-kicker">users</div>
        <div className="admin-title">إدارة المستخدمين والصلاحيات</div>
        <div className="admin-hero__text">
          كل عمليات الإضافة والتعديل وتغيير كلمة المرور والحذف أصبحت أكبر وأوضح
          للاستخدام من الهاتف بدون كسر الثيم الحالي.
        </div>
      </div>

      {ok ? <div className="admin-alert admin-alert-success">{ok}</div> : null}
      {error ? <div className="admin-alert admin-alert-error">{error}</div> : null}

      <div className="admin-panel admin-form-card">
        <div className="admin-subtitle">إضافة مستخدم جديد</div>

        <form action={createUserAction} className="admin-form-grid">
          <input name="username" placeholder="اسم المستخدم" className="admin-input" />
          <input name="displayName" placeholder="الاسم الظاهر" className="admin-input" />
          <input
            name="password"
            type="password"
            placeholder="كلمة المرور"
            className="admin-input"
          />
          <select name="role" defaultValue={UserRole.TRACKING_STAFF} className="admin-select">
            {roles.map(([value, label]) => (
              <option key={value} value={value} className="bg-slate-900 text-white">
                {label}
              </option>
            ))}
          </select>
          <button className="admin-button admin-button--primary" type="submit">
            إضافة المستخدم
          </button>
        </form>
      </div>

      <div className="admin-list">
        {users.map((user) => (
          <div key={user.id} className="admin-list-card">
            <div className="admin-order__head">
              <div>
                <div className="admin-order__number">{user.displayName}</div>
                <div className="admin-panel__text">
                  {user.username} • {roleLabels[user.role]} • {user.isActive ? "فعال" : "موقوف"}
                </div>
              </div>

              {user.isOriginalAdmin ? (
                <div className="admin-order__badge">المدير الأصلي محمي</div>
              ) : null}
            </div>

            {user.isOriginalAdmin ? (
              <div className="admin-note">
                لا يمكن حذف المدير الأصلي أو تعطيله أو تعديل صلاحيته من هذه الصفحة.
                تغيير كلمة مروره يتم من حسابه هو فقط داخل صفحة حسابي.
              </div>
            ) : (
              <div className="admin-item-grid">
                <form action={updateUserAction} className="admin-form-grid">
                  <input type="hidden" name="id" value={user.id} />
                  <input
                    name="displayName"
                    defaultValue={user.displayName}
                    className="admin-input"
                  />
                  <select name="role" defaultValue={user.role} className="admin-select">
                    {roles.map(([value, label]) => (
                      <option key={value} value={value} className="bg-slate-900 text-white">
                        {label}
                      </option>
                    ))}
                  </select>
                  <label className="admin-toggle">
                    <input name="isActive" type="checkbox" defaultChecked={user.isActive} />
                    فعال
                  </label>
                  <button className="admin-button admin-button--primary" type="submit">
                    حفظ التعديلات
                  </button>
                </form>

                <form action={resetUserPasswordAction} className="admin-form-grid">
                  <input type="hidden" name="id" value={user.id} />
                  <input
                    name="newPassword"
                    type="password"
                    placeholder="كلمة مرور جديدة"
                    className="admin-input"
                  />
                  <button className="admin-button admin-button--secondary" type="submit">
                    تغيير كلمة المرور
                  </button>
                </form>

                <form action={deleteUserAction}>
                  <input type="hidden" name="id" value={user.id} />
                  <button className="admin-button admin-button--danger" type="submit">
                    حذف المستخدم
                  </button>
                </form>
              </div>
            )}
          </div>
        ))}

        {!users.length ? <div className="admin-empty">لا يوجد مستخدمون حاليًا.</div> : null}
      </div>
    </section>
  );
}
