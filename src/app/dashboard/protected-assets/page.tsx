import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

const assetSchema = z.object({
  title: z.string().trim().min(3).max(120),
  media_category: z.enum(["image", "video", "website_url", "social_publication", "brand_identity"]),
  reference_url: z.string().trim().url().max(2048).optional().or(z.literal("")),
  ownership_declaration: z.literal("on"),
});

export default async function ProtectedAssetsPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  async function registerAsset(formData: FormData) {
    "use server";
    const parsed = assetSchema.safeParse(Object.fromEntries(formData));
    if (!parsed.success) redirect("/dashboard/protected-assets?error=invalid");

    const server = await createClient();
    const { data: { user: authenticatedUser } } = await server.auth.getUser();
    if (!authenticatedUser) redirect("/login");

    const { title, media_category, reference_url } = parsed.data;
    const { error } = await server.from("protected_assets").insert({
      owner_id: authenticatedUser.id,
      title,
      media_category,
      reference_url: reference_url || null,
      ownership_declaration: true,
      verification_status: "pending",
    });
    if (error) redirect("/dashboard/protected-assets?error=create");

    revalidatePath("/dashboard/protected-assets");
    revalidatePath("/dashboard");
  }

  const { data } = await supabase
    .from("protected_assets")
    .select("id,title,media_category,verification_status,created_at")
    .eq("owner_id", user.id)
    .order("created_at", { ascending: false });

  return <div>
    <p className="text-sm font-semibold text-cyan-700">Intimate Content Protection & Response</p>
    <h1 className="mt-1 text-2xl font-bold text-[#07111f]">Protected references</h1>
    <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">Register only content you are authorized to protect. Save the reference record and avoid unnecessarily retaining original intimate media.</p>
    <form action={registerAsset} className="mt-6 max-w-2xl rounded-lg border border-slate-200 bg-white p-6">
      <div className="grid gap-5">
        <label className="grid gap-2 text-sm font-semibold text-slate-700">Asset title<input name="title" required minLength={3} maxLength={120} className="h-11 rounded-md border border-slate-300 px-3" /></label>
        <label className="grid gap-2 text-sm font-semibold text-slate-700">Media category<select name="media_category" required className="h-11 rounded-md border border-slate-300 px-3"><option value="image">Image</option><option value="video">Video</option><option value="website_url">Website URL</option><option value="social_publication">Social publication</option><option value="brand_identity">Brand identity</option></select></label>
        <label className="grid gap-2 text-sm font-semibold text-slate-700">Reference URL (optional)<input name="reference_url" type="url" maxLength={2048} className="h-11 rounded-md border border-slate-300 px-3" /></label>
        <label className="flex gap-3 text-sm text-slate-700"><input name="ownership_declaration" type="checkbox" required /><span>I am authorized to protect this asset or act on the owner&apos;s behalf.</span></label>
        <button className="h-11 rounded-md bg-[#07111f] px-4 text-sm font-bold text-white">Register asset</button>
      </div>
    </form>
    {data && data.length > 0 ? <div className="mt-6 grid gap-3 sm:grid-cols-2">{data.map(asset => <article key={asset.id} className="rounded-lg border border-slate-200 bg-white p-5"><h2 className="font-bold text-[#07111f]">{asset.title}</h2><p className="mt-2 text-sm text-slate-600">{asset.media_category} · {asset.verification_status}</p></article>)}</div> : <div className="mt-6 rounded-lg border border-dashed border-slate-300 bg-white p-10 text-center"><h2 className="font-bold text-[#07111f]">No protected assets</h2><p className="mt-2 text-sm text-slate-600">Register content you are authorized to protect.</p></div>}
  </div>;
}
