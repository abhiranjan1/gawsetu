"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/components/AuthProvider";

const tabs = [
  { href: "/admin/reports", label: "Reports" },
  { href: "/admin/listings", label: "Listings" },
  { href: "/admin/categories", label: "Categories" },
  { href: "/admin/demand", label: "Demand" },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { user, isAdmin, loading } = useAuth();
  const pathname = usePathname();

  if (loading) return null;
  if (!user) return <p className="p-[14px]">Sign in first.</p>;
  if (!isAdmin) {
    return (
      <p className="p-[14px] text-[var(--mu)]">
        This account doesn&apos;t have the admin claim. See README →
        &quot;Granting your first admin&quot;.
      </p>
    );
  }

  return (
    <div className="mx-auto max-w-[560px]">
      <nav className="flex border-b border-[var(--ln)]">
        {tabs.map((tab) => (
          <Link
            key={tab.href}
            href={tab.href}
            className={`flex-1 p-3 text-center text-sm no-underline ${
              pathname?.startsWith(tab.href) ? "font-semibold text-[var(--pr)]" : "text-[var(--ink)]"
            }`}
          >
            {tab.label}
          </Link>
        ))}
      </nav>
      <div className="p-[14px]">{children}</div>
    </div>
  );
}
