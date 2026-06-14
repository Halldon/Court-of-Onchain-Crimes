import { NextResponse } from "next/server";
import { inspectWalletEvidence } from "@/lib/wallet-evidence";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { address?: string };
    if (!body.address) {
      return NextResponse.json({ error: "ENS name or Ethereum address is required" }, { status: 400 });
    }
    const evidence = await inspectWalletEvidence(body.address);
    return NextResponse.json({ evidence });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Failed to inspect wallet." }, { status: 400 });
  }
}
