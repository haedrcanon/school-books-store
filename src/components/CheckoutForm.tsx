"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import type { CheckoutStageOption } from "@/lib/store";

type CheckoutFormProps = {
  stages: CheckoutStageOption[];
};

type ConfirmState =
  | {
      type: "stage" | "grade";
      id: number;
      name: string;
    }
  | null;

type Step = "stage" | "grade" | "details";

function formatPriceIqd(value: number) {
  return `${new Intl.NumberFormat("ar-IQ").format(value)} د.ع`;
}

export default function CheckoutForm({ stages }: CheckoutFormProps) {
  const router = useRouter();

  const [step, setStep] = useState<Step>("stage");
  const [confirmState, setConfirmState] = useState<ConfirmState>(null);

  const [stageId, setStageId] = useState<number | null>(null);
  const [gradeId, setGradeId] = useState<number | null>(null);

  const [customerName, setCustomerName] = useState("");
  const [governorate, setGovernorate] = useState("");
  const [addressNote, setAddressNote] = useState("");
  const [phone, setPhone] = useState("");
  const [classCount, setClassCount] = useState("1");
  const [customerNote, setCustomerNote] = useState("");

  const [errorMessage, setErrorMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const selectedStage = useMemo(
    () => stages.find((item) => item.id === stageId) ?? null,
    [stages, stageId],
  );

  const gradeOptions = useMemo(
    () => selectedStage?.grades ?? [],
    [selectedStage],
  );

  const selectedGrade = useMemo(
    () => gradeOptions.find((item) => item.id === gradeId) ?? null,
    [gradeOptions, gradeId],
  );

  const openStageConfirm = (id: number, name: string) => {
    setConfirmState({
      type: "stage",
      id,
      name,
    });
  };

  const openGradeConfirm = (id: number, name: string) => {
    setConfirmState({
      type: "grade",
      id,
      name,
    });
  };

  const handleConfirmSelection = () => {
    if (!confirmState) return;

    if (confirmState.type === "stage") {
      setStageId(confirmState.id);
      setGradeId(null);
      setStep("grade");
      setConfirmState(null);
      setErrorMessage("");
      return;
    }

    setGradeId(confirmState.id);
    setStep("details");
    setConfirmState(null);
    setErrorMessage("");
  };

  const backToStages = () => {
    setStep("stage");
    setStageId(null);
    setGradeId(null);
    setErrorMessage("");
  };

  const backToGrades = () => {
    setStep("grade");
    setGradeId(null);
    setErrorMessage("");
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage("");

    if (!stageId) {
      setErrorMessage("اختر المرحلة");
      return;
    }

    if (!gradeId) {
      setErrorMessage("اختر الصف");
      return;
    }

    if (!customerName.trim()) {
      setErrorMessage("اكتب الاسم");
      return;
    }

    if (!governorate.trim()) {
      setErrorMessage("اكتب المحافظة");
      return;
    }

    if (!addressNote.trim()) {
      setErrorMessage("اكتب العنوان أو أقرب نقطة");
      return;
    }

    if (!phone.trim()) {
      setErrorMessage("اكتب رقم الهاتف");
      return;
    }

    const normalizedClassCount = Number(classCount);
    if (!Number.isFinite(normalizedClassCount) || normalizedClassCount < 1) {
      setErrorMessage("اكتب عدد الصفوف بشكل صحيح");
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          gradeId,
          customerName,
          governorate,
          addressNote,
          phone,
          classCount: normalizedClassCount,
          customerNote,
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.ok) {
        setErrorMessage(result.message || "فشل تثبيت الطلب");
        setIsSubmitting(false);
        return;
      }

      router.push(
        `/order-success?order=${encodeURIComponent(result.data.orderNumber)}&token=${encodeURIComponent(result.data.trackingToken)}&stage=${encodeURIComponent(result.data.stageSnapshotName)}&grade=${encodeURIComponent(result.data.gradeSnapshotName)}&price=${encodeURIComponent(result.data.priceSnapshotIqd)}`,
      );
    } catch {
      setErrorMessage("حدث خطأ أثناء تثبيت الطلب");
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <div className="overflow-hidden rounded-[34px] border border-[#c8a96b]/20 bg-[linear-gradient(135deg,#0b1120_0%,#151c2c_50%,#20263b_100%)] shadow-[0_30px_100px_rgba(5,10,25,0.45)]">
        <div className="border-b border-[#c8a96b]/15 bg-[linear-gradient(90deg,rgba(200,169,107,0.18)_0%,rgba(200,169,107,0.04)_100%)] px-6 py-5 sm:px-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="text-xs font-extrabold tracking-[0.22em] text-[#d6bd8a]">
                SCHOOL ORDER FLOW
              </div>
              <h2 className="mt-2 text-2xl font-extrabold text-white sm:text-3xl">
                {step === "stage"
                  ? "اختر المرحلة"
                  : step === "grade"
                    ? "اختر الصف"
                    : "أكمل الطلب"}
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {selectedStage ? (
                <span className="rounded-full border border-[#c8a96b]/25 bg-white/10 px-4 py-2 text-sm font-extrabold text-white">
                  {selectedStage.name}
                </span>
              ) : null}

              {selectedGrade ? (
                <span className="rounded-full border border-[#c8a96b]/25 bg-white/10 px-4 py-2 text-sm font-extrabold text-white">
                  {selectedGrade.name}
                </span>
              ) : null}
            </div>
          </div>
        </div>

        <div className="px-5 py-6 sm:px-8 sm:py-8">
          {step === "stage" ? (
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {stages.map((stage) => (
                <button
                  key={stage.id}
                  type="button"
                  onClick={() => openStageConfirm(stage.id, stage.name)}
                  className="group rounded-[30px] border border-[#c8a96b]/20 bg-[linear-gradient(180deg,rgba(255,255,255,0.09)_0%,rgba(255,255,255,0.05)_100%)] p-6 text-right shadow-[0_16px_40px_rgba(0,0,0,0.22)] transition duration-300 hover:-translate-y-1 hover:border-[#c8a96b]/70 hover:bg-[linear-gradient(180deg,rgba(200,169,107,0.16)_0%,rgba(255,255,255,0.08)_100%)]"
                >
                  <div className="text-xs font-extrabold tracking-[0.18em] text-[#d6bd8a]">
                    STAGE
                  </div>
                  <div className="mt-4 text-2xl font-extrabold leading-10 text-white">
                    {stage.name}
                  </div>
                  <div className="mt-5 inline-flex rounded-full border border-[#c8a96b]/25 px-4 py-2 text-sm font-extrabold text-[#f0dfb1] transition group-hover:border-[#c8a96b]/60 group-hover:text-white">
                    اختيار
                  </div>
                </button>
              ))}
            </div>
          ) : null}

          {step === "grade" ? (
            <div className="space-y-5">
              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={backToStages}
                  className="rounded-[22px] border border-white/20 bg-white/10 px-5 py-3 text-sm font-extrabold text-white transition hover:border-[#c8a96b]/50 hover:text-[#f0dfb1]"
                >
                  رجوع
                </button>
              </div>

              <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                {gradeOptions.map((grade) => (
                  <button
                    key={grade.id}
                    type="button"
                    onClick={() => openGradeConfirm(grade.id, grade.name)}
                    className="group rounded-[30px] border border-[#c8a96b]/20 bg-[linear-gradient(180deg,rgba(255,255,255,0.09)_0%,rgba(255,255,255,0.05)_100%)] p-6 text-right shadow-[0_16px_40px_rgba(0,0,0,0.22)] transition duration-300 hover:-translate-y-1 hover:border-[#c8a96b]/70 hover:bg-[linear-gradient(180deg,rgba(200,169,107,0.16)_0%,rgba(255,255,255,0.08)_100%)]"
                  >
                    <div className="text-xs font-extrabold tracking-[0.18em] text-[#d6bd8a]">
                      GRADE
                    </div>
                    <div className="mt-4 text-2xl font-extrabold leading-10 text-white">
                      {grade.name}
                    </div>
                    <div className="mt-4 rounded-2xl border border-[#c8a96b]/20 bg-white/5 px-4 py-3 text-sm font-extrabold text-[#f0dfb1]">
                      {formatPriceIqd(grade.priceIqd)}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          ) : null}

          {step === "details" ? (
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={backToGrades}
                  className="rounded-[22px] border border-white/20 bg-white/10 px-5 py-3 text-sm font-extrabold text-white transition hover:border-[#c8a96b]/50 hover:text-[#f0dfb1]"
                >
                  رجوع
                </button>
              </div>

              <div className="grid gap-4 xl:grid-cols-[0.95fr_1.05fr]">
                <div className="rounded-[30px] border border-[#c8a96b]/18 bg-white/[0.06] p-5 shadow-[0_12px_30px_rgba(0,0,0,0.16)]">
                  <div className="mb-4 text-sm font-extrabold text-[#d6bd8a]">
                    الصف المختار
                  </div>

                  {selectedGrade ? (
                    <div className="rounded-[24px] border border-[#c8a96b]/20 bg-[linear-gradient(180deg,rgba(200,169,107,0.18)_0%,rgba(255,255,255,0.06)_100%)] p-5">
                      <div className="text-sm font-bold text-white/75">
                        {selectedStage?.name}
                      </div>
                      <div className="mt-2 text-2xl font-extrabold text-white">
                        {selectedGrade.name}
                      </div>
                      <div className="mt-4 inline-flex rounded-full bg-[#c8a96b] px-4 py-2 text-sm font-extrabold text-[#0f1625]">
                        {formatPriceIqd(selectedGrade.priceIqd)}
                      </div>
                    </div>
                  ) : null}
                </div>

                <div className="rounded-[30px] border border-[#c8a96b]/18 bg-white/[0.06] p-5 shadow-[0_12px_30px_rgba(0,0,0,0.16)]">
                  <div className="grid gap-4">
                    <input
                      value={customerName}
                      onChange={(event) => setCustomerName(event.target.value)}
                      placeholder="الاسم الكامل"
                      className="rounded-[20px] border border-white/10 bg-white/[0.08] px-5 py-4 text-base font-bold text-white placeholder:text-white/45 outline-none transition focus:border-[#c8a96b]/60"
                    />

                    <input
                      value={phone}
                      onChange={(event) => setPhone(event.target.value)}
                      placeholder="رقم هاتف يعمل"
                      className="rounded-[20px] border border-white/10 bg-white/[0.08] px-5 py-4 text-base font-bold text-white placeholder:text-white/45 outline-none transition focus:border-[#c8a96b]/60"
                    />

                    <input
                      value={governorate}
                      onChange={(event) => setGovernorate(event.target.value)}
                      placeholder="المحافظة"
                      className="rounded-[20px] border border-white/10 bg-white/[0.08] px-5 py-4 text-base font-bold text-white placeholder:text-white/45 outline-none transition focus:border-[#c8a96b]/60"
                    />

                    <input
                      value={addressNote}
                      onChange={(event) => setAddressNote(event.target.value)}
                      placeholder="العنوان أو أقرب نقطة دالة"
                      className="rounded-[20px] border border-white/10 bg-white/[0.08] px-5 py-4 text-base font-bold text-white placeholder:text-white/45 outline-none transition focus:border-[#c8a96b]/60"
                    />

                    <input
                      type="number"
                      min="1"
                      inputMode="numeric"
                      value={classCount}
                      onChange={(event) => setClassCount(event.target.value)}
                      placeholder="عدد الصفوف"
                      className="rounded-[20px] border border-white/10 bg-white/[0.08] px-5 py-4 text-base font-bold text-white placeholder:text-white/45 outline-none transition focus:border-[#c8a96b]/60"
                    />

                    <textarea
                      dir="rtl"
                      value={customerNote}
                      onChange={(event) => setCustomerNote(event.target.value)}
                      placeholder="الملاحظات"
                      className="min-h-28 rounded-[20px] border border-white/10 bg-white/[0.08] px-5 py-4 text-base font-bold text-white placeholder:text-white/45 outline-none transition focus:border-[#c8a96b]/60"
                    />

                    {errorMessage ? (
                      <div className="rounded-[22px] border border-red-400/20 bg-red-500/10 px-5 py-4 text-sm font-extrabold text-red-200">
                        {errorMessage}
                      </div>
                    ) : null}

                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="rounded-[24px] bg-[linear-gradient(180deg,#ead2a1_0%,#c8a96b_100%)] px-6 py-4 text-base font-extrabold text-[#0f1625] shadow-[0_16px_36px_rgba(200,169,107,0.24)] transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {isSubmitting ? "جاري التثبيت..." : "تثبيت الطلب"}
                    </button>
                  </div>
                </div>
              </div>
            </form>
          ) : null}
        </div>
      </div>

      {confirmState ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#020617]/75 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-[34px] border border-[#c8a96b]/25 bg-[linear-gradient(180deg,#11192a_0%,#0d1422_100%)] p-7 shadow-[0_30px_90px_rgba(0,0,0,0.45)]">
            <div className="text-xs font-extrabold tracking-[0.22em] text-[#d6bd8a]">
              {confirmState.type === "stage" ? "CONFIRM STAGE" : "CONFIRM GRADE"}
            </div>

            <div className="mt-4 text-3xl font-extrabold leading-[1.8] text-white">
              {confirmState.name}
            </div>

            <div className="mt-7 grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={handleConfirmSelection}
                className="rounded-[22px] bg-[linear-gradient(180deg,#ead2a1_0%,#c8a96b_100%)] px-5 py-4 text-sm font-extrabold text-[#0f1625] shadow-[0_16px_36px_rgba(200,169,107,0.24)]"
              >
                نعم، تأكيد
              </button>

              <button
                type="button"
                onClick={() => setConfirmState(null)}
                className="rounded-[22px] border border-white/15 bg-white/10 px-5 py-4 text-sm font-extrabold text-white"
              >
                رجوع
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
