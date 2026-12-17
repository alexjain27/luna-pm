import { redirect } from "next/navigation";

import { prisma } from "@/lib/prisma";

async function createTask(formData: FormData) {
  "use server";

  const name = String(formData.get("name") ?? "").trim();
  const workspaceId = String(formData.get("workspaceId") ?? "").trim();
  const projectId = String(formData.get("projectId") ?? "").trim();
  const listId = String(formData.get("listId") ?? "").trim();
  const statusId = String(formData.get("statusId") ?? "").trim();
  const priority = String(formData.get("priority") ?? "NORMAL").trim();
  const ownerId = String(formData.get("ownerId") ?? "").trim();
  const dueDate = String(formData.get("dueDate") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();

  if (!name || !workspaceId || !statusId) {
    throw new Error("Missing required fields.");
  }

  const task = await prisma.task.create({
    data: {
      name,
      workspaceId,
      projectId: projectId || null,
      statusId,
      priority: priority as "URGENT" | "HIGH" | "NORMAL" | "LOW",
      ownerId: ownerId || null,
      dueDate: dueDate ? new Date(dueDate) : null,
      description: description || null,
    },
  });

  if (listId) {
    await prisma.listTask.create({
      data: {
        listId,
        taskId: task.id,
      },
    });
  }

  redirect("/tasks");
}

export default async function NewTaskPage(props: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const searchParams = await props.searchParams;

  const preWorkspaceId =
    typeof searchParams.workspaceId === "string"
      ? searchParams.workspaceId
      : undefined;
  const preProjectId =
    typeof searchParams.projectId === "string"
      ? searchParams.projectId
      : undefined;
  const preListId =
    typeof searchParams.listId === "string"
      ? searchParams.listId
      : undefined;

  const [workspaces, statuses, users, projects, lists] = await Promise.all([
    prisma.workspace.findMany({ orderBy: { name: "asc" } }),
    prisma.taskStatus.findMany({ orderBy: { order: "asc" } }),
    prisma.user.findMany({ orderBy: { createdAt: "desc" } }),
    preWorkspaceId
      ? prisma.project.findMany({
          where: { workspaceId: preWorkspaceId },
          orderBy: { name: "asc" },
        })
      : prisma.project.findMany({ orderBy: { name: "asc" } }),
    preProjectId
      ? prisma.list.findMany({
          where: { projectId: preProjectId },
          orderBy: { name: "asc" },
        })
      : prisma.list.findMany({
          orderBy: { name: "asc" },
          include: { project: true },
        }),
  ]);

  if (workspaces.length === 0 || statuses.length === 0) {
    return (
      <div className="flex flex-col gap-6">
        <h1 className="text-2xl font-semibold text-foreground">New task</h1>
        <p className="rounded-lg border border-dashed border-border bg-white p-6 text-sm text-muted-foreground">
          Add a workspace and at least one status before creating tasks.
        </p>
      </div>
    );
  }

  return (
    <div className="flex max-w-2xl flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold text-foreground">New task</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Create a task and assign it to a workspace.
        </p>
      </div>
      <form
        action={createTask}
        className="flex flex-col gap-4 rounded-lg border border-border bg-white p-6 shadow-sm"
      >
        <label className="flex flex-col gap-2 text-sm font-medium text-foreground/80">
          Task name
          <input
            name="name"
            required
            className="rounded-md border border-input bg-white px-3 py-2 font-normal text-foreground focus:border-ring focus:outline-none focus:ring-3 focus:ring-ring/20"
          />
        </label>

        <label className="flex flex-col gap-2 text-sm font-medium text-foreground/80">
          Workspace
          {preWorkspaceId ? (
            <>
              <input type="hidden" name="workspaceId" value={preWorkspaceId} />
              <select
                disabled
                className="rounded-md border border-border bg-secondary px-3 py-2 font-normal text-muted-foreground"
              >
                {workspaces
                  .filter((w) => w.id === preWorkspaceId)
                  .map((w) => (
                    <option key={w.id} value={w.id}>
                      {w.name}
                    </option>
                  ))}
              </select>
            </>
          ) : (
            <select
              name="workspaceId"
              required
              className="rounded-md border border-input bg-white px-3 py-2 font-normal text-foreground focus:border-ring focus:outline-none focus:ring-3 focus:ring-ring/20"
            >
              <option value="">Select a workspace</option>
              {workspaces.map((w) => (
                <option key={w.id} value={w.id}>
                  {w.name}
                </option>
              ))}
            </select>
          )}
        </label>

        <label className="flex flex-col gap-2 text-sm font-medium text-foreground/80">
          Project (optional)
          {preProjectId ? (
            <>
              <input type="hidden" name="projectId" value={preProjectId} />
              <select
                disabled
                className="rounded-md border border-border bg-secondary px-3 py-2 font-normal text-muted-foreground"
              >
                {projects
                  .filter((p) => p.id === preProjectId)
                  .map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
              </select>
            </>
          ) : (
            <select
              name="projectId"
              className="rounded-md border border-input bg-white px-3 py-2 font-normal text-foreground focus:border-ring focus:outline-none focus:ring-3 focus:ring-ring/20"
            >
              <option value="">None</option>
              {projects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          )}
        </label>

        <label className="flex flex-col gap-2 text-sm font-medium text-foreground/80">
          List (optional)
          {preListId ? (
            <>
              <input type="hidden" name="listId" value={preListId} />
              <select
                disabled
                className="rounded-md border border-border bg-secondary px-3 py-2 font-normal text-muted-foreground"
              >
                {(lists as { id: string; name: string }[])
                  .filter((l) => l.id === preListId)
                  .map((l) => (
                    <option key={l.id} value={l.id}>
                      {l.name}
                    </option>
                  ))}
              </select>
            </>
          ) : (
            <select
              name="listId"
              className="rounded-md border border-input bg-white px-3 py-2 font-normal text-foreground focus:border-ring focus:outline-none focus:ring-3 focus:ring-ring/20"
            >
              <option value="">None</option>
              {(lists as { id: string; name: string; project?: { name: string } }[]).map((l) => (
                <option key={l.id} value={l.id}>
                  {l.name}
                  {l.project ? ` — ${l.project.name}` : ""}
                </option>
              ))}
            </select>
          )}
        </label>

        <label className="flex flex-col gap-2 text-sm font-medium text-foreground/80">
          Status
          <select
            name="statusId"
            required
            className="rounded-md border border-input bg-white px-3 py-2 font-normal text-foreground focus:border-ring focus:outline-none focus:ring-3 focus:ring-ring/20"
          >
            {statuses.map((status) => (
              <option key={status.id} value={status.id}>
                {status.name}
              </option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-2 text-sm font-medium text-foreground/80">
          Priority
          <select
            name="priority"
            defaultValue="NORMAL"
            className="rounded-md border border-input bg-white px-3 py-2 font-normal text-foreground focus:border-ring focus:outline-none focus:ring-3 focus:ring-ring/20"
          >
            <option value="URGENT">Urgent</option>
            <option value="HIGH">High</option>
            <option value="NORMAL">Normal</option>
            <option value="LOW">Low</option>
          </select>
        </label>

        <label className="flex flex-col gap-2 text-sm font-medium text-foreground/80">
          Owner (optional)
          <select
            name="ownerId"
            className="rounded-md border border-input bg-white px-3 py-2 font-normal text-foreground focus:border-ring focus:outline-none focus:ring-3 focus:ring-ring/20"
          >
            <option value="">Unassigned</option>
            {users.map((user) => (
              <option key={user.id} value={user.id}>
                {user.name ?? user.email ?? user.id}
              </option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-2 text-sm font-medium text-foreground/80">
          Due date
          <input
            name="dueDate"
            type="date"
            className="rounded-md border border-input bg-white px-3 py-2 font-normal text-foreground focus:border-ring focus:outline-none focus:ring-3 focus:ring-ring/20"
          />
        </label>

        <label className="flex flex-col gap-2 text-sm font-medium text-foreground/80">
          Description (optional)
          <textarea
            name="description"
            rows={4}
            className="rounded-md border border-input bg-white px-3 py-2 font-normal text-foreground focus:border-ring focus:outline-none focus:ring-3 focus:ring-ring/20"
          />
        </label>

        <button
          type="submit"
          className="w-fit rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
        >
          Create task
        </button>
      </form>
    </div>
  );
}
