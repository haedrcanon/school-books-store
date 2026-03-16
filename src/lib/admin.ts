import { Prisma, OrderStatus, UserRole, WaseetPrepStatus } from "@/generated/prisma/client";
import { prisma } from "@/lib/db";
import {
  findWaseetCityByName,
  findWaseetPackageSizeByLabel,
  isWaseetConfigured,
  waseetGetCities,
  waseetGetPackageSizes,
  waseetGetRegions,
  type WaseetCity,
  type WaseetPackageSize,
  type WaseetRegion,
} from "@/lib/waseet";

export const orderStatusOptions: { value: OrderStatus; label: string }[] = [
  { value: OrderStatus.RECEIVED, label: "تم استلام الحجز" },
  { value: OrderStatus.PENDING_CONFIRMATION, label: "بانتظار التأكيد" },
  { value: OrderStatus.PREPARING, label: "جاري التجهيز" },
  { value: OrderStatus.READY_FOR_PICKUP, label: "جاهز للاستلام" },
  { value: OrderStatus.OUT_FOR_DELIVERY, label: "قيد التوصيل" },
  { value: OrderStatus.COMPLETED, label: "مكتمل" },
  { value: OrderStatus.CANCELED, label: "ملغي" },
];

export const userRoleOptions: { value: UserRole; label: string }[] = [
  { value: UserRole.SUPER_ADMIN, label: "مدير كامل" },
  { value: UserRole.TRACKING_STAFF, label: "موظف متابعة طلبات" },
  { value: UserRole.PRINT_STAFF, label: "موظف طباعة" },
  { value: UserRole.VIEWER, label: "مشاهدة فقط" },
];

export const waseetStatusOptions: { value: WaseetPrepStatus; label: string }[] = [
  { value: WaseetPrepStatus.NOT_PREPARED, label: "غير مجهز للوسيط" },
  { value: WaseetPrepStatus.READY_TO_FILL, label: "جاهز للتجهيز" },
  { value: WaseetPrepStatus.CUSTOMER_INFO_READY, label: "تم حفظ بيانات الزبون" },
  { value: WaseetPrepStatus.ORDER_INFO_READY, label: "تم حفظ بيانات الوسيط" },
  { value: WaseetPrepStatus.SENT_TO_WASEET, label: "تم الإرسال للوسيط" },
];

export type OrdersFilterInput = {
  q?: string;
  status?: string;
  stageId?: string;
  gradeId?: string;
  dateFrom?: string;
  dateTo?: string;
};

export function getOrderStatusLabel(status: OrderStatus) {
  return orderStatusOptions.find((item) => item.value === status)?.label ?? status;
}

export function getUserRoleLabel(role: UserRole) {
  return userRoleOptions.find((item) => item.value === role)?.label ?? role;
}

export function getWaseetStatusLabel(status: WaseetPrepStatus) {
  return waseetStatusOptions.find((item) => item.value === status)?.label ?? status;
}

export function formatPriceIqd(value: number) {
  return `${new Intl.NumberFormat("ar-IQ").format(value)} د.ع`;
}

