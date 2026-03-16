import Link from "next/link";
import PrintButton from "@/components/PrintButton";
import {
  formatDateTime,
  formatPriceIqd,
  getOrderStatusLabel,
  getOrdersForReports,
  orderStatusOptions,
} from "@/lib/admin";

export default async function AdminReportsPage({
  searchParams,
}: {
  searchParams: Promise<{
    q?: string;
    status?: string;
    stageId?: string;
    gradeId?: string;
    dateFrom?: string;
    dateTo?: string;
  }>;
}) {
  const filters = await searchParams;
  const data = await getOrdersForReports(filters);

  const exportParams = new URLSearchParams();
  if (filters.q) exportParams.set("q", filters.q);
  if (filters.status) exportParams.set("status", filters.status);
  if (filters.stageId) exportParams.set("stageId", filters.stageId);
  if (filters.gradeId) exportParams.set("gradeId", filters.gradeId);
  if (filters.dateFrom) exportParams.set("dateFrom", filters.dateFrom);
  if (filters.dateTo) exportParams.set("dateTo", filters.dateTo);

  return (
    <section className="admin-page">
      <div className="admin-hero">
        <div className="admin-kicker">reports</div>
        <div className="admin-title">التقارير</div>
        <div className="admin-hero__text">
          تقارير كبيرة وواضحة للهاتف مع فلاتر سهلة، بطاقات إحصائية، وتصدير Excel وطباعة.
        </div>
      </div>

      <div className="admin-panel">
        <div className="admin-panel__head">
          <div className="admin-panel__kicker">filters</div>
          <div className="admin-panel__title">فلترة التقرير</div>
        </div>

        <div className="admin-panel__body">
          <form className="admin-form admin-form--row" method="get">
            <input name="q" defaultValue={filters.q || ""} className="admin-input" placeholder="بحث" />
            <select name="status" defaultValue={filters.status || ""} className="admin-select">
              <option value="">كل الحالات</option>
              {orderStatusOptions.map((status) => (
                <option key={status.value} value={status.value}>
                  {status.label}
                </option>
              ))}
            </select>

            <select name="stageId" defaultValue={filters.stageId || ""} className="admin-select">
              <option value="">كل المراحل</option>
              {data.stages.map((stage) => (
                <option key={stage.id} value={stage.id}>
                  {stage.name}
                </option>
              ))}
            </select>

            <select name="gradeId" defaultValue={filters.gradeId || ""} className="admin-select">
              <option value="">كل الصفوف</option>
              {data.grades.map((grade) => (
                <option key={grade.id} value={grade.id}>
                  {grade.stage.name} - {grade.name}
                </option>
              ))}
            </select>

            <input name="dateFrom" type="date" defaultValue={filters.dateFrom || ""} className="admin-input" />
            <input name="dateTo" type="date" defaultValue={filters.dateTo || ""} className="admin-input" />

            <div className="admin-actions">
              <button className="admin-button admin-button--primary" type="submit">
                عرض التقرير
              </button>
              <Link href={`/api/reports/orders?${exportParams.toString()}`} className="admin-button admin-button--secondary">
                تصدير Excel
              </Link>
              <PrintButton label="طباعة التقرير" className="admin-button admin-button--ghost no-print" />
            </div>
          </form>
        </div>
      </div>

      <div className="admin-grid--cards">
        <div className="admin-card">
          <div className="admin-card__label">إجمالي الطلبات</div>
          <div className="admin-card__value">{data.summary.totalOrders}</div>
        </div>
        <div className="admin-card">
          <div className="admin-card__label">إجمالي المبلغ</div>
          <div className="admin-card__value">{formatPriceIqd(data.summary.totalAmount)}</div>
        </div>
        {data.summary.byStatus.map((item) => (
          <div key={item.label} className="admin-card">
            <div className="admin-card__label">{item.label}</div>
            <div className="admin-card__value">{item.count}</div>
          </div>
        ))}
      </div>

      <div className="admin-panel admin-mobile-only">
        <div className="admin-panel__head">
          <div className="admin-panel__kicker">report items</div>
          <div className="admin-panel__title">نتائج التقرير</div>
        </div>
        <div className="admin-mobile-report-list">
          {data.orders.map((order) => (
            <div key={order.id} className="admin-mobile-report-card">
              <div className="admin-mobile-report-card__head">
                <div>
                  <div className="admin-mobile-report-card__number">{order.orderNumber}</div>
                  <div className="admin-panel__text">{order.customerName} • {order.phone}</div>
                </div>
                <div className="admin-order__badge">{getOrderStatusLabel(order.currentStatus)}</div>
              </div>
              <div className="admin-mobile-report-card__meta">
                <div>المحافظة: {order.governorate}</div>
                <div>المرحلة: {order.stageSnapshotName}</div>
                <div>الصف: {order.gradeSnapshotName}</div>
                <div>السعر: {formatPriceIqd(order.priceSnapshotIqd)}</div>
                <div>التاريخ: {formatDateTime(order.createdAt)}</div>
              </div>
            </div>
          ))}

          {!data.orders.length ? <div className="admin-empty">لا توجد نتائج حاليًا.</div> : null}
        </div>
      </div>

      <div className="admin-panel admin-desktop-only">
        <div className="admin-panel__body">
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>رقم الطلب</th>
                  <th>الزبون</th>
                  <th>الهاتف</th>
                  <th>المحافظة</th>
                  <th>المرحلة</th>
                  <th>الصف</th>
                  <th>السعر</th>
                  <th>الحالة</th>
                  <th>التاريخ</th>
                </tr>
              </thead>
              <tbody>
                {data.orders.map((order) => (
                  <tr key={order.id}>
                    <td>{order.orderNumber}</td>
                    <td>{order.customerName}</td>
                    <td>{order.phone}</td>
                    <td>{order.governorate}</td>
                    <td>{order.stageSnapshotName}</td>
                    <td>{order.gradeSnapshotName}</td>
                    <td>{formatPriceIqd(order.priceSnapshotIqd)}</td>
                    <td>{getOrderStatusLabel(order.currentStatus)}</td>
                    <td>{formatDateTime(order.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  );
}
