import { NextResponse } from "next/server";
import { getUniswapQuote } from "@/lib/uniswap";
import { inspectWalletEvidence } from "@/lib/wallet-evidence";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { address?: string };
    if (!body.address) {
      return NextResponse.json({ error: "ENS name or Ethereum address is required" }, { status: 400 });
    }
    const evidence = await inspectWalletEvidence(body.address);
    const quote = await getUniswapQuote({ wallet: evidence.address, evidence });
    return NextResponse.json({ quote });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Quote failed." }, { status: 400 });
  }
}
