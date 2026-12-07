import { PublicHeader } from "@/components/public-header";
import { PublicFooter } from "@/components/public-footer";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy Policy | CleanTrace",
  description: "How CleanTrace handles account data, evidence, sensitive media, cookies, and your privacy rights.",
};

export default function PrivacyPage() {
  return (
    <div>
      <PublicHeader />
      <main className="mx-auto min-h-[70vh] max-w-4xl px-5 py-16 lg:px-8">
        <p className="text-sm font-bold uppercase tracking-wider text-cyan-700">Legal</p>
        <h1 className="mt-3 text-4xl font-bold tracking-tight text-[#07111f]">Privacy Policy</h1>
        <p className="mt-3 text-sm text-slate-500">Last updated: December 7, 2026</p>

        <div className="mt-8 rounded-lg border border-cyan-100 bg-cyan-50 p-5 text-sm leading-7 text-slate-700">
          CleanTrace is designed for sensitive and intimate-content cases. We minimize collection,
          do not make public media storage available for sensitive assets, and do not use account
          data for advertising.
        </div>

        <section className="mt-10">
          <h2 className="text-2xl font-bold text-[#07111f]">What information we collect</h2>
          <div className="mt-5 grid gap-4">
            <article className="rounded-lg border border-slate-200 p-5">
              <h3 className="font-bold text-[#07111f]">Account information</h3>
              <p className="mt-2 text-sm leading-7 text-slate-600">Name or display name, email address, account status, profile role, organization membership, and subscription information needed to operate the workspace.</p>
            </article>
            <article className="rounded-lg border border-slate-200 p-5">
              <h3 className="font-bold text-[#07111f]">Protection and case information</h3>
              <p className="mt-2 text-sm leading-7 text-slate-600">Protected asset titles and categories, declared URLs, fingerprints, investigation metadata, discoveries, removal-case records, evidence references, consent declarations, notifications, and support messages you submit.</p>
            </article>
            <article className="rounded-lg border border-slate-200 p-5">
              <h3 className="font-bold text-[#07111f]">Technical information</h3>
              <p className="mt-2 text-sm leading-7 text-slate-600">Authentication session identifiers, security logs, audit events, and limited service metadata required to keep accounts, data, and requests secure.</p>
            </article>
          </div>
        </section>

        <section className="mt-10">
          <h2 className="text-2xl font-bold text-[#07111f]">How we use information</h2>
          <ul className="mt-5 grid list-disc gap-3 pl-5 text-sm leading-7 text-slate-600">
            <li>Authenticate users and enforce account and workspace access.</li>
            <li>Record authorized protected assets, candidate discoveries, cases, and human-reviewed responses.</li>
            <li>Provide monitoring, notifications, support, and audit trails.</li>
            <li>Prevent misuse, investigate security incidents, and maintain service reliability.</li>
            <li>Comply with applicable legal obligations and enforce the terms of use.</li>
          </ul>
        </section>

        <section className="mt-10">
          <h2 className="text-2xl font-bold text-[#07111f]">Sensitive media and fingerprints</h2>
          <div className="mt-5 grid gap-4">
            <p className="rounded-lg border border-slate-200 p-5 text-sm leading-7 text-slate-600"><strong className="text-[#07111f]">Device-first processing:</strong> where supported, exact fingerprints and technical metadata are generated in the browser. The original file is not sent or retained by CleanTrace in that process.</p>
            <p className="rounded-lg border border-slate-200 p-5 text-sm leading-7 text-slate-600"><strong className="text-[#07111f]">No public media storage:</strong> intimate or sensitive media must not be placed in public storage or exposed through public URLs.</p>
            <p className="rounded-lg border border-slate-200 p-5 text-sm leading-7 text-slate-600"><strong className="text-[#07111f]">Minimal and purpose-bound access:</strong> raw media should be retained only when necessary for an authorized use. Employee or administrator access requires documented authorization and a legitimate need.</p>
          </div>
        </section>

        <section className="mt-10">
          <h2 className="text-2xl font-bold text-[#07111f]">When information is shared</h2>
          <p className="mt-4 text-sm leading-7 text-slate-600">We do not sell personal information or intimate-media data. Information may be handled by infrastructure and authentication providers that support the service, disclosed where required by law, or shared with an organization or professional representative only where you authorize it and it is permitted by access controls.</p>
          <p className="mt-4 text-sm leading-7 text-slate-600">CleanTrace does not send third-party complaints or removal submissions automatically. Any external reporting action should occur only through a clearly authorized workflow.</p>
        </section>

        <section className="mt-10">
          <h2 className="text-2xl font-bold text-[#07111f]">Retention and deletion</h2>
          <p className="mt-4 text-sm leading-7 text-slate-600">We retain account and case data only while it is needed for the protection request, legal or security obligations, or an account relationship you maintain. Audit records and evidence may require longer retention for integrity and legal purposes.</p>
          <p className="mt-4 text-sm leading-7 text-slate-600">You may request deletion or correction of account and case information through the <a className="font-semibold text-cyan-700 underline" href="/contact">support page</a>, subject to legal, safety, fraud-prevention, and record-integrity requirements. Intimate images involving a minor must not be uploaded or forwarded to CleanTrace.</p>
        </section>

        <section id="cookies" className="mt-10 scroll-mt-24">
          <h2 className="text-2xl font-bold text-[#07111f]">Cookies and local storage</h2>
          <p className="mt-4 text-sm leading-7 text-slate-600">CleanTrace uses strictly necessary cookies to keep you signed in and protect authenticated sessions. We do not currently use advertising or cross-site tracking cookies.</p>
          <div className="mt-5 overflow-x-auto rounded-lg border border-slate-200">
            <table className="w-full border-collapse text-left text-sm">
              <thead className="bg-slate-50 text-[#07111f]">
                <tr>
                  <th className="px-4 py-3 font-bold">Purpose</th>
                  <th className="px-4 py-3 font-bold">Examples</th>
                  <th className="px-4 py-3 font-bold">Type</th>
                </tr>
              </thead>
              <tbody className="text-slate-600">
                <tr className="border-t border-slate-200">
                  <td className="px-4 py-4 align-top">Authentication and session security</td>
                  <td className="px-4 py-4 align-top">Supabase session cookies or tokens</td>
                  <td className="px-4 py-4 align-top">Strictly necessary</td>
                </tr>
                <tr className="border-t border-slate-200">
                  <td className="px-4 py-4 align-top">Browser-only media inspection</td>
                  <td className="px-4 py-4 align-top">Temporary file and object references</td>
                  <td className="px-4 py-4 align-top">Browser memory, not server storage</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p className="mt-4 text-sm leading-7 text-slate-600">Because authentication cookies are required for signed-in features, blocking them may prevent login or access to a protected workspace. Your browser settings can clear or reject cookies, but this may sign you out or limit functionality.</p>
        </section>

        <section className="mt-10">
          <h2 className="text-2xl font-bold text-[#07111f]">Your privacy choices and rights</h2>
          <p className="mt-4 text-sm leading-7 text-slate-600">Depending on applicable law, you may have rights to access, correct, export, restrict, or delete personal information, or to withdraw consent where consent is the basis of processing. You may also object to certain processing and ask about automated decisions.</p>
          <p className="mt-4 text-sm leading-7 text-slate-600">To make a request, use the <a className="font-semibold text-cyan-700 underline" href="/contact">support page</a>. We may need to verify your identity before completing a request. We do not require a survivor to explain or justify consent to the creation or sharing of an intimate image.</p>
        </section>

        <section className="mt-10">
          <h2 className="text-2xl font-bold text-[#07111f]">Security</h2>
          <p className="mt-4 text-sm leading-7 text-slate-600">We use authenticated access, Supabase row-level security, encrypted provider connections, and audit trails to protect data. No system is completely risk-free; you should use a secure device and avoid sharing account credentials or intimate files with other people.</p>
        </section>

        <section className="mt-10">
          <h2 className="text-2xl font-bold text-[#07111f]">Policy updates and legal review</h2>
          <p className="mt-4 text-sm leading-7 text-slate-600">We will update this page when collection, cookie, retention, or service practices materially change. The legal obligations of CleanTrace and Tanzania-specific reporting requirements should be reviewed by qualified legal and data-protection professionals before production deployment at scale.</p>
        </section>
      </main>
      <PublicFooter />
    </div>
  );
}
