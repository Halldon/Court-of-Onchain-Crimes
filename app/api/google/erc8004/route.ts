import { NextResponse } from "next/server";
import { resolveCourtAgents } from "@/lib/ens/agents";
import { queryAgentReputation } from "@/lib/google-bigquery";

export const runtime = "nodejs";

export async function GET() {
  const agents = await resolveCourtAgents();
  const reputation = await queryAgentReputation(agents);
  return NextResponse.json({ reputation });
}
