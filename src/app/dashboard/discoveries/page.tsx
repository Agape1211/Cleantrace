import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { validatePublicHttpUrl } from "@/lib/url-security";

export default async function DiscoveriesPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;
  const ownerId = user.id;

  async function submitDiscovery(formData: FormData) {
    "use server";
    const rawUrl = String(formData.get("url") ?? "");
    const title = String(formData.get("title") ?? "").trim();
    const validation = await validatePublicHttpUrl(rawUrl);
    if (!validation.valid) return;
    const server = await createClient();
    await server.from("discoveries").insert({ owner_id: ownerId, source_url: validation.url, title: title || null, discovery_method: "manual", availability_status: "unknown" });
    revalidatePath("/dashboard/discoveries");
  }

  const { data } = await supabase.from("discoveries").select("id,source_url,title,availability_status,is_verified,created_at").eq("owner_id", user.id).order("created_at", { ascending: false });
  return <div><div className="flex items-end justify-between"><div><p className="text-sm font-semibold text-cyan-700">Discovery engine</p><h1 className="mt-1 text-2xl font-bold text-[#07111f]">Discoveries</h1></div></div><form action={submitDiscovery} className="mt-6 grid gap-3 rounded-lg border border-slate-200 bg-white p-5 md:grid-cols-[1fr_220px_auto]"><label className="grid gap-2 text-sm font-semibold text-slate-700">Public URL<input name="url" type="url" required placeholder="https://example.com/public-post" className="h-11 rounded-md border border-slate-300 px-3" /></label><label className="grid gap-2 text-sm font-semibold text-slate-700">Title<input name="title" maxLength={200} placeholder="Optional label" className="h-11 rounded-md border border-slate-300 px-3" /></label><button className="h-11 self-end rounded-md bg-[#07111f] px-4 text-sm font-bold text-white">Add URL</button></form>{data && data.length > 0 ? <div className="mt-6 grid gap-3">{data.map((discovery) => <article key={discovery.id} className="rounded-lg border border-slate-200 bg-white p-5"><p className="font-bold text-[#07111f]">{discovery.title || "Public URL candidate"}</p><p className="mt-1 break-all text-sm text-slate-600">{discovery.source_url}</p><p className="mt-3 text-xs text-slate-500">{discovery.availability_status} · {discovery.is_verified ? "Verified" : "Unverified"}</p></article>)}</div> : <div className="mt-6 rounded-lg border border-dashed border-slate-300 bg-white p-10 text-center"><h2 className="font-bold text-[#07111f]">No discoveries</h2><p className="mt-2 text-sm text-slate-600">Add a public URL above to begin a verified discovery record.</p></div>}</div>;
}
