"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import { formatDay, formatMoney } from "@/lib/billing-format";
import { ExpenseForm, type ExpenseFormProject, type ExpenseInitial } from "./expense-form";

export type ExpenseRow = ExpenseInitial & {
  projectName: string;
  workspaceName: string;
  categoryName: string;
  userName: string;
  invoiceNumber: string | null;
  hasReceipt: boolean;
};

export function ExpenseList({
  expenses,
  projects,
  categories,
  currency,
}: {
  expenses: ExpenseRow[];
  projects: ExpenseFormProject[];
  categories: { id: string; name: string }[];
  currency: string;
}) {
  const router = useRouter();
  const [adding, setAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function remove(id: string) {
    if (!confirm("Delete this expense?")) return;
    setError(null);
    const res = await fetch(`/api/expenses/${id}`, { method: "DELETE" });
    if (!res.ok) setError((await res.json().catch(() => ({}))).error ?? "Failed to delete");
    else router.refresh();
  }

  const total = expenses.reduce((s, x) => s + x.amountCents, 0);

  return (
    <div className="flex flex-col gap-4">
      {adding ? (
        <ExpenseForm projects={projects} categories={categories} onDone={() => setAdding(false)} />
      ) : (
        <div>
          <button onClick={() => setAdding(true)} className="rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90">
            + Add expense
          </button>
        </div>
      )}
      {error && <p className="text-sm text-red-600">{error}</p>}
      <div className="overflow-hidden rounded-lg border border-border bg-white">
        <table className="w-full text-left text-sm">
          <thead className="bg-muted text-xs uppercase tracking-wide text-muted-foreground">
            <tr>
              <th className="px-4 py-2 font-medium">Date</th>
              <th className="px-4 py-2 font-medium">Project</th>
              <th className="px-4 py-2 font-medium">Category</th>
              <th className="px-4 py-2 font-medium">Notes</th>
              <th className="px-4 py-2 font-medium">Person</th>
              <th className="px-4 py-2 text-right font-medium">Amount</th>
              <th className="px-4 py-2" />
            </tr>
          </thead>
          <tbody>
            {expenses.length === 0 && (
              <tr>
                <td colSpan={7} className="px-4 py-6 text-muted-foreground">No expenses in this period.</td>
              </tr>
            )}
            {expenses.map((x) =>
              editingId === x.id ? (
                <tr key={x.id} className="border-t border-border transition-colors hover:bg-muted">
                  <td colSpan={7} className="p-3">
                    <ExpenseForm projects={projects} categories={categories} initial={x} onDone={() => setEditingId(null)} />
                  </td>
                </tr>
              ) : (
                <tr key={x.id} className="border-t border-border transition-colors hover:bg-muted">
                  <td className="whitespace-nowrap px-4 py-2 text-muted-foreground">{formatDay(x.date)}</td>
                  <td className="px-4 py-2">
                    <div className="font-medium text-foreground">{x.projectName}</div>
                    <div className="text-xs text-muted-foreground/70">{x.workspaceName}</div>
                  </td>
                  <td className="px-4 py-2 text-muted-foreground">{x.categoryName}</td>
                  <td className="px-4 py-2 text-muted-foreground">
                    {x.notes}
                    <div className="mt-0.5 flex gap-2">
                      {!x.billable && (
                        <span className="rounded-full bg-secondary px-2 py-0.5 text-[10px] font-semibold uppercase text-muted-foreground">Non-billable</span>
                      )}
                      {x.invoiceNumber && (
                        <span className="rounded-full bg-blue-50 px-2 py-0.5 text-[10px] font-semibold uppercase text-blue-700">Invoiced {x.invoiceNumber}</span>
                      )}
                      {x.hasReceipt && (
                        <a href={`/api/expenses/${x.id}/receipt`} target="_blank" rel="noreferrer" className="text-xs text-muted-foreground underline">
                          Receipt
                        </a>
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-2 text-muted-foreground">{x.userName}</td>
                  <td className="px-4 py-2 text-right font-mono tabular-nums">{formatMoney(x.amountCents, currency)}</td>
                  <td className="whitespace-nowrap px-4 py-2 text-right">
                    {!x.invoiceNumber && (
                      <>
                        <button onClick={() => setEditingId(x.id)} className="rounded-md border border-border bg-white px-2 py-1 text-xs font-semibold text-foreground/80 transition-colors hover:bg-secondary">
                          Edit
                        </button>
                        <button onClick={() => remove(x.id)} className="ml-1 rounded px-2 py-1 text-xs font-semibold text-red-600 hover:bg-red-50">
                          Delete
                        </button>
                      </>
                    )}
                  </td>
                </tr>
              )
            )}
          </tbody>
          <tfoot className="border-t border-border bg-muted">
            <tr>
              <td colSpan={5} className="px-4 py-2 text-xs font-semibold uppercase text-muted-foreground">Total</td>
              <td className="px-4 py-2 text-right font-mono font-semibold tabular-nums">{formatMoney(total, currency)}</td>
              <td />
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  );
}
