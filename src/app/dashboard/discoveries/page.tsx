import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { validatePublicHttpUrl } from "@/lib/url-security";
import { searchPublicWeb } from "@/lib/search-provider";

const sourceEvidenceSchema = z.object({
  discovery_id: z.uuid(),
  account_label: z.string().trim().max(120).optional().or(z.literal("")),
  observed_on: z.iso.date().optional().or(z.literal("")),
  notes: z.string().trim().max(2000).optional().or(z.literal("")),
  ai_generated_suspected: z.literal("on").optional(),
  confirmation: z.literal("on"),
});

export default async function DiscoveriesPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; notice?: string }>;
}) {
  const { error: errorCode, notice: noticeCode } = await searchParams;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;
  const ownerId = user.id;

  async function searchDiscoveries(formData: FormData) {
    "use server";
    const query = String(formData.get("query") ?? "").trim();
    if (query.length < 2) return;
    const server = await createClient();
    const { data: { user: authenticatedUser } } = await server.auth.getUser();
    if (!authenticatedUser) return;

    const candidates = await searchPublicWeb(query).catch(() => []);
    for (const candidate of candidates) {
      const validation = await validatePublicHttpUrl(candidate.url);
      if (!validation.valid) continue;
      const { data: existing } = await server.from("discoveries").select("id").eq("owner_id", authenticatedUser.id).eq("source_url", validation.url).maybeSingle();
      if (existing) continue;
      const { data: platform } = await server.from("platforms").select("id").ilike("base_url", `%${validation.hostname}%`).maybeSingle();
      const { data: discovery, error } = await server.from("discoveries").insert({
        owner_id: authenticatedUser.id,
        source_url: validation.url,
        title: candidate.title ?? null,
        platform_id: platform?.id ?? null,
        discovery_method: "provider_search",
        availability_status: "unknown",
      }).select("id").single();
      if (!error && discovery) {
        await server.from("monitoring_jobs").insert({ owner_id: authenticatedUser.id, discovery_id: discovery.id, url: validation.url, status: "pending", next_run_at: new Date().toISOString() });
      }
    }
    revalidatePath("/dashboard/discoveries");
    revalidatePath("/dashboard/monitoring");
  }

  async function submitDiscovery(formData: FormData) {
    "use server";
    const rawUrl = String(formData.get("url") ?? "");
    const title = String(formData.get("title") ?? "").trim();
    const validation = await validatePublicHttpUrl(rawUrl);
    if (!validation.valid) return;
    const server = await createClient();
    const { data: discovery, error } = await server
      .from("discoveries")
      .insert({ owner_id: ownerId, source_url: validation.url, title: title || null, discovery_method: "manual", availability_status: "unknown" })
      .select("id")
      .single();
    if (!error && discovery) {
      await server.from("monitoring_jobs").insert({
        owner_id: ownerId,
        discovery_id: discovery.id,
        url: validation.url,
        status: "pending",
        next_run_at: new Date().toISOString(),
      });
    }
    revalidatePath("/dashboard/discoveries");
    revalidatePath("/dashboard/monitoring");
  }

  async function createEvidenceRecord(formData: FormData) {
    "use server";
    const parsed = sourceEvidenceSchema.safeParse(Object.fromEntries(formData));
    if (!parsed.success) redirect("/dashboard/discoveries?error=invalid");
    const server = await createClient();
    const { data: { user: authenticatedUser } } = await server.auth.getUser();
    if (!authenticatedUser) redirect("/login");

    const { data: discovery, error: discoveryError } = await server
      .from("discoveries")
      .select("id,source_url,title,platform_id")
      .eq("id", parsed.data.discovery_id)
      .eq("owner_id", authenticatedUser.id)
      .maybeSingle();
    if (discoveryError || !discovery) redirect("/dashboard/discoveries?error=source");

    const referenceNumber = `CT-${new Date().getFullYear()}-${crypto.randomUUID().slice(0, 8).toUpperCase()}`;
    const { data: protectionCase, error: caseError } = await server
      .from("removal_cases")
      .insert({
      owner_id: authenticatedUser.id,
      reference_number: referenceNumber,
      title: `Source evidence review: ${(discovery.title || "public source").slice(0, 90)}`,
      claim_category: "ncii_abuse",
      priority: "normal",
      status: "open",
      })
      .select("id")
      .single();

    if (caseError || !protectionCase) redirect("/dashboard/discoveries?error=case");

    const { error: requestError } = await server.from("removal_requests").insert({
      case_id: protectionCase.id,
      target_url: discovery.source_url,
      platform_id: discovery.platform_id,
      claim_category: "ncii_abuse",
      evidence: [{
        type: "source_observation",
        discovery_id: discovery.id,
        account_label: parsed.data.account_label || null,
        observed_on: parsed.data.observed_on || null,
        notes: parsed.data.notes || null,
        ai_generated_suspected: parsed.data.ai_generated_suspected === "on",
        ai_generated_assessment: "user_reported_only",
        attribution_status: "unverified",
        submitted_by: "authenticated_user",
        recorded_at: new Date().toISOString(),
      }],
      authorization_declared: false,
      status: "draft",
    });
    if (requestError) redirect("/dashboard/discoveries?error=evidence");

    revalidatePath("/dashboard/cases");
    revalidatePath("/dashboard/discoveries");
    redirect("/dashboard/discoveries?notice=saved");
  }

  const pageError = {
    invalid: "Please review the observation details and try again.",
    source: "That source record could not be found in your account.",
    case: "We could not create the private case record. Please try again.",
    evidence: "The case was created, but its evidence draft could not be saved. Please contact support before retrying.",
  }[errorCode ?? ""];
  const notice = noticeCode === "saved"
    ? "Private evidence record saved. The account label and details remain unverified; no report was sent."
    : undefined;
  const { data } = await supabase.from("discoveries").select("id,source_url,title,availability_status,is_verified,created_at").eq("owner_id", user.id).order("created_at", { ascending: false });
  return <div>
    <div className="flex items-end justify-between"><div><p className="text-sm font-semibold text-cyan-700">Source evidence</p><h1 className="mt-1 text-2xl font-bold text-[#07111f]">Document a public source</h1></div></div>
    <p className="mt-3 max-w-3xl text-sm leading-6 text-slate-600">CleanTrace records what you observed; it cannot trace an uploader’s real identity or establish who first published a file. Account names are user-reported details, not verified attribution.</p>
    {pageError && <p role="alert" className="mt-4 rounded-md bg-rose-50 p-4 text-sm text-rose-800">{pageError}</p>}
    {notice && <p role="status" className="mt-4 rounded-md bg-emerald-50 p-4 text-sm text-emerald-800">{notice}</p>}
    <section className="mt-6 rounded-lg border border-cyan-100 bg-cyan-50 p-5">
      <h2 className="font-bold text-[#07111f]">A careful evidence checklist</h2>
      <ol className="mt-3 grid list-decimal gap-2 pl-5 text-sm leading-6 text-slate-700">
        <li>Record the public post URL, displayed account name, and date you observed it.</li>
        <li>Keep a screenshot of the public page and platform report confirmation in your own secure records; do not download or redistribute intimate media.</li>
        <li>Report through the platform’s official safety or privacy channel and retain its case reference.</li>
        <li>Do not contact, threaten, expose, or try to identify the suspected poster. Only the platform and appropriate authorities can investigate account records through lawful processes.</li>
      </ol>
      <p className="mt-4 text-sm leading-6 text-amber-900"><strong>Minor safety:</strong> if the content may involve a person under 18, do not view, download, upload, or forward it. Use a specialist child-protection reporting channel and appropriate authorities.</p>
    </section>
    <form action={searchDiscoveries} className="mt-6 grid gap-3 rounded-lg border border-slate-200 bg-white p-5 md:grid-cols-[1fr_auto]"><label className="grid gap-2 text-sm font-semibold text-slate-700">Search public web<input name="query" required minLength={2} maxLength={200} placeholder="Public account name or exact public text" className="h-11 rounded-md border border-slate-300 px-3" /></label><button className="h-11 self-end rounded-md border border-slate-300 px-4 text-sm font-bold text-slate-700">Search public web</button></form>
    <form action={submitDiscovery} className="mt-4 grid gap-3 rounded-lg border border-slate-200 bg-white p-5 md:grid-cols-[1fr_220px_auto]"><label className="grid gap-2 text-sm font-semibold text-slate-700">Public post URL<input name="url" type="url" required placeholder="https://example.com/public-post" className="h-11 rounded-md border border-slate-300 px-3" /></label><label className="grid gap-2 text-sm font-semibold text-slate-700">Reference label<input name="title" maxLength={200} placeholder="Optional short description" className="h-11 rounded-md border border-slate-300 px-3" /></label><button className="h-11 self-end rounded-md bg-[#07111f] px-4 text-sm font-bold text-white">Record source</button></form>
    {data && data.length > 0 ? <div className="mt-6 grid gap-3">{data.map((discovery) => <article key={discovery.id} className="rounded-lg border border-slate-200 bg-white p-5">
      <p className="font-bold text-[#07111f]">{discovery.title || "Public source"}</p>
      <p className="mt-1 break-all text-sm text-slate-600">{discovery.source_url}</p>
      <p className="mt-3 text-xs text-slate-500">{discovery.availability_status} · {discovery.is_verified ? "Verified availability" : "Unverified source; review required"}</p>
      <details className="mt-4 rounded-md border border-slate-200 p-4">
        <summary className="cursor-pointer text-sm font-bold text-[#07111f]">Add observation details to a private case</summary>
        <form action={createEvidenceRecord} className="mt-4 grid gap-4">
          <input type="hidden" name="discovery_id" value={discovery.id} />
          <label className="grid gap-2 text-sm font-semibold text-slate-700">Displayed public account name (optional)<input name="account_label" maxLength={120} className="h-10 rounded-md border border-slate-300 px-3" /><span className="font-normal text-slate-500">Record only what the page displays. This does not verify who controls the account.</span></label>
          <label className="grid gap-2 text-sm font-semibold text-slate-700">Date you observed this page (optional)<input name="observed_on" type="date" className="h-10 rounded-md border border-slate-300 px-3" /></label>
          <label className="grid gap-2 text-sm font-semibold text-slate-700">Factual notes (optional)<textarea name="notes" maxLength={2000} rows={3} placeholder="Describe the public page or platform report reference. Do not include intimate images or unnecessary sensitive details." className="rounded-md border border-slate-300 p-3" /></label>
          <label className="flex gap-3 text-sm leading-6 text-slate-700"><input name="ai_generated_suspected" type="checkbox" className="mt-1" /><span>I suspect this content may be AI-generated or manipulated. This is my report only, not a CleanTrace detection or verified conclusion.</span></label>
          <label className="flex gap-3 text-sm leading-6 text-slate-700"><input name="confirmation" type="checkbox" required className="mt-1" /><span>I recorded what I observed. I understand this information does not identify or prove who uploaded or first published the content.</span></label>
          <button className="h-10 justify-self-start rounded-md bg-[#07111f] px-4 text-sm font-bold text-white">Save private evidence record</button>
        </form>
      </details>
    </article>)}</div> : <div className="mt-6 rounded-lg border border-dashed border-slate-300 bg-white p-10 text-center"><h2 className="font-bold text-[#07111f]">No public sources recorded</h2><p className="mt-2 text-sm text-slate-600">Add a public post URL to begin a private, reviewable evidence record.</p></div>}
  </div>;
}
