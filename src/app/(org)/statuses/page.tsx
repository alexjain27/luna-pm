import { prisma } from "@/lib/prisma";
import { formatLabel } from "@/lib/utils";

export default async function StatusesPage() {
  const statuses = await prisma.taskStatus.findMany({
    orderBy: { order: "asc" },
    include: {
      _count: {
        select: { tasks: true },
      },
    },
  });

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-foreground">Statuses</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Configure task statuses for every project.
          </p>
        </div>
      </div>
      {statuses.length === 0 ? (
        <p className="rounded-lg border border-dashed border-border bg-white p-6 text-sm text-muted-foreground">
          No statuses yet. Add your first task status to get started.
        </p>
      ) : (
        <div className="overflow-hidden rounded-lg border border-border bg-white shadow-sm">
          <table className="w-full text-left text-sm">
            <thead className="bg-muted text-xs uppercase tracking-wide text-muted-foreground">
              <tr>
                <th className="px-4 py-3 font-medium">Color</th>
                <th className="px-4 py-3 font-medium">Name</th>
                <th className="px-4 py-3 font-medium">Order</th>
                <th className="px-4 py-3 font-medium">State</th>
                <th className="px-4 py-3 font-medium">Tasks</th>
              </tr>
            </thead>
            <tbody>
              {statuses.map((status) => (
                <tr key={status.id} className="border-t border-border transition-colors hover:bg-muted">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <span
                        className="h-3 w-3 rounded-full"
                        style={{ backgroundColor: status.color }}
                      />
                      <span className="text-xs text-muted-foreground">
                        {status.color}
                      </span>
                    </div>
                  </td>
                  <td className="px-4 py-3 font-medium text-foreground">
                    {status.name}
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">{status.order}</td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {formatLabel(status.state)}
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {status._count.tasks}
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
