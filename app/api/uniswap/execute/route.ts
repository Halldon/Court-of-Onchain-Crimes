import { NextResponse } from "next/server";
import { prepareRedemptionSwapFromQuote } from "@/lib/uniswap";
import type { RedemptionQuote } from "@/lib/types";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const body = (await request.json()) as { quote?: RedemptionQuote };
  if (!body.quote) {
    return NextResponse.json({ error: "quote is required" }, { status: 400 });
  }
  const prepared = await prepareRedemptionSwapFromQuote(body.quote);
  return NextResponse.json({ prepared });
}
