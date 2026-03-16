"use client";

import { useEffect, useRef } from "react";

type PrintButtonProps = {
  label?: string;
  className?: string;
  autoPrint?: boolean;
};

export default function PrintButton({
  label = "طباعة",
  className = "",
  autoPrint = false,
}: PrintButtonProps) {
  const printedRef = useRef(false);

  useEffect(() => {
    if (!autoPrint || printedRef.current) return;

    printedRef.current = true;

    const timer = window.setTimeout(() => {
      window.print();
    }, 250);

    return () => window.clearTimeout(timer);
  }, [autoPrint]);

  return (
    <button
      type="button"
      onClick={() => window.print()}
      className={className}
      aria-label={label}
      title={label}
    >
      <span className="inline-flex items-center gap-2">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M6 9V2h12v7" />
          <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
          <path d="M6 14h12v8H6z" />
        </svg>
        <span>{label}</span>
      </span>
    </button>
  );
}