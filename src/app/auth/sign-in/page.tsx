import { redirect } from "next/navigation";

import { authOptions } from "@/auth";

export default async function SignInPage() {
  if (!authOptions.providers?.length) {
    redirect("/");
  }

  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center p-6">
      <p className="mb-6 text-center text-sm font-semibold tracking-tight text-foreground">
        Luna PM
      </p>
      <div className="rounded-lg border border-border bg-white p-8 shadow-sm">
        <h1 className="text-2xl font-semibold text-foreground">Sign in</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Enter your email to receive a magic link.
        </p>
        <form
          className="mt-6 flex flex-col gap-3"
          action="/api/auth/signin/email"
          method="post"
        >
          <label className="flex flex-col gap-2 text-sm font-medium text-foreground">
            Email
            <input
              className="rounded-md border border-input bg-white px-3 py-2 font-normal text-foreground placeholder:text-muted-foreground focus:border-ring focus:outline-none focus:ring-3 focus:ring-ring/20"
              type="email"
              name="email"
              placeholder="you@example.com"
              required
            />
          </label>
          <button
            className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
            type="submit"
          >
            Send magic link
          </button>
        </form>
      </div>
    </main>
  );
}
