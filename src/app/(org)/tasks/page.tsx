import Link from "next/link";

import { prisma } from "@/lib/prisma";
import { formatDate } from "@/lib/utils";
import { StatusBadge } from "@/components/status-badge";

export default async function TasksPage() {
  const tasks = await prisma.task.findMany({
    where: { parentTaskId: null },
    orderBy: { createdAt: "desc" },
    include: {
      workspace: true,
      project: true,
      status: true,
      owner: true,
      lists: {
        include: { list: true },
      },
      _count: {
        select: { subtasks: true },
      },
    },
  });

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-foreground">Tasks</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Monitor task status, owners, and approvals.
          </p>
        </div>
        <Link
          href="/tasks/new"
          className="rounded-md bg-primary px-3 py-2 text-xs font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
        >
          New task
        </Link>
      </div>
      {tasks.length === 0 ? (
        <p className="rounded-lg border border-dashed border-border bg-white p-6 text-sm text-muted-foreground">
          No tasks yet. Create a task to get started.
        </p>
      ) : (
        <div className="overflow-hidden rounded-lg border border-border bg-white shadow-sm">
          <table className="w-full text-left text-sm">
            <thead className="bg-muted text-xs uppercase tracking-wide text-muted-foreground">
              <tr>
                <th className="px-4 py-3 font-medium">Task</th>
                <th className="px-4 py-3 font-medium">Workspace</th>
                <th className="px-4 py-3 font-medium">Project</th>
                <th className="px-4 py-3 font-medium">Lists</th>
                <th className="px-4 py-3 font-medium">Owner</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Due</th>
              </tr>
            </thead>
            <tbody>
              {tasks.map((task) => (
                <tr key={task.id} className="border-t border-border transition-colors hover:bg-muted">
                  <td className="px-4 py-3 font-medium text-foreground">
                    <Link
                      href={`/tasks/${task.id}`}
                      className="text-foreground hover:underline"
                    >
                      {task.name}
                    </Link>
                    {task._count.subtasks > 0 && (
                      <span className="ml-1 text-xs text-muted-foreground/70">
                        ({task._count.subtasks})
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {task.workspace.name}
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {task.project?.name ?? "—"}
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {task.lists.length > 0
                      ? task.lists.map((lt) => lt.list.name).join(", ")
                      : "—"}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-muted-foreground">
                    {task.owner?.name ?? task.owner?.email ?? "—"}
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge
                      name={task.status.name}
                      color={task.status.color}
                    />
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-muted-foreground">
                    {formatDate(task.dueDate)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
