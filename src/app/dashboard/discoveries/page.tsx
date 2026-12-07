import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { validatePublicHttpUrl } from "@/lib/url-security";
import { searchPublicWeb } from "@/lib/search-provider";

export default async function DiscoveriesPage() {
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

  async function prepareRemoval(formData: FormData) {
    "use server";
    const discoveryId = String(formData.get("discovery_id") ?? "");
    const targetUrl = String(formData.get("target_url") ?? "");
    if (!discoveryId || !targetUrl) return;

    const server = await createClient();
    const { data: { user: authenticatedUser } } = await server.auth.getUser();
    if (!authenticatedUser) redirect("/login");

    const referenceNumber = `CT-${new Date().getFullYear()}-${crypto.randomUUID().slice(0, 8).toUpperCase()}`;
    const { data: protectionCase, error: caseError } = await server.from("removal_cases").insert({
      owner_id: authenticatedUser.id,
      reference_number: referenceNumber,
      title: `Removal review: ${new URL(targetUrl).hostname}`,
      claim_category: "privacy_violation",
      priority: "normal",
      status: "open",
    }).select("id").single();

    if (caseError || !protectionCase) redirect("/dashboard/cases?error=create");

    await server.from("removal_requests").insert({
      case_id: protectionCase.id,
      target_url: targetUrl,
      claim_category: "privacy_violation",
      evidence: [{ discovery_id: discoveryId, source: "public_web_discovery", reviewed_by_user: false }],
      authorization_declared: false,
      status: "draft",
    });
    await server.from("case_events").insert({
      case_id: protectionCase.id,
      actor_id: authenticatedUser.id,
      event_type: "removal_draft_created",
      details: { discovery_id: discoveryId, target_url: targetUrl },
    });

    revalidatePath("/dashboard/cases");
    redirect("/dashboard/cases");
  }

  const { data } = await supabase.from("discoveries").select("id,source_url,title,availability_status,is_verified,created_at").eq("owner_id", user.id).order("created_at", { ascending: false });
  return <div><div className="flex items-end justify-between"><div><p className="text-sm font-semibold text-cyan-700">Discovery engine</p><h1 className="mt-1 text-2xl font-bold text-[#07111f]">Discoveries</h1></div></div><form action={searchDiscoveries} className="mt-6 grid gap-3 rounded-lg border border-slate-200 bg-white p-5 md:grid-cols-[1fr_auto]"><label className="grid gap-2 text-sm font-semibold text-slate-700">Public web search<input name="query" required minLength={2} maxLength={200} placeholder="Name, username, or exact public text" className="h-11 rounded-md border border-slate-300 px-3" /></label><button className="h-11 self-end rounded-md border border-slate-300 px-4 text-sm font-bold text-slate-700">Search public web</button></form><form action={submitDiscovery} className="mt-6 grid gap-3 rounded-lg border border-slate-200 bg-white p-5 md:grid-cols-[1fr_220px_auto]"><label className="grid gap-2 text-sm font-semibold text-slate-700">Public URL<input name="url" type="url" required placeholder="https://example.com/public-post" className="h-11 rounded-md border border-slate-300 px-3" /></label><label className="grid gap-2 text-sm font-semibold text-slate-700">Title<input name="title" maxLength={200} placeholder="Optional label" className="h-11 rounded-md border border-slate-300 px-3" /></label><button className="h-11 self-end rounded-md bg-[#07111f] px-4 text-sm font-bold text-white">Add URL</button></form>{data && data.length > 0 ? <div className="mt-6 grid gap-3">{data.map((discovery) => <article key={discovery.id} className="rounded-lg border border-slate-200 bg-white p-5"><p className="font-bold text-[#07111f]">{discovery.title || "Public URL candidate"}</p><p className="mt-1 break-all text-sm text-slate-600">{discovery.source_url}</p><p className="mt-3 text-xs text-slate-500">{discovery.availability_status} · {discovery.is_verified ? "Verified" : "Candidate, human review required"}</p><form action={prepareRemoval} className="mt-4"><input type="hidden" name="discovery_id" value={discovery.id} /><input type="hidden" name="target_url" value={discovery.source_url} /><button className="h-10 rounded-md border border-slate-300 px-3 text-sm font-bold text-slate-700">Prepare removal request</button></form></article>)}</div> : <div className="mt-6 rounded-lg border border-dashed border-slate-300 bg-white p-10 text-center"><h2 className="font-bold text-[#07111f]">No discoveries</h2><p className="mt-2 text-sm text-slate-600">Search public web results or add a URL to begin a reviewable discovery record.</p></div>}</div>;
}
