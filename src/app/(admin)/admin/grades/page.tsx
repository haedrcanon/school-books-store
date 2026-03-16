import {
  createGradeAction,
  deleteGradeAction,
  updateGradeAction,
} from "@/app/(admin)/admin/actions";
import { formatPriceIqd, getAdminGradesData } from "@/lib/admin";

export default async function AdminGradesPage({
  searchParams,
}: {
  searchParams: Promise<{ ok?: string; error?: string }>;
}) {
  const { ok, error } = await searchParams;
  const data = await getAdminGradesData();

  return (
    <section className="admin-page">
      <div className="admin-hero">
        <div className="admin-kicker">grades</div>
        <div className="admin-title">إدارة الصفوف والأسعار</div>
        <div className="admin-hero__text">
          شاشة موحدة ومريحة للهاتف لإضافة الصفوف وربطها بالمراحل وتعديل السعر والترتيب
          والحالة والحذف.
        </div>
      </div>

      {ok ? <div className="admin-alert admin-alert-success">{ok}</div> : null}
      {error ? <div className="admin-alert admin-alert-error">{error}</div> : null}

      <div className="admin-panel admin-form-card">
        <div className="admin-subtitle">إضافة صف جديد</div>

        <form action={createGradeAction} className="admin-form-grid">
          <select name="stageId" className="admin-select" defaultValue="">
            <option value="" disabled>
              اختر المرحلة
            </option>
            {data.stages.map((stage) => (
              <option key={stage.id} value={stage.id}>
                {stage.name}
              </option>
            ))}
          </select>

          <input name="name" placeholder="اسم الصف" className="admin-field" />
          <input name="priceIqd" type="number" placeholder="السعر" className="admin-field" />
          <input
            name="sortOrder"
            type="number"
            defaultValue={0}
            placeholder="الترتيب"
            className="admin-field"
          />

          <button className="admin-btn admin-btn-primary" type="submit">
            إضافة الصف
          </button>
        </form>
      </div>

      <div className="admin-grid">
        {data.grades.map((grade) => (
          <div key={grade.id} className="admin-item">
            <div className="admin-note">
              <strong>
                {grade.stage.name} - {grade.name}
              </strong>
              <br />
              السعر الحالي: {formatPriceIqd(grade.priceIqd)} • الطلبات المرتبطة: {grade._count.orders}
            </div>

            <div className="admin-item-grid">
              <form action={updateGradeAction} className="admin-form-grid">
                <input type="hidden" name="id" value={grade.id} />
                <select name="stageId" defaultValue={grade.stageId} className="admin-select">
                  {data.stages.map((stage) => (
                    <option key={stage.id} value={stage.id}>
                      {stage.name}
                    </option>
                  ))}
                </select>

                <input name="name" defaultValue={grade.name} className="admin-field" />
                <input
                  name="priceIqd"
                  type="number"
                  defaultValue={grade.priceIqd}
                  className="admin-field"
                />
                <input
                  name="sortOrder"
                  type="number"
                  defaultValue={grade.sortOrder}
                  className="admin-field"
                />
                <label className="admin-toggle">
                  <input name="isActive" type="checkbox" defaultChecked={grade.isActive} />
                  فعال
                </label>

                <button className="admin-btn admin-btn-primary" type="submit">
                  حفظ التعديلات
                </button>
              </form>

              <div className="admin-row-actions">
                <div className="admin-badge">الطلبات: {grade._count.orders}</div>
                <form action={deleteGradeAction}>
                  <input type="hidden" name="id" value={grade.id} />
                  <button className="admin-btn admin-btn-danger" type="submit">
                    حذف الصف
                  </button>
                </form>
              </div>
            </div>
          </div>
        ))}

        {!data.grades.length ? <div className="admin-empty">لا توجد صفوف حاليًا.</div> : null}
      </div>
    </section>
  );
}