export function formatDateTime(value: Date) {
  return new Intl.DateTimeFormat("ar-IQ", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(value);
}

export async function getAdminDashboardData() {
  const [stages, grades, orders, users] = await Promise.all([
    prisma.educationStage.count(),
    prisma.educationGrade.count(),
    prisma.order.count(),
    prisma.adminUser.count(),
  ]);

  return { stages, grades, orders, users };
}

export async function getAdminUsersData() {
  return prisma.adminUser.findMany({
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
  });
}

export async function getAdminStagesData() {
  return prisma.educationStage.findMany({
    orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
    include: {
      _count: {
        select: {
          grades: true,
        },
      },
    },
  });
}

export async function getAdminGradesData() {
  const [stages, grades] = await Promise.all([
    prisma.educationStage.findMany({
      orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
    }),
    prisma.educationGrade.findMany({
      include: {
        stage: true,
        _count: {
          select: {
            orders: true,
          },
        },
      },
      orderBy: [{ stage: { sortOrder: "asc" } }, { sortOrder: "asc" }, { id: "asc" }],
    }),
  ]);

  return { stages, grades };
}

export async function getAdminReportsFiltersData() {
  const [stages, grades] = await Promise.all([
    prisma.educationStage.findMany({
      where: { isActive: true },
      orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
    }),
    prisma.educationGrade.findMany({
      where: { isActive: true, stage: { isActive: true } },
      include: { stage: true },
      orderBy: [{ stage: { sortOrder: "asc" } }, { sortOrder: "asc" }, { id: "asc" }],
    }),
  ]);

  return { stages, grades };
}

export function buildOrderWhere(filters: OrdersFilterInput): Prisma.OrderWhereInput {
  const q = (filters.q || "").trim();
  const status = (filters.status || "").trim() as OrderStatus | "";
  const stageId = Number(filters.stageId || "");
  const gradeId = Number(filters.gradeId || "");
  const dateFrom = (filters.dateFrom || "").trim();
  const dateTo = (filters.dateTo || "").trim();

  const where: Prisma.OrderWhereInput = {};

  if (q) {
    where.OR = [
      { orderNumber: { contains: q } },
      { customerName: { contains: q } },
      { phone: { contains: q } },
      { governorate: { contains: q } },
      { gradeSnapshotName: { contains: q } },
      { stageSnapshotName: { contains: q } },
      { waseetShipmentNumber: { contains: q } },
      { waseetQrLink: { contains: q } },
    ];
  }

  if (status && Object.values(OrderStatus).includes(status)) {
    where.currentStatus = status;
  }

  if (gradeId) {
    where.gradeId = gradeId;
  } else if (stageId) {
    where.grade = { stageId };
  }

  if (dateFrom || dateTo) {
    where.createdAt = {};
    if (dateFrom) {
      where.createdAt.gte = new Date(`${dateFrom}T00:00:00`);
    }
    if (dateTo) {
      where.createdAt.lte = new Date(`${dateTo}T23:59:59`);
    }
  }

  return where;
}

function toPositiveInt(value: string | number | null | undefined) {
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
}

async function getWaseetLookupsForOrders(
  orders: Array<{
    governorate: string;
    waseetCity?: string | null;
    waseetCityId?: number | null;
    waseetPackageSize?: string | null;
  }>,
) {
  if (!isWaseetConfigured()) {
    return {
      waseetEnabled: false,
      waseetCities: [] as WaseetCity[],
      waseetPackageSizes: [] as WaseetPackageSize[],
      waseetRegionsByCityId: {} as Record<string, WaseetRegion[]>,
      waseetLookupError: null as string | null,
    };
  }

  try {
    const [waseetCities, waseetPackageSizes] = await Promise.all([
      waseetGetCities(),
      waseetGetPackageSizes(),
    ]);

    const cityIds = new Set<number>();

    for (const order of orders) {
      const explicitId = toPositiveInt(order.waseetCityId);
      if (explicitId) {
        cityIds.add(explicitId);
        continue;
      }

      const matched = findWaseetCityByName(waseetCities, order.waseetCity || order.governorate);
      if (matched) {
        cityIds.add(Number(matched.id));
      }
    }

    const regionsEntries = await Promise.all(
      Array.from(cityIds).map(async (cityId) => {
        try {
          const regions = await waseetGetRegions(cityId);
          return [String(cityId), regions] as const;
        } catch {
          return [String(cityId), []] as const;
        }
      }),
    );

    return {
      waseetEnabled: true,
      waseetCities,
      waseetPackageSizes,
      waseetRegionsByCityId: Object.fromEntries(regionsEntries) as Record<string, WaseetRegion[]>,
      waseetLookupError: null as string | null,
    };
  } catch (error) {
    return {
      waseetEnabled: true,
      waseetCities: [] as WaseetCity[],
      waseetPackageSizes: [] as WaseetPackageSize[],
      waseetRegionsByCityId: {} as Record<string, WaseetRegion[]>,
      waseetLookupError:
        error instanceof Error ? error.message : "تعذر تحميل قوائم الوسيط من الـ API.",
    };
  }
}

export function inferOrderWaseetCity(order: { governorate: string; waseetCity?: string | null; waseetCityId?: number | null }, cities: WaseetCity[]) {
  const explicitId = toPositiveInt(order.waseetCityId);
  if (explicitId) {
    return cities.find((city) => Number(city.id) === explicitId) || null;
  }

  return findWaseetCityByName(cities, order.waseetCity || order.governorate);
}

export function inferOrderWaseetPackageSize(
  order: { waseetPackageSize?: string | null; waseetPackageSizeId?: number | null },
  packageSizes: WaseetPackageSize[],
) {
  const explicitId = toPositiveInt(order.waseetPackageSizeId);
  if (explicitId) {
    return packageSizes.find((item) => Number(item.id) === explicitId) || null;
  }

  return findWaseetPackageSizeByLabel(packageSizes, order.waseetPackageSize || "عادي");
}

export async function getOrdersForAdmin(filters: OrdersFilterInput) {
  const where = buildOrderWhere(filters);

  const [orders, filterData] = await Promise.all([
    prisma.order.findMany({
      where,
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      include: {
        grade: {
          include: {
            stage: true,
          },
        },
      },
      take: 200,
    }),
    getAdminReportsFiltersData(),
  ]);

  const waseetLookups = await getWaseetLookupsForOrders(
    orders.map((order) => ({
      governorate: order.governorate,
      waseetCity: order.waseetCity,
      waseetCityId: order.waseetCityId,
      waseetPackageSize: order.waseetPackageSize,
    })),
  );

  return {
    orders,
    ...filterData,
    ...waseetLookups,
  };
}

export async function getOrdersForReports(filters: OrdersFilterInput) {
  const where = buildOrderWhere(filters);

  const [orders, filterData, totalOrders, totalAmount] = await Promise.all([
    prisma.order.findMany({
      where,
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    }),
    getAdminReportsFiltersData(),
    prisma.order.count({ where }),
    prisma.order.aggregate({
      where,
      _sum: { priceSnapshotIqd: true },
    }),
  ]);

  const byStatusMap = new Map<string, { label: string; count: number }>();
  for (const item of orderStatusOptions) {
    byStatusMap.set(item.value, { label: item.label, count: 0 });
  }

  for (const order of orders) {
    const entry = byStatusMap.get(order.currentStatus);
    if (entry) entry.count += 1;
  }

  return {
    orders,
    stages: filterData.stages,
    grades: filterData.grades,
    summary: {
      totalOrders,
      totalAmount: totalAmount._sum.priceSnapshotIqd || 0,
      byStatus: Array.from(byStatusMap.values()),
    },
  };
}

export async function getInvoiceOrder(orderId: number) {
  return prisma.order.findUnique({
    where: { id: orderId },
    include: {
      statusLogs: {
        orderBy: { createdAt: "asc" },
      },
    },
  });
}
