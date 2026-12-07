import Link from "next/link";
import { createClient } from "@/lib/supabase/server";

type SourceEvidence = {
  type: "source_observation";
  account_label?: string | null;
  observed_on?: string | null;
  notes?: string | null;
  ai_generated_suspected?: boolean;
  ai_generated_assessment?: string;
  attribution_status?: string;
}

function isSourceEvidence(value: unknown): value is SourceEvidence {
  if (typeof value !== "object" || value === null || Array.isArray(value)) return false;
  const record = value as Record<string, unknown>;
  return record.type === "source_observation"
    && (record.account_label === undefined || record.account_label === null || typeof record.account_label === "string")
    && (record.observed_on === undefined || record.observed_on === null || typeof record.observed_on === "string")
    && (record.notes === undefined || record.notes === null || typeof record.notes === "string")
    && (record.ai_generated_suspected === undefined || typeof record.ai_generated_suspected === "boolean")
    && (record.ai_generated_assessment === undefined || typeof record.ai_generated_assessment === "string")
    && (record.attribution_status === undefined || typeof record.attribution_status === "string");
}

export default async function CasesPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;
  const { data: cases, error } = await supabase
    .from("removal_cases")
    .select("id,reference_number,title,status,claim_category,priority,created_at,removal_requests(id,target_url,status,evidence)")
    .eq("owner_id", user.id)
    .order("created_at", { ascending: false });
  if (error) throw new Error("Unable to load protection cases.");

  return <div>
    <div className="flex items-center justify-between">
      <div><p className="text-sm font-semibold text-cyan-700">Case management</p><h1 className="mt-1 text-2xl font-bold text-[#07111f]">Protection cases</h1></div>
      <Link href="/dashboard/cases/new" className="h-10 rounded-md bg-[#07111f] px-4 pt-2.5 text-sm font-bold text-white">New case</Link>
    </div>
    {cases && cases.length > 0
      ? <div className="mt-6 grid gap-4">{cases.map((protectionCase) => <article key={protectionCase.id} className="rounded-lg border border-slate-200 bg-white p-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div><p className="font-mono text-xs text-slate-500">{protectionCase.reference_number}</p><h2 className="mt-1 font-bold text-[#07111f]">{protectionCase.title}</h2><p className="mt-2 text-sm text-slate-600">{protectionCase.claim_category.replaceAll("_", " ")} · {protectionCase.status} · {protectionCase.priority} priority</p><a href={`/api/cases/${protectionCase.id}/report`} className="mt-3 inline-flex h-9 items-center rounded-md border border-slate-300 px-3 text-sm font-bold text-slate-700 hover:bg-slate-50">Download report (.txt)</a></div>
        </div>
        {protectionCase.removal_requests?.map((request) => {
          const observations = Array.isArray(request.evidence) ? request.evidence.filter(isSourceEvidence) : [];
          return <section key={request.id} className="mt-5 rounded-md border border-slate-200 p-4">
            <h3 className="text-sm font-bold text-[#07111f]">Private source observation · {request.status}</h3>
            <a href={request.target_url} target="_blank" rel="noreferrer" className="mt-2 block break-all text-sm text-cyan-800 underline">{request.target_url}</a>
            {observations.map((observation, index) => <dl key={`${request.id}-${index}`} className="mt-3 grid gap-2 text-sm sm:grid-cols-2">
              {observation.account_label && <div><dt className="font-semibold text-slate-700">Displayed account</dt><dd className="mt-1 break-words text-slate-600">{observation.account_label}</dd></div>}
              {observation.observed_on && <div><dt className="font-semibold text-slate-700">Date observed</dt><dd className="mt-1 text-slate-600">{observation.observed_on}</dd></div>}
              {observation.notes && <div className="sm:col-span-2"><dt className="font-semibold text-slate-700">Notes</dt><dd className="mt-1 whitespace-pre-wrap text-slate-600">{observation.notes}</dd></div>}
              {observation.ai_generated_suspected && <div className="sm:col-span-2"><dt className="font-semibold text-slate-700">Possible AI generation or manipulation</dt><dd className="mt-1 text-slate-600">Reported by you; not independently assessed or verified by CleanTrace.</dd></div>}
              <div className="sm:col-span-2"><dt className="font-semibold text-slate-700">Attribution</dt><dd className="mt-1 text-slate-600">{observation.attribution_status === "unverified" ? "Unverified. This record does not establish who controls the account or first published the content." : "Not established."}</dd></div>
            </dl>)}
          </section>;
        })}
      </article>)}</div>
      : <div className="mt-6 rounded-lg border border-dashed border-slate-300 bg-white p-10 text-center"><h2 className="font-bold text-[#07111f]">No protection cases yet</h2><p className="mt-2 text-sm text-slate-600">Create a case to organize public URLs, evidence notes, and removal request drafts.</p><Link href="/dashboard/cases/new" className="mt-5 inline-flex h-10 items-center rounded-md bg-[#07111f] px-4 text-sm font-bold text-white">Create first case</Link></div>}
  </div>;
}
