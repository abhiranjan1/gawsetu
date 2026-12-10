import Link from "next/link";

export const metadata = { title: "Terms of Use — GaonSetu" };

// DRAFT — placeholder copy only. Per the planning doc (section 6, DPDP Act
// 2023): this needs a lawyer's review of the exact wording before public
// launch. It exists now so the login page's consent checkbox has something
// real to link to, and so the shape of what a lawyer needs to review is
// already here rather than invented later under time pressure.
export default function TermsPage() {
  return (
    <main className="mx-auto max-w-[640px] p-[14px]">
      <p className="mb-4 rounded-lg bg-[var(--ch)] p-3 text-sm">
        Draft — not yet reviewed by a lawyer. Do not treat this as final before public launch.
      </p>
      <h1 className="text-xl font-semibold">Terms of Use</h1>
      <p className="mt-3 text-sm text-[var(--mu)]">Last updated: December 2026</p>

      <ol className="mt-4 flex flex-col gap-4">
        <li>
          <h2 className="font-semibold">1. Who can use GaonSetu</h2>
          <p className="mt-1">
            You must be at least 18 years old and able to receive an OTP on the mobile number you
            sign in with. By creating an account you confirm both of these.
          </p>
        </li>
        <li>
          <h2 className="font-semibold">2. What GaonSetu is</h2>
          <p className="mt-1">
            GaonSetu is a directory that connects consumers with nearby sellers of local services
            (such as masons, electricians, taxis and tutors). GaonSetu does not employ sellers, is
            not a party to any work, payment or agreement between a consumer and a seller, and does
            not guarantee a seller&apos;s quality, pricing, licensing or availability.
          </p>
        </li>
        <li>
          <h2 className="font-semibold">3. Your listing, your responsibility</h2>
          <p className="mt-1">
            If you add a business listing, you are responsible for the accuracy of what you post —
            your name, category, location and contact details — and for keeping it up to date or
            pausing it when you stop offering the service.
          </p>
        </li>
        <li>
          <h2 className="font-semibold">4. Contact reveal &amp; fair use</h2>
          <p className="mt-1">
            Revealing a seller&apos;s phone/WhatsApp number is rate-limited per day to prevent bulk
            scraping. Automated or bulk collection of contact details is not permitted.
          </p>
        </li>
        <li>
          <h2 className="font-semibold">5. Reporting &amp; removal</h2>
          <p className="mt-1">
            Any user may report a listing they believe is fake, wrong, or abusive. GaonSetu may
            pause or remove a listing, with or without notice, if it receives repeated reports or
            otherwise violates these Terms.
          </p>
        </li>
        <li>
          <h2 className="font-semibold">6. Account deletion</h2>
          <p className="mt-1">
            You can permanently delete your account and listings at any time from your Profile
            page. See the Privacy Policy for what this removes.
          </p>
        </li>
        <li>
          <h2 className="font-semibold">7. Changes to these Terms</h2>
          <p className="mt-1">
            GaonSetu may update these Terms from time to time. Material changes will ask for your
            consent again at login.
          </p>
        </li>
        <li>
          <h2 className="font-semibold">8. Contact</h2>
          <p className="mt-1">[Grievance officer name, email and address to be added here.]</p>
        </li>
      </ol>

      <Link href="/login" className="mt-6 inline-block underline">
        ← Back to login
      </Link>
    </main>
  );
}
