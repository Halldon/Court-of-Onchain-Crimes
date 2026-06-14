import { NextResponse } from "next/server";
import { resolveCourtAgents } from "@/lib/ens/agents";

export const runtime = "nodejs";

export async function GET() {
  return NextResponse.json({ agents: await resolveCourtAgents() });
}
