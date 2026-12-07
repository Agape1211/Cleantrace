import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { validatePublicHttpUrl } from "@/lib/url-security";

const schema = z.object({ url: z.string().trim().min(1).max(2048), title: z.string().trim().max(200).optional() });

export async function POST(request: Request) {
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid request", fields: parsed.error.flatten().fieldErrors }, { status: 400 });
  const validation = await validatePublicHttpUrl(parsed.data.url);
  if (!validation.valid) return NextResponse.json({ error: validation.error }, { status: 400 });
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  const { data: platform } = await supabase.from("platforms").select("id").ilike("base_url", `%${validation.hostname}%`).maybeSingle();
  const { data, error } = await supabase.from("discoveries").insert({ owner_id: user.id, source_url: validation.url, title: parsed.data.title, platform_id: platform?.id ?? null, discovery_method: "manual", availability_status: "unknown" }).select("id").single();
  if (error) return NextResponse.json({ error: "Could not save discovery" }, { status: 500 });
  return NextResponse.json({ id: data.id, status: "saved" }, { status: 201 });
}
