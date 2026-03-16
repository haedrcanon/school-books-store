import Link from "next/link";
import { prisma } from "@/lib/db";
import { requireAdminSession } from "@/lib/auth";
import { formatDateTime, getOrderStatusLabel } from "@/lib/admin";

export default async function AdminHomePage() {
  await requireAdminSession();

  const [stagesCount, gradesCount, ordersCount, usersCount, latestOrders] = await Promise.all([
    prisma.educationStage.count(),
    prisma.educationGrade.count(),
    prisma.order.count(),
    prisma.adminUser.count(),
    prisma.order.findMany({
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      take: 4,
    }),
  ]);

  return (
    <section className="admin-page">
      <div className="admin-hero">
        <div className="admin-kicker">admin overview</div>
        <div className="admin-title">إدارة المتجر من الهاتف بسهولة</div>
        <div className="admin-hero__text">
          تم تكبير وتبسيط واجهات الإدارة لتكون أوضح في القراءة واللمس على الهاتف، مع
          الحفاظ على نفس الثيم الداكن الفخم للمشروع.
        </div>
      </div>

      <div className="admin-stat-grid">
        <div className="admin-card">
          <div className="admin-card__label">عدد المراحل</div>
          <div className="admin-card__value">{stagesCount}</div>
        </div>
        <div className="admin-card">
          <div className="admin-card__label">عدد الصفوف</div>
          <div className="admin-card__value">{gradesCount}</div>
        </div>
        <div className="admin-card">
          <div className="admin-card__label">عدد الطلبات</div>
          <div className="admin-card__value">{ordersCount}</div>
        </div>
        <div className="admin-card">
          <div className="admin-card__label">عدد المستخدمين</div>
          <div className="admin-card__value">{usersCount}</div>
        </div>
      </div>

      <div className="admin-quick-grid">
        <Link href="/admin/stages" className="admin-quick-link">
          <div className="admin-kicker">stages</div>
          <div className="admin-quick-link__title">المراحل</div>
          <div className="admin-quick-link__text">
            إضافة المراحل وتعديلها وتعطيلها وحذفها بشكل واضح ومريح على الهاتف.
          </div>
        </Link>

        <Link href="/admin/grades" className="admin-quick-link">
          <div className="admin-kicker">grades</div>
          <div className="admin-quick-link__title">الصفوف والأسعار</div>
          <div className="admin-quick-link__text">
            إدارة الصفوف وربطها بالمراحل والتحكم بالسعر والترتيب والحالة.
          </div>
        </Link>

        <Link href="/admin/orders" className="admin-quick-link">
          <div className="admin-kicker">orders</div>
          <div className="admin-quick-link__title">الطلبات</div>
          <div className="admin-quick-link__text">
            تعديل بيانات الطلب والحالة وفتح الفاتورة ورابط المتابعة من نفس الصفحة.
          </div>
        </Link>

        <Link href="/admin/reports" className="admin-quick-link">
          <div className="admin-kicker">reports</div>
          <div className="admin-quick-link__title">التقارير</div>
          <div className="admin-quick-link__text">
            فلترة شاملة مع بطاقات إحصائية وتصدير Excel وطباعة تقرير مرتب.
          </div>
        </Link>

        <Link href="/admin/users" className="admin-quick-link">
          <div className="admin-kicker">users</div>
          <div className="admin-quick-link__title">المستخدمون</div>
          <div className="admin-quick-link__text">
            إضافة المستخدمين وتعديل الصلاحيات وتغيير كلمات المرور وحذف الحسابات.
          </div>
        </Link>

        <Link href="/admin/account" className="admin-quick-link">
          <div className="admin-kicker">account</div>
          <div className="admin-quick-link__title">حسابي</div>
          <div className="admin-quick-link__text">
            عرض بيانات حسابك الحالي وتغيير كلمة المرور من واجهة كبيرة وواضحة.
          </div>
        </Link>
      </div>

      <div className="admin-panel">
        <div className="admin-panel__head">
          <div className="admin-panel__kicker">latest orders</div>
          <div className="admin-panel__title">آخر الطلبات</div>
        </div>

        <div className="admin-panel__body">
          {latestOrders.length ? (
            <div className="admin-list">
              {latestOrders.map((order) => (
                <div key={order.id} className="admin-list-card">
                  <div className="admin-order__head">
                    <div>
                      <div className="admin-order__number">{order.orderNumber}</div>
                      <div className="admin-panel__text">
                        {order.customerName} • {order.phone}
                      </div>
                    </div>
                    <div className="admin-order__badge">
                      {getOrderStatusLabel(order.currentStatus)}
                    </div>
                  </div>
                  <div className="admin-panel__text">
                    {order.stageSnapshotName} • {order.gradeSnapshotName} • {formatDateTime(order.createdAt)}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="admin-empty">لا توجد طلبات حتى الآن.</div>
          )}
        </div>
      </div>
    </section>
  );
}
