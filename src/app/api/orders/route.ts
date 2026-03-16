import { NextResponse } from "next/server";
import { createOrder } from "@/lib/store";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const body = await request.json();

    const order = await createOrder({
      gradeId: Number(body.gradeId),
      customerName: String(body.customerName ?? ""),
      governorate: String(body.governorate ?? ""),
      addressNote: String(body.addressNote ?? ""),
      phone: String(body.phone ?? ""),
      classCount: Number(body.classCount ?? 1),
      customerNote: String(body.customerNote ?? ""),
    });

    return NextResponse.json({
      ok: true,
      data: order,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "فشل إنشاء الطلب.";

    return NextResponse.json(
      {
        ok: false,
        message,
      },
      { status: 400 },
    );
  }
}
