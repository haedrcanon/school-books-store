import {
  createStageAction,
  deleteStageAction,
  updateStageAction,
} from "@/app/(admin)/admin/actions";
import { getAdminStagesData } from "@/lib/admin";

export default async function AdminStagesPage({
  searchParams,
}: {
  searchParams: Promise<{ ok?: string; error?: string }>;
}) {
  const { ok, error } = await searchParams;
  const stages = await getAdminStagesData();

  return (
    <section className="admin-page">
      <div className="admin-hero">
        <div className="admin-kicker">stages</div>
        <div className="admin-title">إدارة المراحل</div>
        <div className="admin-hero__text">
          إضافة المراحل وتعديل الاسم والترتيب والحالة والحذف من بطاقات كبيرة ومريحة
          للاستخدام على الهاتف.
        </div>
      </div>

      {ok ? <div className="admin-alert admin-alert-success">{ok}</div> : null}
      {error ? <div className="admin-alert admin-alert-error">{error}</div> : null}

      <div className="admin-panel admin-form-card">
        <div className="admin-subtitle">إضافة مرحلة جديدة</div>

        <form action={createStageAction} className="admin-form-grid">
          <input name="name" placeholder="اسم المرحلة" className="admin-field" />
          <input
            name="sortOrder"
            type="number"
            defaultValue={0}
            placeholder="الترتيب"
            className="admin-field"
          />
          <button className="admin-btn admin-btn-primary" type="submit">
            إضافة المرحلة
          </button>
        </form>
      </div>

      <div className="admin-grid">
        {stages.map((stage) => (
          <div key={stage.id} className="admin-item">
            <div className="admin-note">
              <strong>{stage.name}</strong>
              <br />
              الترتيب: {stage.sortOrder} • الصفوف المرتبطة: {stage._count.grades}
            </div>

            <div className="admin-item-grid">
              <form action={updateStageAction} className="admin-form-grid">
                <input type="hidden" name="id" value={stage.id} />
                <input name="name" defaultValue={stage.name} className="admin-field" />
                <input
                  name="sortOrder"
                  type="number"
                  defaultValue={stage.sortOrder}
                  className="admin-field"
                />
                <label className="admin-toggle">
                  <input name="isActive" type="checkbox" defaultChecked={stage.isActive} />
                  فعال
                </label>
                <button className="admin-btn admin-btn-primary" type="submit">
                  حفظ التعديلات
                </button>
              </form>

              <div className="admin-row-actions">
                <div className="admin-badge">الصفوف: {stage._count.grades}</div>
                <form action={deleteStageAction}>
                  <input type="hidden" name="id" value={stage.id} />
                  <button className="admin-btn admin-btn-danger" type="submit">
                    حذف المرحلة
                  </button>
                </form>
              </div>
            </div>
          </div>
        ))}

        {!stages.length ? <div className="admin-empty">لا توجد مراحل حاليًا.</div> : null}
      </div>
    </section>
  );
}
