import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { buildOrderWhere, getOrderStatusLabel } from "@/lib/admin";

export const runtime = "nodejs";

function escapeXml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);

  const filters = {
    q: searchParams.get("q") || "",
    status: searchParams.get("status") || "",
    stageId: searchParams.get("stageId") || "",
    gradeId: searchParams.get("gradeId") || "",
    dateFrom: searchParams.get("dateFrom") || "",
    dateTo: searchParams.get("dateTo") || "",
  };

  const orders = await prisma.order.findMany({
    where: buildOrderWhere(filters),
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
  });

  const rows = [
    [
      "رقم الطلب",
      "اسم الزبون",
      "الهاتف",
      "المحافظة",
      "العنوان",
      "المرحلة",
      "الصف",
      "السعر",
      "الحالة",
      "تاريخ الطلب",
    ],
    ...orders.map((order) => [
      order.orderNumber,
      order.customerName,
      order.phone,
      order.governorate,
      order.addressNote,
      order.stageSnapshotName,
      order.gradeSnapshotName,
      String(order.priceSnapshotIqd),
      getOrderStatusLabel(order.currentStatus),
      order.createdAt.toISOString(),
    ]),
  ];

  const rowXml = rows
    .map(
      (row) =>
        `<Row>${row
          .map((cell) => `<Cell><Data ss:Type="String">${escapeXml(cell)}</Data></Cell>`)
          .join("")}</Row>`,
    )
    .join("");

  const xml = `<?xml version="1.0"?>
<?mso-application progid="Excel.Sheet"?>
<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet"
 xmlns:o="urn:schemas-microsoft-com:office:office"
 xmlns:x="urn:schemas-microsoft-com:office:excel"
 xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">
  <Worksheet ss:Name="Orders">
    <Table>
      ${rowXml}
    </Table>
  </Worksheet>
</Workbook>`;

  return new NextResponse(xml, {
    headers: {
      "Content-Type": "application/vnd.ms-excel; charset=utf-8",
      "Content-Disposition": `attachment; filename="orders-report.xls"`,
      "Cache-Control": "no-store",
    },
  });
}
