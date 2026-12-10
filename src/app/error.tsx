"use client";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="mx-auto max-w-[560px] p-[14px] text-center">
      <h2 className="mt-12 text-xl font-semibold">Something went wrong</h2>
      <p className="mt-2 text-[var(--mu)]">
        Please try again — if it keeps happening, check your connection.
      </p>
      {process.env.NODE_ENV !== "production" && (
        <pre className="mt-3 overflow-auto text-left text-xs text-red-600">
          {error.message}
        </pre>
      )}
      <button onClick={reset} className="mt-6 bg-[var(--pr)] font-semibold text-[var(--pi)]">
        Try again
      </button>
    </main>
  );
}
