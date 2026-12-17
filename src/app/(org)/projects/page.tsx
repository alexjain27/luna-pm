import Link from "next/link";

import { prisma } from "@/lib/prisma";
import { formatDate, formatLabel } from "@/lib/utils";

export default async function ProjectsPage() {
  const projects = await prisma.project.findMany({
    orderBy: { createdAt: "desc" },
    include: { workspace: true },
  });

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-foreground">Projects</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Track timelines and overall status.
          </p>
        </div>
      </div>
      {projects.length === 0 ? (
        <p className="rounded-lg border border-dashed border-border bg-white p-6 text-sm text-muted-foreground">
          No projects yet. Create a project after adding a workspace.
        </p>
      ) : (
        <div className="overflow-hidden rounded-lg border border-border bg-white shadow-sm">
          <table className="w-full text-left text-sm">
            <thead className="bg-muted text-xs uppercase tracking-wide text-muted-foreground">
              <tr>
                <th className="px-4 py-3 font-medium">Project</th>
                <th className="px-4 py-3 font-medium">Workspace</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Start</th>
                <th className="px-4 py-3 font-medium">End</th>
              </tr>
            </thead>
            <tbody>
              {projects.map((project) => (
                <tr key={project.id} className="border-t border-border transition-colors hover:bg-muted">
                  <td className="px-4 py-3 font-medium text-foreground">
                    <Link
                      href={`/projects/${project.id}`}
                      className="text-foreground hover:underline"
                    >
                      {project.name}
                    </Link>
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">
                    <Link
                      href={`/workspaces/${project.workspace.id}`}
                      className="text-muted-foreground hover:underline"
                    >
                      {project.workspace.name}
                    </Link>
                  </td>
                  <td className="px-4 py-3">
                    <span className="rounded-full bg-emerald-50 px-2 py-1 text-xs font-semibold text-emerald-700">
                      {formatLabel(project.status)}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {formatDate(project.startDate)}
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {formatDate(project.endDate)}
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
