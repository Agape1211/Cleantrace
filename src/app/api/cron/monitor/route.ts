import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { validatePublicHttpUrl } from "@/lib/url-security";

export async function POST(request: Request) {
  const cronSecret = process.env.CRON_SECRET;
  if (cronSecret && request.headers.get("authorization") !== `Bearer ${cronSecret}`) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRole = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceRole) return NextResponse.json({ error: "Supabase service configuration missing" }, { status: 500 });
  const supabase = createClient(url, serviceRole, { auth: { persistSession: false } });
  const now = new Date().toISOString();
  const { data: jobs } = await supabase.from("monitoring_jobs").select("id,discovery_id,url,attempts,max_attempts").eq("status","pending").lte("next_run_at",now).limit(10);
  let processed = 0;
  for (const job of jobs ?? []) {
    const validation = await validatePublicHttpUrl(job.url);
    if (!validation.valid || !validation.url) {
      await supabase.from("monitoring_jobs").update({ status:"failed", attempts:(job.attempts??0)+1, last_error:validation.error, next_run_at:new Date(Date.now()+15*60*1000).toISOString(), updated_at:now }).eq("id",job.id);
      continue;
    }
    let status = "verification_failed";
    try {
      const response = await fetch(validation.url, { method:"HEAD", redirect:"manual", signal:AbortSignal.timeout(8000) });
      status = response.status >= 200 && response.status < 400 ? "accessible" : response.status === 404 ? "inaccessible" : "unknown";
    } catch {}
    await supabase.from("monitoring_jobs").update({ status:"completed", attempts:(job.attempts??0)+1, locked_at:null, next_run_at:new Date(Date.now()+24*60*60*1000).toISOString(), updated_at:now }).eq("id",job.id);
    if (job.discovery_id) await supabase.from("discoveries").update({ availability_status:status, checked_at:now, updated_at:now }).eq("id",job.discovery_id);
    processed++;
  }
  return NextResponse.json({ processed });
}
