"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function EditDescription({
  taskId,
  initialValue,
  actorId,
}: {
  taskId: string;
  initialValue: string | null;
  actorId?: string;
}) {
  const router = useRouter();
  const [editing, setEditing] = useState(false);
  const [value, setValue] = useState(initialValue ?? "");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSave() {
    setSaving(true);
    setError(null);
    try {
      const res = await fetch(`/api/tasks/${taskId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ description: value, actorId }),
      });
      if (!res.ok) throw new Error("Failed");
      setEditing(false);
      router.refresh();
    } catch {
      setError("Could not save. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  if (editing) {
    return (
      <div className="flex flex-col gap-2">
        <textarea
          autoFocus
          value={value}
          onChange={(e) => setValue(e.target.value)}
          rows={5}
          className="rounded-md border border-input bg-white px-3 py-2 text-sm focus:border-ring focus:outline-none focus:ring-3 focus:ring-ring/20 resize-none"
        />
        {error && <p className="text-xs text-red-500">{error}</p>}
        <div className="flex items-center gap-2">
          <button
            onClick={handleSave}
            disabled={saving}
            className="rounded-md bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground transition-colors hover:bg-primary/90 disabled:opacity-50"
          >
            {saving ? "Saving…" : "Save"}
          </button>
          <button
            onClick={() => {
              setValue(initialValue ?? "");
              setEditing(false);
            }}
            className="text-xs text-muted-foreground/70 hover:text-foreground"
          >
            Cancel
          </button>
        </div>
      </div>
    );
  }

  return (
    <div>
      {initialValue ? (
        <p className="text-sm text-muted-foreground whitespace-pre-wrap">{initialValue}</p>
      ) : (
        <p className="text-sm text-muted-foreground/70 italic">No description.</p>
      )}
      <button
        onClick={() => setEditing(true)}
        className="mt-2 text-xs text-muted-foreground/70 hover:text-foreground transition-colors"
      >
        Edit
      </button>
    </div>
  );
}
