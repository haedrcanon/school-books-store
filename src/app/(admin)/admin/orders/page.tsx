import Link from "next/link";
import {
  deleteOrderAction,
  updateOrderAction,
} from "@/app/(admin)/admin/actions";
import {
  formatDateTime,
  formatPriceIqd,
  getOrderStatusLabel,
  getOrdersForAdmin,
  orderStatusOptions,
} from "@/lib/admin";

export default async function AdminOrdersPage({
  searchParams,
}: {
  searchParams: Promise<{
    ok?: string;
    error?: string;
    q?: string;
    status?: string;
    stageId?: string;
    gradeId?: string;
    dateFrom?: string;
    dateTo?: string;
  }>;
}) {
  const params = await searchParams;
  const { ok, error, ...filters } = params;
  const data = await getOrdersForAdmin(filters);

  return (
    <section className="grid gap-5">
      {ok ? (
        <div className="rounded-[22px] border border-emerald-400/18 bg-emerald-500/12 px-4 py-3 text-sm font-extrabold text-emerald-100">
          {ok}
        </div>
      ) : null}

      {error ? (
        <div className="rounded-[22px] border border-red-400/18 bg-red-500/12 px-4 py-3 text-sm font-extrabold text-red-100">
          {error}
        </div>
      ) : null}

      <div className="admin-card rounded-[28px] p-4 sm:p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-xs font-extrabold tracking-[0.22em] text-[#c7a96b]">
              ORDERS
            </div>
            <div className="mt-1 text-2xl font-extrabold text-white">
              إدارة الطلبات
            </div>
          </div>
        </div>

        <form className="grid gap-3 md:grid-cols-2 xl:grid-cols-6" method="get">
          <input
            name="q"
            defaultValue={filters.q || ""}
            className="admin-input rounded-[18px] px-4 py-3 text-sm font-bold"
            placeholder="بحث برقم الطلب أو الاسم أو الهاتف"
          />

          <select
            name="status"
            defaultValue={filters.status || ""}
            className="admin-select rounded-[18px] px-4 py-3 text-sm font-bold"
          >
            <option value="">كل الحالات</option>
            {orderStatusOptions.map((status) => (
              <option
                key={status.value}
                value={status.value}
                className="bg-slate-950 text-white"
              >
                {status.label}
              </option>
            ))}
          </select>

          <select
            name="stageId"
            defaultValue={filters.stageId || ""}
            className="admin-select rounded-[18px] px-4 py-3 text-sm font-bold"
          >
            <option value="">كل المراحل</option>
            {data.stages.map((stage) => (
              <option
                key={stage.id}
                value={stage.id}
                className="bg-slate-950 text-white"
              >
                {stage.name}
              </option>
            ))}
          </select>

          <select
            name="gradeId"
            defaultValue={filters.gradeId || ""}
            className="admin-select rounded-[18px] px-4 py-3 text-sm font-bold"
          >
            <option value="">كل الصفوف</option>
            {data.grades.map((grade) => (
              <option
                key={grade.id}
                value={grade.id}
                className="bg-slate-950 text-white"
              >
                {grade.stage.name} - {grade.name}
              </option>
            ))}
          </select>

          <input
            name="dateFrom"
            type="date"
            defaultValue={filters.dateFrom || ""}
            className="admin-input rounded-[18px] px-4 py-3 text-sm font-bold"
          />
          <input
            name="dateTo"
            type="date"
            defaultValue={filters.dateTo || ""}
            className="admin-input rounded-[18px] px-4 py-3 text-sm font-bold"
          />

          <button className="admin-primary-btn rounded-[18px] px-5 py-3 text-sm font-extrabold xl:col-span-6">
            بحث
          </button>
        </form>
      </div>

      <div className="grid gap-4">
        {data.orders.map((order) => {
          return (
            <div key={order.id} className="admin-card rounded-[28px] p-4 sm:p-6">
              <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="text-xs font-extrabold tracking-[0.22em] text-[#c7a96b]">
                    ORDER
                  </div>
                  <div className="mt-1 text-2xl font-extrabold text-white">
                    {order.orderNumber}
                  </div>
                  <div className="mt-2 flex flex-wrap gap-2 text-xs font-extrabold">
                    <span className="rounded-full border border-white/10 bg-white/8 px-3 py-1 text-white/80">
                      {getOrderStatusLabel(order.currentStatus)}
                    </span>
                  </div>
                </div>

                <div className="grid gap-2 text-right text-sm font-bold text-white/70">
                  <div>السعر وقت الطلب: {formatPriceIqd(order.priceSnapshotIqd)}</div>
                  <div>تاريخ الإنشاء: {formatDateTime(order.createdAt)}</div>
                </div>
              </div>

              <form action={updateOrderAction} className="grid gap-4">
                <input type="hidden" name="orderId" value={order.id} />

                <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
                  <input
                    name="customerName"
                    defaultValue={order.customerName}
                    className="admin-input rounded-[18px] px-4 py-3 text-sm font-bold"
                    placeholder="اسم الزبون"
                  />
                  <input
                    name="phone"
                    defaultValue={order.phone}
                    className="admin-input rounded-[18px] px-4 py-3 text-sm font-bold"
                    placeholder="الهاتف"
                  />
                  <input
                    name="governorate"
                    defaultValue={order.governorate}
                    className="admin-input rounded-[18px] px-4 py-3 text-sm font-bold"
                    placeholder="المحافظة"
                  />

                  <select
                    name="gradeId"
                    defaultValue={order.gradeId || ""}
                    className="admin-select rounded-[18px] px-4 py-3 text-sm font-bold"
                  >
                    {data.grades.map((grade) => (
                      <option
                        key={grade.id}
                        value={grade.id}
                        className="bg-slate-950 text-white"
                      >
                        {grade.stage.name} - {grade.name} - {formatPriceIqd(grade.priceIqd)}
                      </option>
                    ))}
                  </select>

                  <select
                    name="status"
                    defaultValue={order.currentStatus}
                    className="admin-select rounded-[18px] px-4 py-3 text-sm font-bold"
                  >
                    {orderStatusOptions.map((status) => (
                      <option
                        key={status.value}
                        value={status.value}
                        className="bg-slate-950 text-white"
                      >
                        {status.label}
                      </option>
                    ))}
                  </select>

                  <div className="rounded-[18px] border border-white/10 bg-white/6 px-4 py-3 text-sm font-bold text-white/75">
                    {order.stageSnapshotName} - {order.gradeSnapshotName}
                  </div>
                </div>

                <textarea
                  name="addressNote"
                  defaultValue={order.addressNote}
                  className="admin-input min-h-24 rounded-[18px] px-4 py-3 text-sm font-bold"
                  placeholder="العنوان أو أقرب نقطة دالة"
                />

                <div className="flex flex-wrap gap-3">
                  <button className="admin-primary-btn rounded-[18px] px-5 py-3 text-sm font-extrabold">
                    تعديل الطلب
                  </button>

                  <Link
                    href={`/admin/orders/${order.id}/invoice`}
                    target="_blank"
                    className="rounded-[18px] border border-white/12 bg-white/8 px-5 py-3 text-sm font-extrabold text-white"
                  >
                    🖨️ طباعة ورقة A5
                  </Link>

                  <Link
                    href={`/track/${order.trackingToken}`}
                    target="_blank"
                    className="rounded-[18px] border border-[#c89c47]/20 bg-[#c89c47]/10 px-5 py-3 text-sm font-extrabold text-[#f6e1b6]"
                  >
                    فتح صفحة المتابعة
                  </Link>
                </div>
              </form>

              <form action={deleteOrderAction} className="mt-4">
                <input type="hidden" name="orderId" value={order.id} />
                <button className="rounded-[18px] border border-red-400/16 bg-red-500/12 px-5 py-3 text-sm font-extrabold text-red-100">
                  حذف الطلب
                </button>
              </form>
            </div>
          );
        })}
      </div>
    </section>
  );
}