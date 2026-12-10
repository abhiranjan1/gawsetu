import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto max-w-[560px] p-[14px] text-center">
      <h2 className="mt-12 text-xl font-semibold">Page not found</h2>
      <p className="mt-2 text-[var(--mu)]">
        That page doesn&apos;t exist, or the link is out of date.
      </p>
      <Link href="/home" className="mt-6 inline-block">
        <button className="bg-[var(--pr)] font-semibold text-[var(--pi)]">
          Go home
        </button>
      </Link>
    </main>
  );
}
