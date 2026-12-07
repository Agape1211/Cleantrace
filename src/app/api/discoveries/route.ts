import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { validatePublicHttpUrl } from "@/lib/url-security";
import { searchPublicWeb } from "@/lib/search-provider";

const schema = z.object({
  url: z.string().trim().min(1).max(2048).optional(),
  query: z.string().trim().min(2).max(200).optional(),
  title: z.string().trim().max(200).optional(),
}).refine((value) => value.url || value.query, { message: "A URL or search query is required." });

export async function POST(request: Request) {
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid request", fields: parsed.error.flatten().fieldErrors }, { status: 400 });
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  if (parsed.data.url) {
    const validation = await validatePublicHttpUrl(parsed.data.url);
    if (!validation.valid) return NextResponse.json({ error: validation.error }, { status: 400 });
    const { data: platform } = await supabase.from("platforms").select("id").ilike("base_url", `%${validation.hostname}%`).maybeSingle();
    const { data, error } = await supabase.from("discoveries").insert({ owner_id: user.id, source_url: validation.url, title: parsed.data.title, platform_id: platform?.id ?? null, discovery_method: "manual", availability_status: "unknown" }).select("id").single();
    if (error) return NextResponse.json({ error: "Could not save discovery" }, { status: 500 });
    return NextResponse.json({ id: data.id, status: "saved" }, { status: 201 });
  }

  let candidates;
  try {
    candidates = await searchPublicWeb(parsed.data.query!);
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Search provider unavailable" }, { status: 502 });
  }

  const saved = [];
  for (const candidate of candidates) {
    const validation = await validatePublicHttpUrl(candidate.url);
    if (!validation.valid) continue;
    const { data: existing } = await supabase.from("discoveries").select("id").eq("owner_id", user.id).eq("source_url", validation.url).maybeSingle();
    if (existing) continue;
    const { data: platform } = await supabase.from("platforms").select("id").ilike("base_url", `%${validation.hostname}%`).maybeSingle();
    const { data } = await supabase.from("discoveries").insert({ owner_id: user.id, source_url: validation.url, title: candidate.title ?? null, platform_id: platform?.id ?? null, discovery_method: "provider_search", availability_status: "unknown" }).select("id").single();
    if (data) saved.push(data.id);
  }

  return NextResponse.json({ status: "searched", saved: saved.length, candidates: candidates.length }, { status: 201 });
}
