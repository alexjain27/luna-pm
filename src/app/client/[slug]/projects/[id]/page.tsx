import Link from "next/link";
import { notFound } from "next/navigation";

import { prisma } from "@/lib/prisma";
import { formatDate, formatLabel } from "@/lib/utils";
import { StatusBadge } from "@/components/status-badge";
import { ExpandableSection } from "@/components/expandable-section";
import { NewTaskForm } from "./new-task-form";
import { formatDay, formatHours } from "@/lib/billing";

export default async function ClientProjectPage({
  params,
}: {
  params: Promise<{ slug: string; id: string }>;
}) {
  const { slug, id } = await params;

  const workspace = await prisma.workspace.findUnique({
    where: { slug },
    select: { id: true, type: true, primaryUserId: true },
  });

  if (!workspace || workspace.type !== "CLIENT") notFound();

  const project = await prisma.project.findUnique({
    where: { id, workspaceId: workspace.id },
    include: {
      customFieldValues: { include: { customField: true } },
      tasks: {
        where: { parentTaskId: null },
        include: {
          status: true,
          owner: true,
          approval: true,
          lists: { include: { list: true } },
          _count: { select: { subtasks: true } },
        },
      },
      lists: {
        orderBy: { name: "asc" },
        include: {
          tasks: {
            include: {
              task: {
                include: {
                  status: true,
                  owner: true,
                  approval: true,
                  _count: { select: { subtasks: true } },
                },
              },
            },
          },
        },
      },
    },
  });

  if (!project) notFound();

  const defaultStatus = await prisma.taskStatus.findFirst({
    where: { isDefault: true },
    select: { id: true },
  });

  const directTasks = project.tasks.filter((t) => t.lists.length === 0);

  // Only billable, stopped time is visible to clients; no rates or amounts.
  const timeEntries = await prisma.timeEntry.findMany({
    where: { projectId: project.id, billable: true, timerStartedAt: null, minutes: { gt: 0 } },
    select: {
      id: true,
      date: true,
      minutes: true,
      notes: true,
      user: { select: { name: true } },
      task: { select: { name: true } },
    },
    orderBy: [{ date: "desc" }, { createdAt: "desc" }],
  });
  const totalMinutes = timeEntries.reduce((sum, e) => sum + e.minutes, 0);

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <section>
        <div className="flex items-center gap-1 text-xs text-muted-foreground mb-1">
          <Link href={`/client/${slug}`} className="hover:underline">Overview</Link>
          <span className="text-muted-foreground/50">/</span>
          <span>Project</span>
        </div>
        <h2 className="text-2xl font-semibold text-foreground">{project.name}</h2>
        <div className="mt-2 flex flex-wrap items-center gap-3">
          <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
            project.status === "ACTIVE" ? "bg-emerald-50 text-emerald-700" :
            project.status === "PENDING" ? "bg-amber-50 text-amber-700" :
            project.status === "INTAKE" ? "bg-blue-50 text-blue-700" :
            "bg-secondary text-muted-foreground"
          }`}>
            {formatLabel(project.status)}
          </span>
          {project.startDate && (
            <span className="text-sm text-muted-foreground">
              {formatDate(project.startDate)} — {formatDate(project.endDate)}
            </span>
          )}
        </div>
        {project.description && (
          <p className="mt-2 text-sm text-muted-foreground">{project.description}</p>
        )}
        {project.customFieldValues.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-3 text-sm">
            {project.customFieldValues.map((cfv) => (
              <span key={cfv.id} className="text-muted-foreground">
                <span className="font-medium text-foreground/80">{cfv.customField.name}:</span> {cfv.value}
              </span>
            ))}
          </div>
        )}
      </section>

      {/* Tasks */}
      <div className="flex flex-col gap-4">
        <ExpandableSection title="Direct Tasks" count={directTasks.length} defaultOpen>
          {directTasks.length > 0 && (
            <div className="overflow-hidden rounded-lg border border-border">
              <table className="w-full text-left text-sm">
                <thead className="bg-muted text-xs uppercase tracking-wide text-muted-foreground">
                  <tr>
                    <th className="px-3 py-2 font-medium">Task</th>
                    <th className="px-3 py-2 font-medium">Status</th>
                    <th className="px-3 py-2 font-medium">Due</th>
                    <th className="px-3 py-2 font-medium">Approval</th>
                  </tr>
                </thead>
                <tbody>
                  {directTasks.map((task) => (
                    <tr key={task.id} className="border-t border-border transition-colors hover:bg-muted">
                      <td className="px-3 py-2">
                        <Link href={`/client/${slug}/tasks/${task.id}`} className="font-medium text-foreground hover:underline">
                          {task.name}
                        </Link>
                      </td>
                      <td className="px-3 py-2"><StatusBadge name={task.status.name} color={task.status.color} /></td>
                      <td className="px-3 py-2 text-muted-foreground">{formatDate(task.dueDate)}</td>
                      <td className="px-3 py-2">
                        {task.approval ? (
                          <span className={`text-xs font-semibold ${
                            task.approval.status === "APPROVED" ? "text-emerald-600" :
                            task.approval.status === "REJECTED" ? "text-red-600" :
                            "text-amber-600"
                          }`}>
                            {formatLabel(task.approval.status)}
                          </span>
                        ) : "—"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          {defaultStatus && (
            <NewTaskForm
              workspaceId={workspace.id}
              projectId={project.id}
              listId={null}
              defaultStatusId={defaultStatus.id}
              requestorId={workspace.primaryUserId ?? null}
            />
          )}
        </ExpandableSection>

        {project.lists.map((list) => (
          <ExpandableSection key={list.id} title={list.name} count={list.tasks.length} defaultOpen>
            {list.tasks.length > 0 && (
              <div className="overflow-hidden rounded-lg border border-border">
                <table className="w-full text-left text-sm">
                  <thead className="bg-muted text-xs uppercase tracking-wide text-muted-foreground">
                    <tr>
                      <th className="px-3 py-2 font-medium">Task</th>
                      <th className="px-3 py-2 font-medium">Status</th>
                      <th className="px-3 py-2 font-medium">Due</th>
                      <th className="px-3 py-2 font-medium">Approval</th>
                    </tr>
                  </thead>
                  <tbody>
                    {list.tasks.map((lt) => (
                      <tr key={lt.id} className="border-t border-border transition-colors hover:bg-muted">
                        <td className="px-3 py-2">
                          <Link href={`/client/${slug}/tasks/${lt.task.id}`} className="font-medium text-foreground hover:underline">
                            {lt.task.name}
                          </Link>
                        </td>
                        <td className="px-3 py-2"><StatusBadge name={lt.task.status.name} color={lt.task.status.color} /></td>
                        <td className="px-3 py-2 text-muted-foreground">{formatDate(lt.task.dueDate)}</td>
                        <td className="px-3 py-2">
                          {lt.task.approval ? (
                            <span className={`text-xs font-semibold ${
                              lt.task.approval.status === "APPROVED" ? "text-emerald-600" :
                              lt.task.approval.status === "REJECTED" ? "text-red-600" :
                              "text-amber-600"
                            }`}>
                              {formatLabel(lt.task.approval.status)}
                            </span>
                          ) : "—"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            {defaultStatus && (
              <NewTaskForm
                workspaceId={workspace.id}
                projectId={project.id}
                listId={list.id}
                defaultStatusId={defaultStatus.id}
                requestorId={workspace.primaryUserId ?? null}
              />
            )}
          </ExpandableSection>
        ))}
      </div>

      {/* Time */}
      {timeEntries.length > 0 && (
        <ExpandableSection title={`Time logged · ${formatHours(totalMinutes)} h`} count={timeEntries.length}>
          <div className="overflow-hidden rounded-lg border border-border">
            <table className="w-full text-left text-sm">
              <thead className="bg-muted text-xs uppercase tracking-wide text-muted-foreground">
                <tr>
                  <th className="px-3 py-2 font-medium">Date</th>
                  <th className="px-3 py-2 font-medium">Task</th>
                  <th className="px-3 py-2 font-medium">Notes</th>
                  <th className="px-3 py-2 font-medium">By</th>
                  <th className="px-3 py-2 text-right font-medium">Hours</th>
                </tr>
              </thead>
              <tbody>
                {timeEntries.map((e) => (
                  <tr key={e.id} className="border-t border-border transition-colors hover:bg-muted">
                    <td className="whitespace-nowrap px-3 py-2 text-muted-foreground">{formatDay(e.date)}</td>
                    <td className="px-3 py-2 text-foreground">{e.task?.name ?? "General"}</td>
                    <td className="px-3 py-2 text-muted-foreground">{e.notes}</td>
                    <td className="px-3 py-2 text-muted-foreground">{e.user.name}</td>
                    <td className="px-3 py-2 text-right font-mono tabular-nums">{formatHours(e.minutes)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </ExpandableSection>
      )}
    </div>
  );
}
