import { prisma } from "@/lib/db";
import { OrderStatus } from "@/generated/prisma/client";

export type CheckoutStageOption = {
  id: number;
  name: string;
  slug: string;
  grades: {
    id: number;
    name: string;
    slug: string;
    priceIqd: number;
  }[];
};

export type CreateOrderInput = {
  gradeId: number;
  customerName: string;
  governorate: string;
  addressNote: string;
  phone: string;
  classCount: number;
  customerNote?: string;
};

const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  RECEIVED: "تم استلام الحجز",
  PENDING_CONFIRMATION: "بانتظار التأكيد",
  PREPARING: "جاري التجهيز",
  READY_FOR_PICKUP: "جاهز للاستلام",
  OUT_FOR_DELIVERY: "قيد التوصيل",
  COMPLETED: "مكتمل",
  CANCELED: "ملغي",
};

const ORDER_STATUS_FLOW: OrderStatus[] = [
  OrderStatus.RECEIVED,
  OrderStatus.PENDING_CONFIRMATION,
  OrderStatus.PREPARING,
  OrderStatus.READY_FOR_PICKUP,
  OrderStatus.OUT_FOR_DELIVERY,
  OrderStatus.COMPLETED,
];

function generateOrderNumber() {
  const now = new Date();
  const yy = String(now.getFullYear()).slice(-2);
  const mm = String(now.getMonth() + 1).padStart(2, "0");
  const dd = String(now.getDate()).padStart(2, "0");
  const hh = String(now.getHours()).padStart(2, "0");
  const mi = String(now.getMinutes()).padStart(2, "0");
  const ss = String(now.getSeconds()).padStart(2, "0");
  const random = Math.floor(1000 + Math.random() * 9000);

  return `BK-${yy}${mm}${dd}-${hh}${mi}${ss}-${random}`;
}

function generateTrackingToken() {
  return `trk-${crypto.randomUUID().replace(/-/g, "")}`;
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

export async function getCatalogForCheckout() {
  const stages = await prisma.educationStage.findMany({
    where: { isActive: true },
    include: {
      grades: {
        where: { isActive: true },
        orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
      },
    },
    orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
  });

  const stageOptions: CheckoutStageOption[] = stages.map((stage) => ({
    id: stage.id,
    name: stage.name,
    slug: stage.slug,
    grades: stage.grades.map((grade) => ({
      id: grade.id,
      name: grade.name,
      slug: grade.slug,
      priceIqd: grade.priceIqd,
    })),
  }));

  return {
    stages: stageOptions,
  };
}

export async function createOrder(input: CreateOrderInput) {
  const gradeId = Number(input.gradeId);
  const customerName = input.customerName.trim();
  const governorate = input.governorate.trim();
  const addressNote = input.addressNote.trim();
  const phone = input.phone.trim();
  const classCount = Math.max(1, Math.floor(Number(input.classCount) || 1));
  const customerNote = (input.customerNote || "").trim();

  if (!gradeId) {
    throw new Error("يرجى اختيار الصف المطلوب.");
  }

  if (!customerName) {
    throw new Error("يرجى إدخال اسم الزبون.");
  }

  if (!governorate) {
    throw new Error("يرجى إدخال المحافظة.");
  }

  if (!addressNote) {
    throw new Error("يرجى إدخال أقرب نقطة دالة أو العنوان.");
  }

  if (!phone || phone.length < 8) {
    throw new Error("يرجى إدخال رقم هاتف فعّال.");
  }

  if (!classCount) {
    throw new Error("يرجى إدخال عدد الصفوف بشكل صحيح.");
  }

  const gradeRecord = await prisma.educationGrade.findFirst({
    where: {
      id: gradeId,
      isActive: true,
      stage: {
        isActive: true,
      },
    },
    include: {
      stage: true,
    },
  });

  if (!gradeRecord) {
    throw new Error("الصف المحدد غير متوفر حاليًا.");
  }

  let createdOrder: {
    orderNumber: string;
    trackingToken: string;
    stageSnapshotName: string;
    gradeSnapshotName: string;
    priceSnapshotIqd: number;
  } | null = null;

  for (let attempt = 0; attempt < 5; attempt++) {
    try {
      createdOrder = await prisma.order.create({
        data: {
          orderNumber: generateOrderNumber(),
          trackingToken: generateTrackingToken(),
          customerName,
          governorate,
          addressNote,
          phone,
          classCount,
          customerNote: customerNote || null,
          stageSnapshotName: gradeRecord.stage.name,
          gradeSnapshotName: gradeRecord.name,
          priceSnapshotIqd: gradeRecord.priceIqd,
          currentStatus: OrderStatus.RECEIVED,
          gradeId: gradeRecord.id,
          statusLogs: {
            create: {
              status: OrderStatus.RECEIVED,
              note: "تم إنشاء الطلب من واجهة المتجر.",
            },
          },
        },
        select: {
          orderNumber: true,
          trackingToken: true,
          stageSnapshotName: true,
          gradeSnapshotName: true,
          priceSnapshotIqd: true,
        },
      });

      break;
    } catch {
      createdOrder = null;
    }
  }

  if (!createdOrder) {
    throw new Error("تعذر إنشاء الطلب. حاول مرة أخرى.");
  }

  return createdOrder;
}

export async function getTrackOrderView(token: string) {
  const trackingToken = token.trim();

  if (!trackingToken) {
    return null;
  }

  const order = await prisma.order.findUnique({
    where: { trackingToken },
    include: {
      statusLogs: {
        orderBy: { createdAt: "asc" },
      },
    },
  });

  if (!order) {
    return null;
  }

  const completedStatuses = new Set<OrderStatus>(
    order.statusLogs.map((log) => log.status),
  );
  completedStatuses.add(order.currentStatus);

  const timeline = ORDER_STATUS_FLOW.map((status) => ({
    key: status,
    label: ORDER_STATUS_LABELS[status],
    done: completedStatuses.has(status),
    active: order.currentStatus === status,
  }));

  if (order.currentStatus === OrderStatus.CANCELED) {
    timeline.push({
      key: OrderStatus.CANCELED,
      label: ORDER_STATUS_LABELS[OrderStatus.CANCELED],
      done: true,
      active: true,
    });
  }

  const lastLog = order.statusLogs[order.statusLogs.length - 1];

  return {
    orderNumber: order.orderNumber,
    trackingToken: order.trackingToken,
    customerName: order.customerName,
    governorate: order.governorate,
    addressNote: order.addressNote,
    phone: order.phone,
    stageName: order.stageSnapshotName,
    gradeName: order.gradeSnapshotName,
    priceIqd: order.priceSnapshotIqd,
    currentStatusLabel: ORDER_STATUS_LABELS[order.currentStatus],
    createdAt: order.createdAt,
    lastUpdatedAt: lastLog?.createdAt ?? order.updatedAt,
    timeline,
    logs: order.statusLogs.map((log) => ({
      id: log.id,
      statusLabel: ORDER_STATUS_LABELS[log.status],
      note: log.note,
      createdAt: log.createdAt,
    })),
  };
}
