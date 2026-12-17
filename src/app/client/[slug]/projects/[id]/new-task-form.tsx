"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function NewTaskForm({
  workspaceId,
  projectId,
  listId,
  defaultStatusId,
  requestorId,
}: {
  workspaceId: string;
  projectId: string;
  listId: string | null;
  defaultStatusId: string;
  requestorId: string | null;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          workspaceId,
          projectId,
          listId,
          statusId: defaultStatusId,
          requestorId,
        }),
      });
      if (!res.ok) throw new Error("Failed to create task");
      setName("");
      setOpen(false);
      router.refresh();
    } catch {
      setError("Could not create task. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className="mt-3 flex items-center gap-1 text-xs text-muted-foreground/70 hover:text-foreground transition-colors"
      >
        <span className="text-sm leading-none">+</span> Add task
      </button>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="mt-3 flex items-center gap-2">
      <input
        autoFocus
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder="Task name"
        className="flex-1 rounded-md border border-input bg-white px-3 py-1.5 text-sm focus:border-ring focus:outline-none focus:ring-3 focus:ring-ring/20"
      />
      <button
        type="submit"
        disabled={submitting || !name.trim()}
        className="rounded-md bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground transition-colors hover:bg-primary/90 disabled:opacity-50"
      >
        {submitting ? "Adding…" : "Add"}
      </button>
      <button
        type="button"
        onClick={() => {
          setOpen(false);
          setName("");
        }}
        className="text-xs text-muted-foreground/70 hover:text-foreground"
      >
        Cancel
      </button>
      {error && <span className="text-xs text-red-500">{error}</span>}
    </form>
  );
}
