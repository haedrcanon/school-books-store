import { notFound } from "next/navigation";
import PrintButton from "@/components/PrintButton";
import { formatDateTime, formatPriceIqd, getInvoiceOrder } from "@/lib/admin";

export const dynamic = "force-dynamic";

function PrintField({ label, value }: { label: string; value: string }) {
  return (
    <div className="invoice-field">
      <div className="invoice-field__label">{label}</div>
      <div className="invoice-field__value">{value || "—"}</div>
    </div>
  );
}

export default async function AdminOrderInvoicePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const order = await getInvoiceOrder(Number(id));

  if (!order) {
    notFound();
  }

  return (
    <section className="invoice-page" dir="rtl">
      <style>{`
        @page {
          size: A5 portrait;
          margin: 0;
        }

        * {
          box-sizing: border-box;
        }

        html,
        body {
          margin: 0;
          padding: 0;
          background: #ececec !important;
          color: #111827 !important;
          font-family: Tahoma, Arial, sans-serif;
          -webkit-print-color-adjust: exact;
          print-color-adjust: exact;
        }

        body::before,
        body::after {
          content: none !important;
          display: none !important;
          background: none !important;
        }

        .invoice-page {
          min-height: 100vh;
          padding: 20px;
          direction: rtl;
        }

        .invoice-toolbar {
          display: flex;
          justify-content: center;
          gap: 12px;
          margin-bottom: 14px;
        }

        .invoice-print-btn {
          border: none;
          border-radius: 14px;
          background: #111827;
          color: #ffffff;
          padding: 12px 18px;
          font-size: 14px;
          font-weight: 800;
          cursor: pointer;
          box-shadow: 0 10px 25px rgba(0, 0, 0, 0.16);
        }

        .invoice-help {
          text-align: center;
          margin-bottom: 10px;
          font-size: 12px;
          font-weight: 700;
          color: #52525b;
        }

        .invoice-sheet {
          width: 148mm;
          min-height: 210mm;
          margin: 0 auto;
          background: #ffffff;
          border: 1px solid #d4d4d8;
          box-shadow: 0 12px 30px rgba(0, 0, 0, 0.08);
          padding: 10mm;
          overflow: hidden;
        }

        .invoice-header {
          border-bottom: 2px solid #111827;
          padding-bottom: 5mm;
          margin-bottom: 6mm;
        }

        .invoice-title {
          margin: 0;
          font-size: 20px;
          font-weight: 900;
          line-height: 1.4;
          color: #111827;
        }

        .invoice-subtitle {
          margin-top: 4px;
          font-size: 12px;
          font-weight: 700;
          color: #52525b;
        }

        .invoice-fields {
          display: grid;
          gap: 7px;
        }

        .invoice-field {
          border: 1px solid #d4d4d8;
          padding: 7px 10px;
          break-inside: avoid;
          page-break-inside: avoid;
        }

        .invoice-field__label {
          font-size: 11px;
          font-weight: 800;
          color: #52525b;
          margin-bottom: 4px;
        }

        .invoice-field__value {
          white-space: pre-wrap;
          overflow-wrap: anywhere;
          font-size: 16px;
          line-height: 1.65;
          font-weight: 800;
          color: #111827;
          min-height: 18px;
        }

        .invoice-footer {
          margin-top: 7mm;
          border-top: 1px dashed #a1a1aa;
          padding-top: 3mm;
          font-size: 10px;
          color: #52525b;
          display: flex;
          justify-content: space-between;
          gap: 12px;
          flex-wrap: wrap;
        }

        @media print {
          html,
          body {
            background: #ffffff !important;
          }

          body::before,
          body::after {
            content: none !important;
            display: none !important;
          }

          .invoice-page {
            min-height: auto;
            padding: 0;
            background: #ffffff;
          }

          .invoice-toolbar,
          .invoice-help {
            display: none !important;
          }

          .invoice-sheet {
            width: 148mm;
            min-height: 210mm;
            margin: 0;
            border: none;
            box-shadow: none;
            page-break-after: avoid;
          }
        }
      `}</style>

      <div className="invoice-toolbar">
        <PrintButton
          label="🖨️ طباعة الآن"
          className="invoice-print-btn"
        />
      </div>

      <div className="invoice-help">
        انتظر حتى تظهر بيانات الورقة كاملة، ثم اضغط طباعة. وإذا ظهر رابط الصفحة أو التاريخ من المتصفح فألغِ خيار الرؤوس والتذييلات.
      </div>

      <article className="invoice-sheet">
        <header className="invoice-header">
          <h1 className="invoice-title">ورقة معلومات الطلب</h1>
          <div className="invoice-subtitle">مهيأة للطباعة على ورق A5</div>
        </header>

        <div className="invoice-fields">
          <PrintField label="اسم الزبون" value={order.customerName} />
          <PrintField label="المدينة" value={order.governorate} />
          <PrintField label="أقرب نقطة دالة / وصف الموقع" value={order.addressNote} />
          <PrintField label="رقم الهاتف" value={order.phone} />
          <PrintField
            label="المرحلة والصف"
            value={`${order.stageSnapshotName} - ${order.gradeSnapshotName}`}
          />
          <PrintField label="عدد الصفوف" value={String(order.classCount ?? 1)} />
          <PrintField label="السعر مع التوصيل" value={formatPriceIqd(order.priceSnapshotIqd)} />
          <PrintField label="الملاحظات" value={order.customerNote || "—"} />
        </div>

        <footer className="invoice-footer">
          <span>رقم الطلب: {order.orderNumber}</span>
          <span>تاريخ الطباعة: {formatDateTime(new Date())}</span>
        </footer>
      </article>
    </section>
  );
}