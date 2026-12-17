import Link from "next/link";

import { prisma } from "@/lib/prisma";

export default async function ListsPage() {
  const lists = await prisma.list.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      project: {
        include: { workspace: true },
      },
      _count: {
        select: { tasks: true },
      },
    },
  });

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-foreground">Lists</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Organize tasks inside each project.
          </p>
        </div>
      </div>
      {lists.length === 0 ? (
        <p className="rounded-lg border border-dashed border-border bg-white p-6 text-sm text-muted-foreground">
          No lists yet. Add lists inside a project to organize tasks.
        </p>
      ) : (
        <div className="overflow-hidden rounded-lg border border-border bg-white shadow-sm">
          <table className="w-full text-left text-sm">
            <thead className="bg-muted text-xs uppercase tracking-wide text-muted-foreground">
              <tr>
                <th className="px-4 py-3 font-medium">List</th>
                <th className="px-4 py-3 font-medium">Project</th>
                <th className="px-4 py-3 font-medium">Workspace</th>
                <th className="px-4 py-3 font-medium">Tasks</th>
              </tr>
            </thead>
            <tbody>
              {lists.map((list) => (
                <tr key={list.id} className="border-t border-border transition-colors hover:bg-muted">
                  <td className="px-4 py-3 font-medium text-foreground">
                    {list.name}
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">
                    <Link
                      href={`/projects/${list.project.id}`}
                      className="text-muted-foreground hover:underline"
                    >
                      {list.project.name}
                    </Link>
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {list.project.workspace.name}
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {list._count.tasks}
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
