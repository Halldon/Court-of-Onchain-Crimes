import { NextResponse } from "next/server";
import { resolveCourtAgents, resolveDamagesRecipient } from "@/lib/ens/agents";
import { getUniswapQuote } from "@/lib/uniswap";
import { sampleCase, SAMPLE_WALLET } from "@/lib/sample-data";
import { createCourtCase } from "@/lib/trial/case";
import { inspectWalletEvidence } from "@/lib/wallet-evidence";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { address?: string };
    if (!body.address) {
      return NextResponse.json({ error: "address is required" }, { status: 400 });
    }

    if (body.address.toLowerCase() === SAMPLE_WALLET.toLowerCase()) {
      return NextResponse.json({ courtCase: sampleCase });
    }

    const evidence = await inspectWalletEvidence(body.address);
    const [agents, damagesRecipient, quote] = await Promise.all([
      resolveCourtAgents(),
      resolveDamagesRecipient(),
      getUniswapQuote({ wallet: evidence.address, evidence }),
    ]);

    return NextResponse.json({
      courtCase: createCourtCase({
        wallet: evidence.address,
        evidence,
        agents,
        damagesRecipient,
        quote,
      }),
    });
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "LLM court unavailable. Evidence inspection remains available.",
      },
      { status: 503 },
    );
  }
}
