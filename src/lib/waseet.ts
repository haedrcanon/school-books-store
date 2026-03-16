export type WaseetCity = {
  id: number | string;
  city_name: string;
};

export type WaseetRegion = {
  id: number | string;
  region_name: string;
};

export type WaseetPackageSize = {
  id: number | string;
  size: string;
};

export type WaseetSourceOrder = {
  id: number;
  orderNumber: string;
  customerName: string;
  phone: string;
  governorate: string;
  addressNote: string;
  stageSnapshotName: string;
  gradeSnapshotName: string;
  priceSnapshotIqd: number;
};

export type BuildDraftOptions = {
  secondaryPhone?: string;
  regionName?: string;
  packageSizeLabel?: string;
  itemType?: string;
  itemsNumber?: number;
  merchantNotes?: string;
  replacement?: number;
};

export type WaseetDraftIssue = {
  field: string;
  message: string;
};

export type WaseetDraft = {
  clientName: string;
  clientMobile: string;
  clientMobile2: string;
  cityName: string;
  regionName: string;
  location: string;
  typeName: string;
  packageSizeLabel: string;
  itemsNumber: number;
  price: number;
  merchantNotes: string;
  replacement: number;
};

export type WaseetCreateOrderPayload = {
  client_name: string;
  client_mobile: string;
  client_mobile2: string;
  city_id: number;
  region_id: number;
  location: string;
  type_name: string;
  items_number: number;
  price: number;
  package_size_id: number;
  merchant_notes: string;
  replacement: number;
};

export type WaseetCreateOrderResponseItem = {
  id?: number | string | null;
  qr_id?: number | string | null;
  qr_link?: string | null;
  status?: string | null;
};

export type WaseetCreateOrderResponse = {
  msg: string;
  data: WaseetCreateOrderResponseItem[];
};

function normalize(value: string) {
  return value.trim().toLowerCase();
}

function throwFrozenError(): never {
  throw new Error("تكامل الوسيط مجمّد حاليًا داخل هذه النسخة.");
}

export function isWaseetConfigured(): boolean {
  return false;
}

export function findWaseetCityByName(cities: WaseetCity[], value?: string | null): WaseetCity | null {
  const target = normalize(value || "");
  if (!target) return null;
  return cities.find((city) => normalize(city.city_name) === target) || null;
}

export function findWaseetPackageSizeByLabel(
  packageSizes: WaseetPackageSize[],
  value?: string | null,
): WaseetPackageSize | null {
  const target = normalize(value || "");
  if (!target) return null;
  return packageSizes.find((item) => normalize(item.size) === target) || null;
}

export function buildWaseetDraftFromOrder(
  order: WaseetSourceOrder,
  options: BuildDraftOptions = {},
): { draft: WaseetDraft; issues: WaseetDraftIssue[] } {
  const draft: WaseetDraft = {
    clientName: order.customerName.trim(),
    clientMobile: order.phone.trim(),
    clientMobile2: (options.secondaryPhone || "").trim(),
    cityName: order.governorate.trim(),
    regionName: (options.regionName || "").trim(),
    location: order.addressNote.trim(),
    typeName: (options.itemType || `${order.stageSnapshotName} - ${order.gradeSnapshotName}`).trim(),
    packageSizeLabel: (options.packageSizeLabel || "").trim(),
    itemsNumber: Math.max(1, Number(options.itemsNumber || 1)),
    price: Math.max(0, Number(order.priceSnapshotIqd || 0)),
    merchantNotes: (options.merchantNotes || `طلب رقم ${order.orderNumber}`).trim(),
    replacement: Number(options.replacement || 0),
  };

  const issues: WaseetDraftIssue[] = [];

  if (!draft.clientName) {
    issues.push({ field: "clientName", message: "اسم الزبون مطلوب." });
  }
  if (!draft.clientMobile) {
    issues.push({ field: "clientMobile", message: "الهاتف الأساسي مطلوب." });
  }
  if (!draft.regionName) {
    issues.push({ field: "regionName", message: "المنطقة مطلوبة." });
  }
  if (!draft.location) {
    issues.push({ field: "location", message: "وصف الموقع مطلوب." });
  }
  if (!draft.typeName) {
    issues.push({ field: "typeName", message: "وصف البضاعة مطلوب." });
  }
  if (!draft.packageSizeLabel) {
    issues.push({ field: "packageSizeLabel", message: "حجم الطلب مطلوب." });
  }
  if (!draft.price) {
    issues.push({ field: "price", message: "السعر مطلوب." });
  }

  return { draft, issues };
}

export function buildWaseetCreateOrderPayload(
  draft: WaseetDraft,
  ids: { cityId: number; regionId: number; packageSizeId: number },
): WaseetCreateOrderPayload {
  return {
    client_name: draft.clientName,
    client_mobile: draft.clientMobile,
    client_mobile2: draft.clientMobile2,
    city_id: ids.cityId,
    region_id: ids.regionId,
    location: draft.location,
    type_name: draft.typeName,
    items_number: draft.itemsNumber,
    price: draft.price,
    package_size_id: ids.packageSizeId,
    merchant_notes: draft.merchantNotes,
    replacement: draft.replacement,
  };
}

export async function waseetLogin(_token?: string): Promise<string> {
  return throwFrozenError();
}

export async function waseetGetCities(_token?: string): Promise<WaseetCity[]> {
  return throwFrozenError();
}

export async function waseetGetPackageSizes(_token?: string): Promise<WaseetPackageSize[]> {
  return throwFrozenError();
}

export async function waseetGetRegions(_cityId?: number, _token?: string): Promise<WaseetRegion[]> {
  return throwFrozenError();
}

export async function waseetCreateOrder(
  _payload?: WaseetCreateOrderPayload,
  _token?: string,
): Promise<WaseetCreateOrderResponse> {
  return throwFrozenError();
}