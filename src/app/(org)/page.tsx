import Link from "next/link";

import { prisma } from "@/lib/prisma";
import { formatDate, formatLabel } from "@/lib/utils";

type CardItem = {
  id: string;
  href: string;
  title: string;
  meta: string;
};

type DashboardCard = {
  label: string;
  value: number;
  href: string;
  items: CardItem[];
  empty: string;
};

export default async function DashboardPage() {
  const activeProject = { status: "ACTIVE" } as const;
  const openTask = { parentTaskId: null };
  const pendingApproval = { status: "PENDING" } as const;

  const [
    workspacesCount,
    activeProjectsCount,
    openTasksCount,
    pendingApprovalsCount,
    workspaces,
    projects,
    tasks,
    approvals,
  ] = await Promise.all([
    prisma.workspace.count(),
    prisma.project.count({ where: activeProject }),
    prisma.task.count({ where: openTask }),
    prisma.taskApproval.count({ where: pendingApproval }),
    prisma.workspace.findMany({
      orderBy: { updatedAt: "desc" },
      take: 3,
      select: {
        id: true,
        name: true,
        type: true,
        _count: { select: { projects: true } },
      },
    }),
    prisma.project.findMany({
      where: activeProject,
      orderBy: { updatedAt: "desc" },
      take: 3,
      select: {
        id: true,
        name: true,
        workspace: { select: { name: true } },
      },
    }),
    prisma.task.findMany({
      where: openTask,
      orderBy: [{ dueDate: { sort: "asc", nulls: "last" } }, { updatedAt: "desc" }],
      take: 3,
      select: {
        id: true,
        name: true,
        dueDate: true,
        project: { select: { name: true } },
        workspace: { select: { name: true } },
      },
    }),
    prisma.taskApproval.findMany({
      where: pendingApproval,
      orderBy: { createdAt: "asc" },
      take: 3,
      select: {
        id: true,
        createdAt: true,
        task: { select: { id: true, name: true } },
      },
    }),
  ]);

  const cards: DashboardCard[] = [
    {
      label: "Workspaces",
      value: workspacesCount,
      href: "/workspaces",
      empty: "No workspaces yet.",
      items: workspaces.map((w) => ({
        id: w.id,
        href: `/workspaces/${w.id}`,
        title: w.name,
        meta: `${formatLabel(w.type)} · ${w._count.projects} ${
          w._count.projects === 1 ? "project" : "projects"
        }`,
      })),
    },
    {
      label: "Active projects",
      value: activeProjectsCount,
      href: "/projects",
      empty: "No active projects.",
      items: projects.map((p) => ({
        id: p.id,
        href: `/projects/${p.id}`,
        title: p.name,
        meta: p.workspace.name,
      })),
    },
    {
      label: "Open tasks",
      value: openTasksCount,
      href: "/tasks",
      empty: "No open tasks.",
      items: tasks.map((t) => ({
        id: t.id,
        href: `/tasks/${t.id}`,
        title: t.name,
        meta: t.dueDate
          ? `Due ${formatDate(t.dueDate)}`
          : (t.project?.name ?? t.workspace.name),
      })),
    },
    {
      label: "Pending approvals",
      value: pendingApprovalsCount,
      href: "/tasks",
      empty: "Nothing waiting on approval.",
      items: approvals.map((a) => ({
        id: a.id,
        href: `/tasks/${a.task.id}`,
        title: a.task.name,
        meta: `Requested ${formatDate(a.createdAt)}`,
      })),
    },
  ];

  return (
    <div className="flex flex-col gap-6">
      {/* Page header */}
      <div>
        <h1 className="text-2xl font-semibold text-foreground">Dashboard</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Overview of your workspace activity.
        </p>
      </div>

      {/* Stats */}
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((card) => (
          <div
            key={card.label}
            className="flex flex-col rounded-lg border border-border bg-white shadow-sm"
          >
            <Link
              href={card.href}
              className="group block rounded-t-lg p-5 transition-colors hover:bg-muted"
            >
              <div className="flex items-center justify-between">
                <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                  {card.label}
                </p>
                <span className="text-xs font-medium text-muted-foreground transition-colors group-hover:text-foreground">
                  View all →
                </span>
              </div>
              <p className="mt-2 text-3xl font-semibold text-foreground">
                {card.value}
              </p>
            </Link>

            <ul className="flex-1 border-t border-border py-1">
              {card.items.length === 0 ? (
                <li className="px-5 py-3 text-sm text-muted-foreground">
                  {card.empty}
                </li>
              ) : (
                card.items.map((item) => (
                  <li key={item.id}>
                    <Link
                      href={item.href}
                      className="block px-5 py-2 transition-colors hover:bg-muted"
                    >
                      <p className="truncate text-sm font-medium text-foreground">
                        {item.title}
                      </p>
                      <p className="truncate text-xs text-muted-foreground">
                        {item.meta}
                      </p>
                    </Link>
                  </li>
                ))
              )}
            </ul>
          </div>
        ))}
      </section>
    </div>
  );
}
