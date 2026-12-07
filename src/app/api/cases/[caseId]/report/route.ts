import { createClient } from "@/lib/supabase/server";

type EvidenceRecord = {
  type?: unknown;
  discovery_id?: unknown;
  account_label?: unknown;
  observed_on?: unknown;
  notes?: unknown;
  ai_generated_suspected?: unknown;
  attribution_status?: unknown;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function cleanText(value: unknown): string {
  if (typeof value !== "string" && typeof value !== "number") return "Not provided";
  const text = String(value).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "").trim();
  return text || "Not provided";
}

function formatEvidence(value: unknown): string[] {
  if (!Array.isArray(value)) return ["  No structured evidence recorded."];
  const output: string[] = [];

  for (const item of value) {
    if (!isRecord(item)) continue;
    const evidence = item as EvidenceRecord;
    if (evidence.type !== "source_observation") {
      output.push(`  Evidence type: ${cleanText(evidence.type)}`);
      continue;
    }

    output.push("  Evidence type: User-recorded source observation");
    output.push(`  Displayed account: ${cleanText(evidence.account_label)}`);
    output.push(`  Date observed: ${cleanText(evidence.observed_on)}`);
    output.push(`  Notes: ${cleanText(evidence.notes)}`);
    output.push(`  Possible AI-generated/manipulated: ${evidence.ai_generated_suspected === true ? "Reported by user; not independently assessed or verified" : "Not reported"}`);
    output.push(`  Attribution: ${evidence.attribution_status === "unverified" ? "Unverified; this record does not establish who controls the account or first published the content" : "Not established"}`);
  }

  return output.length ? output : ["  No structured evidence recorded."];
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ caseId: string }> },
) {
  const { caseId } = await params;
  const supabase = await createClient();
  const { data: { user }, error: authError } = await supabase.auth.getUser();

  if (authError || !user) {
    return Response.json(
      { error: "Authentication required" },
      { status: 401, headers: { "Cache-Control": "private, no-store" } },
    );
  }

  const { data: protectionCase, error } = await supabase
    .from("removal_cases")
    .select("id,reference_number,title,claim_category,priority,status,created_at,updated_at,removal_requests(id,target_url,claim_category,status,authorization_declared,authorized_at,submission_channel,evidence,created_at)")
    .eq("id", caseId)
    .eq("owner_id", user.id)
    .maybeSingle();

  if (error) {
    console.error("Failed to generate case report", { caseId, userId: user.id, error: error.message });
    return Response.json(
      { error: "Could not generate the case report" },
      { status: 500, headers: { "Cache-Control": "private, no-store" } },
    );
  }
  if (!protectionCase) {
    return Response.json(
      { error: "Case not found" },
      { status: 404, headers: { "Cache-Control": "private, no-store" } },
    );
  }

  const lines = [
    "CleanTrace - Private Case Report",
    "================================",
    "",
    `Reference: ${cleanText(protectionCase.reference_number)}`,
    `Title: ${cleanText(protectionCase.title)}`,
    `Category: ${cleanText(protectionCase.claim_category)}`,
    `Priority: ${cleanText(protectionCase.priority)}`,
    `Case status: ${cleanText(protectionCase.status)}`,
    `Created: ${cleanText(protectionCase.created_at)}`,
    `Last updated: ${cleanText(protectionCase.updated_at)}`,
    "",
    "Important limitations",
    "---------------------",
    "This report contains records entered or collected in CleanTrace. It is not proof of identity, authorship, consent, or who first published content.",
    "Displayed account names and possible AI-generation/manipulation markers are user-reported and unverified unless independently established outside this report.",
    "CleanTrace does not guarantee content removal. This report is not legal advice or a formal chain-of-custody certificate.",
    "No intimate media files are included in this report.",
    "",
    "Requests and source records",
    "---------------------------",
  ];

  const requests = protectionCase.removal_requests ?? [];
  if (requests.length === 0) lines.push("No request records.");

  for (const [index, removalRequest] of requests.entries()) {
    lines.push(
      "",
      `Record ${index + 1}`,
      `Request status: ${cleanText(removalRequest.status)}`,
      `Claim category: ${cleanText(removalRequest.claim_category)}`,
      `Public source URL: ${cleanText(removalRequest.target_url)}`,
      `Authorized: ${removalRequest.authorization_declared ? "Yes" : "No"}`,
      `Authorized at: ${cleanText(removalRequest.authorized_at)}`,
      `Submission channel: ${cleanText(removalRequest.submission_channel)}`,
      `Recorded: ${cleanText(removalRequest.created_at)}`,
      ...formatEvidence(removalRequest.evidence),
    );
  }

  const report = `${lines.join("\n")}\n`;
  const filename = `${String(protectionCase.reference_number).replace(/[^a-zA-Z0-9_-]/g, "_")}-report.txt`;

  return new Response(report, {
    status: 200,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Content-Disposition": `attachment; filename="${filename}"`,
      "Cache-Control": "private, no-store, max-age=0",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
