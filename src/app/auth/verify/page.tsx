export default function VerifyRequestPage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center p-6">
      <p className="mb-6 text-center text-sm font-semibold tracking-tight text-foreground">
        Luna PM
      </p>
      <div className="rounded-lg border border-border bg-white p-8 shadow-sm">
        <h1 className="text-2xl font-semibold text-foreground">Check your email</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          We sent you a magic link. It may take a minute to arrive.
        </p>
      </div>
    </main>
  );
}
