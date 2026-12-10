import Link from "next/link";

export const metadata = { title: "Privacy Policy — GaonSetu" };

// DRAFT — placeholder copy only, same caveat as src/app/legal/terms/page.tsx:
// needs a lawyer's review against India's DPDP Act 2023 before public
// launch. The data inventory below is kept in sync with what the app
// actually stores (see firestore.rules / the planning doc's data model),
// not a generic template, so review can focus on wording rather than
// re-deriving what data exists.
export default function PrivacyPage() {
  return (
    <main className="mx-auto max-w-[640px] p-[14px]">
      <p className="mb-4 rounded-lg bg-[var(--ch)] p-3 text-sm">
        Draft — not yet reviewed by a lawyer. Do not treat this as final before public launch.
      </p>
      <h1 className="text-xl font-semibold">Privacy Policy</h1>
      <p className="mt-3 text-sm text-[var(--mu)]">Last updated: December 2026</p>

      <ol className="mt-4 flex flex-col gap-4">
        <li>
          <h2 className="font-semibold">1. What we collect</h2>
          <p className="mt-1">
            Your mobile number (for OTP login), your chosen village or GPS location, and — if you
            list a business — its name, category, description, photos and contact number(s). If
            you search, the search term and category are logged (without your name) to understand
            which services people look for and can&apos;t find.
          </p>
        </li>
        <li>
          <h2 className="font-semibold">2. How your phone number is protected</h2>
          <p className="mt-1">
            A seller&apos;s contact number is never sent to a browser or app as part of search
            results. It is only released, one reveal at a time, through a rate-limited server
            function after a consumer explicitly taps Call or WhatsApp — and every reveal is
            logged.
          </p>
        </li>
        <li>
          <h2 className="font-semibold">3. Who can see what</h2>
          <p className="mt-1">
            Your listing&apos;s business name, category, approximate distance and availability are
            visible to any signed-in user. Your phone number is visible only after a reveal, as
            above. Reports you file are visible only to GaonSetu&apos;s admins.
          </p>
        </li>
        <li>
          <h2 className="font-semibold">4. Your rights</h2>
          <p className="mt-1">
            Under India&apos;s Digital Personal Data Protection Act, 2023, you can ask to see,
            correct, or delete your personal data. You can delete your own account, profile and
            listings at any time from the Profile page — this permanently removes your profile
            document, every listing you own (including its private contact details) and disables
            your sign-in. It does not remove reveal/report records tied to your account where
            another user is the counterparty, or data GaonSetu must retain to meet a legal
            obligation.
          </p>
        </li>
        <li>
          <h2 className="font-semibold">5. Data location</h2>
          <p className="mt-1">
            Data is stored in Google Cloud&apos;s <code>asia-south1</code> (Mumbai) region.
          </p>
        </li>
        <li>
          <h2 className="font-semibold">6. Grievance officer</h2>
          <p className="mt-1">[Name, email and address to be added here.]</p>
        </li>
      </ol>

      <Link href="/login" className="mt-6 inline-block underline">
        ← Back to login
      </Link>
    </main>
  );
}
