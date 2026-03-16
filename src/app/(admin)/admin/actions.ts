'use server';

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { OrderStatus, WaseetPrepStatus } from "@/generated/prisma/client";
import { requireAdminSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import {
  buildWaseetCreateOrderPayload,
  buildWaseetDraftFromOrder,
  isWaseetConfigured,
  waseetCreateOrder,
  waseetGetCities,
  waseetGetPackageSizes,
  waseetGetRegions,
  waseetLogin,
} from "@/lib/waseet";

function textValue(formData: FormData, key: string) {
  return String(formData.get(key) ?? "").trim();
}

function intValue(formData: FormData, key: string, fallback = 0) {
  const raw = Number(formData.get(key));
  return Number.isFinite(raw) ? raw : fallback;
}

function boolValue(formData: FormData, key: string) {
  return formData.get(key) === "on";
}

function nullableText(value: string) {
  return value ? value : null;
}

function makeSlug(prefix: string) {
  return `${prefix}-${Date.now()}-${Math.floor(1000 + Math.random() * 9000)}`;
}

function go(path: string, ok?: string, error?: string): never {
  const qs = new URLSearchParams();
  if (ok) qs.set("ok", ok);
  if (error) qs.set("error", error);
  redirect(`${path}${qs.toString() ? `?${qs.toString()}` : ""}`);
}

function revalidateAdminPaths(orderId?: number) {
  revalidatePath("/admin");
  revalidatePath("/admin/stages");
  revalidatePath("/admin/grades");
  revalidatePath("/admin/orders");
  revalidatePath("/admin/reports");
  revalidatePath("/checkout");
  revalidatePath("/");

  if (orderId) {
    revalidatePath(`/admin/orders/${orderId}/invoice`);
  }
}

export async function createStageAction(formData: FormData) {
  await requireAdminSession();

  const name = textValue(formData, "name");
  const sortOrder = intValue(formData, "sortOrder");

  if (!name) go("/admin/stages", undefined, "اسم المرحلة مطلوب");

  try {
    await prisma.educationStage.create({
      data: {
        name,
        slug: makeSlug("stage"),
        sortOrder,
        isActive: true,
      },
    });

    revalidateAdminPaths();
    go("/admin/stages", "تمت إضافة المرحلة");
  } catch {
    go("/admin/stages", undefined, "تعذر إضافة المرحلة");
  }
}

export async function updateStageAction(formData: FormData) {
  await requireAdminSession();

  const id = intValue(formData, "id");
  const name = textValue(formData, "name");
  const sortOrder = intValue(formData, "sortOrder");
  const isActive = boolValue(formData, "isActive");

  if (!id || !name) go("/admin/stages", undefined, "بيانات المرحلة غير مكتملة");

  try {
    await prisma.educationStage.update({
      where: { id },
      data: { name, sortOrder, isActive },
    });

    revalidateAdminPaths();
    go("/admin/stages", "تم حفظ المرحلة");
  } catch {
    go("/admin/stages", undefined, "تعذر حفظ المرحلة");
  }
}

export async function deleteStageAction(formData: FormData) {
  await requireAdminSession();

  const id = intValue(formData, "id");
  if (!id) go("/admin/stages", undefined, "معرّف المرحلة غير صالح");

  try {
    await prisma.educationStage.delete({ where: { id } });
    revalidateAdminPaths();
    go("/admin/stages", "تم حذف المرحلة");
  } catch {
    go("/admin/stages", undefined, "تعذر حذف المرحلة لوجود صفوف مرتبطة");
  }
}

export async function createGradeAction(formData: FormData) {
  await requireAdminSession();

  const stageId = intValue(formData, "stageId");
  const name = textValue(formData, "name");
  const priceIqd = intValue(formData, "priceIqd");
  const sortOrder = intValue(formData, "sortOrder");

  if (!stageId || !name) go("/admin/grades", undefined, "بيانات الصف غير مكتملة");

  try {
    await prisma.educationGrade.create({
      data: {
        stageId,
        name,
        slug: makeSlug("grade"),
        priceIqd,
        sortOrder,
        isActive: true,
      },
    });

    revalidateAdminPaths();
    go("/admin/grades", "تمت إضافة الصف");
  } catch {
    go("/admin/grades", undefined, "تعذر إضافة الصف");
  }
}

export async function updateGradeAction(formData: FormData) {
  await requireAdminSession();

  const id = intValue(formData, "id");
  const stageId = intValue(formData, "stageId");
  const name = textValue(formData, "name");
  const priceIqd = intValue(formData, "priceIqd");
  const sortOrder = intValue(formData, "sortOrder");
  const isActive = boolValue(formData, "isActive");

  if (!id || !stageId || !name) go("/admin/grades", undefined, "بيانات الصف غير مكتملة");

  try {
    await prisma.educationGrade.update({
      where: { id },
      data: { stageId, name, priceIqd, sortOrder, isActive },
    });

    revalidateAdminPaths();
    go("/admin/grades", "تم حفظ الصف");
  } catch {
    go("/admin/grades", undefined, "تعذر حفظ الصف");
  }
}

export async function deleteGradeAction(formData: FormData) {
  await requireAdminSession();

  const id = intValue(formData, "id");
  if (!id) go("/admin/grades", undefined, "معرّف الصف غير صالح");

  try {
    await prisma.educationGrade.delete({ where: { id } });
    revalidateAdminPaths();
    go("/admin/grades", "تم حذف الصف");
  } catch {
    go("/admin/grades", undefined, "تعذر حذف الصف لوجود طلبات مرتبطة");
  }
}

export async function updateOrderAction(formData: FormData) {
  await requireAdminSession();

  const orderId = intValue(formData, "orderId");
  const customerName = textValue(formData, "customerName");
  const phone = textValue(formData, "phone");
  const governorate = textValue(formData, "governorate");
  const addressNote = textValue(formData, "addressNote");
  const rawStatus = textValue(formData, "status") as OrderStatus;
  const gradeId = intValue(formData, "gradeId");

  if (!orderId || !customerName || !phone || !governorate || !addressNote || !gradeId) {
    go("/admin/orders", undefined, "بيانات الطلب غير مكتملة");
  }

  if (!Object.values(OrderStatus).includes(rawStatus)) {
    go("/admin/orders", undefined, "حالة الطلب غير صالحة");
  }

  try {
    const grade = await prisma.educationGrade.findUnique({
      where: { id: gradeId },
      include: { stage: true },
    });

    if (!grade) {
      go("/admin/orders", undefined, "الصف غير موجود");
    }

    await prisma.order.update({
      where: { id: orderId },
      data: {
        customerName,
        phone,
        governorate,
        addressNote,
        currentStatus: rawStatus,
        gradeId: grade.id,
        stageSnapshotName: grade.stage.name,
        gradeSnapshotName: grade.name,
        priceSnapshotIqd: grade.priceIqd,
        statusLogs: {
          create: {
            status: rawStatus,
            note: "تم تعديل الطلب من لوحة الإدارة.",
          },
        },
      },
    });

    revalidateAdminPaths(orderId);
    go("/admin/orders", "تم تعديل الطلب");
  } catch {
    go("/admin/orders", undefined, "تعذر تعديل الطلب");
  }
}

export async function deleteOrderAction(formData: FormData) {
  await requireAdminSession();

  const orderId = intValue(formData, "orderId");
  if (!orderId) go("/admin/orders", undefined, "معرّف الطلب غير صالح");

  try {
    await prisma.order.delete({ where: { id: orderId } });
    revalidateAdminPaths();
    go("/admin/orders", "تم حذف الطلب");
  } catch {
    go("/admin/orders", undefined, "تعذر حذف الطلب");
  }
}

type WaseetDraftFormValues = {
  orderId: number;
  customerName: string;
  primaryPhone: string;
  secondaryPhone: string;
  cityId: number;
  regionId: number;
  nearestPoint: string;
  productLabel: string;
  itemsCount: number;
  amountIqd: number;
  packageSizeId: number;
  merchantNotes: string;
  replacement: boolean;
};

function readWaseetDraftForm(formData: FormData): WaseetDraftFormValues {
  return {
    orderId: intValue(formData, "orderId"),
    customerName: textValue(formData, "waseetCustomerName"),
    primaryPhone: textValue(formData, "waseetPrimaryPhone"),
    secondaryPhone: textValue(formData, "waseetSecondaryPhone"),
    cityId: intValue(formData, "waseetCityId"),
    regionId: intValue(formData, "waseetRegionId"),
    nearestPoint: textValue(formData, "waseetNearestPoint"),
    productLabel: textValue(formData, "waseetProductLabel"),
    itemsCount: Math.max(1, intValue(formData, "waseetItemsCount", 1)),
    amountIqd: Math.max(0, intValue(formData, "waseetAmountIqd")),
    packageSizeId: intValue(formData, "waseetPackageSizeId"),
    merchantNotes: textValue(formData, "waseetMerchantNotes"),
    replacement: boolValue(formData, "waseetReplacement"),
  };
}

async function resolveWaseetLookupSelection(values: Pick<WaseetDraftFormValues, "cityId" | "regionId" | "packageSizeId">) {
  if (!isWaseetConfigured()) {
    throw new Error("إعدادات الوسيط غير مكتملة داخل ملف .env.");
  }

  const token = await waseetLogin();
  const [cities, packageSizes] = await Promise.all([
    waseetGetCities(token),
    waseetGetPackageSizes(token),
  ]);

  const city = cities.find((item) => Number(item.id) === values.cityId);
  if (!city) {
    throw new Error("اختر مدينة صحيحة من قائمة الوسيط.");
  }

  const [regions] = await Promise.all([waseetGetRegions(values.cityId, token)]);
  const region = regions.find((item) => Number(item.id) === values.regionId);
  if (!region) {
    throw new Error("اختر منطقة صحيحة من قائمة الوسيط.");
  }

  const packageSize = packageSizes.find((item) => Number(item.id) === values.packageSizeId);
  if (!packageSize) {
    throw new Error("اختر حجم طلب صحيح من قائمة الوسيط.");
  }

  return {
    token,
    city,
    region,
    packageSize,
  };
}

function computeDraftStatus(values: WaseetDraftFormValues) {
  if (
    values.customerName &&
    values.primaryPhone &&
    values.cityId &&
    values.regionId &&
    values.nearestPoint &&
    values.productLabel &&
    values.packageSizeId &&
    values.itemsCount > 0 &&
    values.amountIqd > 0
  ) {
    return WaseetPrepStatus.ORDER_INFO_READY;
  }

  if (values.customerName || values.primaryPhone || values.cityId || values.nearestPoint) {
    return WaseetPrepStatus.CUSTOMER_INFO_READY;
  }

  return WaseetPrepStatus.READY_TO_FILL;
}

export async function saveOrderWaseetDraftAction(formData: FormData) {
  await requireAdminSession();

  const values = readWaseetDraftForm(formData);
  if (!values.orderId) go("/admin/orders", undefined, "معرّف الطلب غير صالح");

  const order = await prisma.order.findUnique({ where: { id: values.orderId } });
  if (!order) go("/admin/orders", undefined, "الطلب غير موجود");

  let cityName: string | null = null;
  let regionName: string | null = null;
  let packageSizeLabel: string | null = null;

  try {
    if (values.cityId || values.regionId || values.packageSizeId) {
      if (!values.cityId || !values.regionId || !values.packageSizeId) {
        go("/admin/orders", undefined, "اختر المدينة والمنطقة وحجم الطلب معًا قبل الحفظ.");
      }

      const selection = await resolveWaseetLookupSelection(values);
      cityName = selection.city.city_name;
      regionName = selection.region.region_name;
      packageSizeLabel = selection.packageSize.size;
    }

    await prisma.order.update({
      where: { id: values.orderId },
      data: {
        waseetStatus: computeDraftStatus(values),
        waseetCustomerName: nullableText(values.customerName) || order.customerName,
        waseetPrimaryPhone: nullableText(values.primaryPhone) || order.phone,
        waseetSecondaryPhone: nullableText(values.secondaryPhone),
        waseetCityId: values.cityId || null,
        waseetCity: cityName,
        waseetRegionId: values.regionId || null,
        waseetRegion: regionName,
        waseetNearestPoint: nullableText(values.nearestPoint) || order.addressNote,
        waseetProductLabel:
          nullableText(values.productLabel) || `${order.stageSnapshotName} - ${order.gradeSnapshotName}`,
        waseetItemsCount: values.itemsCount,
        waseetAmountIqd: values.amountIqd || order.priceSnapshotIqd,
        waseetPackageSizeId: values.packageSizeId || null,
        waseetPackageSize: packageSizeLabel,
        waseetMerchantNotes: nullableText(values.merchantNotes),
        waseetReplacement: values.replacement,
        waseetPreparedAt: order.waseetPreparedAt || new Date(),
        waseetLastError: null,
      },
    });

    revalidateAdminPaths(values.orderId);
    go("/admin/orders", "تم حفظ إعدادات الوسيط لهذا الطلب");
  } catch (error) {
    go(
      "/admin/orders",
      undefined,
      error instanceof Error ? error.message : "تعذر حفظ إعدادات الوسيط لهذا الطلب",
    );
  }
}

export async function sendOrderToWaseetAction(formData: FormData) {
  await requireAdminSession();

  const values = readWaseetDraftForm(formData);
  if (!values.orderId) go("/admin/orders", undefined, "معرّف الطلب غير صالح");

  const order = await prisma.order.findUnique({ where: { id: values.orderId } });
  if (!order) go("/admin/orders", undefined, "الطلب غير موجود");

  try {
    const selection = await resolveWaseetLookupSelection(values);

    const { draft, issues } = buildWaseetDraftFromOrder(
      {
        id: order.id,
        orderNumber: order.orderNumber,
        customerName: values.customerName || order.customerName,
        phone: values.primaryPhone || order.phone,
        governorate: selection.city.city_name,
        addressNote: values.nearestPoint || order.addressNote,
        stageSnapshotName: order.stageSnapshotName,
        gradeSnapshotName: order.gradeSnapshotName,
        priceSnapshotIqd: values.amountIqd || order.priceSnapshotIqd,
      },
      {
        secondaryPhone: values.secondaryPhone,
        regionName: selection.region.region_name,
        packageSizeLabel: selection.packageSize.size,
        itemType: values.productLabel || `${order.stageSnapshotName} - ${order.gradeSnapshotName}`,
        itemsNumber: values.itemsCount,
        merchantNotes: values.merchantNotes || `طلب رقم ${order.orderNumber}`,
        replacement: values.replacement ? 1 : 0,
      },
    );

    if (issues.length > 0) {
      throw new Error(issues[0].message);
    }

    const payload = buildWaseetCreateOrderPayload(draft, {
      cityId: values.cityId,
      regionId: values.regionId,
      packageSizeId: values.packageSizeId,
    });

    const response = await waseetCreateOrder(payload, selection.token);
    const created = Array.isArray(response.data) ? response.data[0] : null;

    if (!created) {
      throw new Error("الوسيط لم يرجع بيانات الشحنة بعد الإرسال.");
    }

    const qrId = Number(created.qr_id);
    const orderIdFromWaseet = Number(created.id);
    const qrLink = typeof created.qr_link === "string" ? created.qr_link : "";
    const shipmentNumber = String(created.qr_id ?? created.id ?? "").trim();

    await prisma.order.update({
      where: { id: values.orderId },
      data: {
        waseetStatus: WaseetPrepStatus.SENT_TO_WASEET,
        waseetCustomerName: draft.clientName,
        waseetPrimaryPhone: draft.clientMobile,
        waseetSecondaryPhone: nullableText(draft.clientMobile2),
        waseetCityId: values.cityId,
        waseetCity: selection.city.city_name,
        waseetRegionId: values.regionId,
        waseetRegion: selection.region.region_name,
        waseetNearestPoint: draft.location,
        waseetProductLabel: draft.typeName,
        waseetItemsCount: draft.itemsNumber,
        waseetAmountIqd: draft.price,
        waseetPackageSizeId: values.packageSizeId,
        waseetPackageSize: selection.packageSize.size,
        waseetMerchantNotes: nullableText(draft.merchantNotes),
        waseetReplacement: Boolean(draft.replacement),
        waseetPreparedAt: order.waseetPreparedAt || new Date(),
        waseetSentAt: new Date(),
        waseetShipmentNumber: shipmentNumber || null,
        waseetOrderId: Number.isFinite(orderIdFromWaseet) ? orderIdFromWaseet : null,
        waseetQrId: Number.isFinite(qrId) ? qrId : null,
        waseetQrLink: qrLink || null,
        waseetStatusText:
          typeof created.status === "string" && created.status.trim() ? created.status.trim() : response.msg,
        waseetLastError: null,
      },
    });

    revalidateAdminPaths(values.orderId);
    go("/admin/orders", "تم إرسال الطلب إلى الوسيط بنجاح");
  } catch (error) {
    const message = error instanceof Error ? error.message : "تعذر إرسال الطلب إلى الوسيط";

    await prisma.order.update({
      where: { id: values.orderId },
      data: {
        waseetCustomerName: nullableText(values.customerName) || order.customerName,
        waseetPrimaryPhone: nullableText(values.primaryPhone) || order.phone,
        waseetSecondaryPhone: nullableText(values.secondaryPhone),
        waseetCityId: values.cityId || null,
        waseetRegionId: values.regionId || null,
        waseetNearestPoint: nullableText(values.nearestPoint) || order.addressNote,
        waseetProductLabel:
          nullableText(values.productLabel) || `${order.stageSnapshotName} - ${order.gradeSnapshotName}`,
        waseetItemsCount: values.itemsCount,
        waseetAmountIqd: values.amountIqd || order.priceSnapshotIqd,
        waseetPackageSizeId: values.packageSizeId || null,
        waseetMerchantNotes: nullableText(values.merchantNotes),
        waseetReplacement: values.replacement,
        waseetPreparedAt: order.waseetPreparedAt || new Date(),
        waseetLastError: message,
      },
    });

    revalidateAdminPaths(values.orderId);
    go("/admin/orders", undefined, message);
  }
}
