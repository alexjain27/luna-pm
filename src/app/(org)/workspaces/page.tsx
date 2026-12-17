import Link from "next/link";

import { prisma } from "@/lib/prisma";
import { formatLabel } from "@/lib/utils";

export default async function WorkspacesPage() {
  const workspaces = await prisma.workspace.findMany({
    orderBy: { name: "asc" },
    include: { _count: { select: { projects: true, tasks: true } } },
  });

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-foreground">Workspaces</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Manage client and company workspaces.
          </p>
        </div>
      </div>
      {workspaces.length === 0 ? (
        <p className="rounded-lg border border-dashed border-border bg-white p-6 text-sm text-muted-foreground">
          No workspaces yet. Create your first workspace to get started.
        </p>
      ) : (
        <div className="overflow-hidden rounded-lg border border-border bg-white shadow-sm">
          <table className="w-full text-left text-sm">
            <thead className="bg-muted text-xs uppercase tracking-wide text-muted-foreground">
              <tr>
                <th className="px-4 py-3 font-medium">Name</th>
                <th className="px-4 py-3 font-medium">Type</th>
                <th className="px-4 py-3 font-medium">Slug</th>
                <th className="px-4 py-3 font-medium">Projects</th>
                <th className="px-4 py-3 font-medium">Tasks</th>
              </tr>
            </thead>
            <tbody>
              {workspaces.map((workspace) => (
                <tr key={workspace.id} className="border-t border-border transition-colors hover:bg-muted">
                  <td className="px-4 py-3 font-medium text-foreground">
                    <Link
                      href={`/workspaces/${workspace.id}`}
                      className="text-foreground hover:underline"
                    >
                      {workspace.name}
                    </Link>
                  </td>
                  <td className="px-4 py-3">
                    <span className="rounded-full bg-secondary px-2 py-1 text-xs font-semibold text-foreground/80">
                      {formatLabel(workspace.type)}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {workspace.slug}
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {workspace._count.projects}
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {workspace._count.tasks}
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
