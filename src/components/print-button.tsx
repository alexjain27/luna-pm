"use client";

export function PrintButton() {
  return (
    <button
      onClick={() => window.print()}
      className="rounded-md border border-border bg-white px-3 py-2 text-xs font-semibold text-foreground/80 transition-colors hover:bg-secondary print:hidden"
    >
      Print / Save PDF
    </button>
  );
}
