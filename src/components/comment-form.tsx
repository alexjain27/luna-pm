"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function CommentForm({
  taskId,
  authorId,
  parentCommentId,
  onSuccess,
  placeholder = "Add a comment…",
}: {
  taskId: string;
  authorId: string;
  parentCommentId?: string;
  onSuccess?: () => void;
  placeholder?: string;
}) {
  const router = useRouter();
  const [body, setBody] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!body.trim()) return;
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch(`/api/tasks/${taskId}/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ body: body.trim(), authorId, parentCommentId }),
      });
      if (!res.ok) throw new Error("Failed");
      setBody("");
      onSuccess?.();
      router.refresh();
    } catch {
      setError("Could not post comment. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-2">
      <textarea
        value={body}
        onChange={(e) => setBody(e.target.value)}
        placeholder={placeholder}
        rows={3}
        className="rounded-md border border-input bg-white px-3 py-2 text-sm focus:border-ring focus:outline-none focus:ring-3 focus:ring-ring/20 resize-none"
      />
      {error && <p className="text-xs text-red-500">{error}</p>}
      <div className="flex items-center gap-2">
        <button
          type="submit"
          disabled={submitting || !body.trim()}
          className="rounded-md bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground transition-colors hover:bg-primary/90 disabled:opacity-50"
        >
          {submitting ? "Posting…" : "Post comment"}
        </button>
      </div>
    </form>
  );
}
