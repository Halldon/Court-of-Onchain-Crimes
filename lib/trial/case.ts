import { getConfiguredDamagesRecipient } from "@/lib/ens/agents";
import type { CourtAgent, CourtCase, RedemptionQuote, TrialTranscript, WalletEvidence, WalletEvidenceItem } from "@/lib/types";
import type { DamagesRecipient } from "@/lib/types";

export function createCourtCase(input: {
  wallet: `0x${string}`;
  evidence: WalletEvidence;
  agents: CourtAgent[];
  damagesRecipient?: DamagesRecipient;
  transcript?: TrialTranscript;
  quote?: RedemptionQuote;
}): CourtCase {
  return {
    id: `${input.wallet.slice(2, 10)}-${Date.now().toString(36)}`,
    wallet: input.wallet,
    createdAt: new Date().toISOString(),
    mode: input.evidence.mode,
    evidence: input.evidence,
    agents: input.agents,
    damagesRecipient: input.damagesRecipient ?? getConfiguredDamagesRecipient(),
    transcript: input.transcript ?? createDeterministicTranscript(input.evidence),
    transcriptSource: input.transcript ? "chatgpt" : "preview",
    quote: input.quote,
  };
}

function createDeterministicTranscript(evidence: WalletEvidence): TrialTranscript {
  const items = evidence.evidence.length > 0 ? evidence.evidence : [];
  const primary = items[0];
  const charges = buildCharges(items);
  const walletLabel = `${evidence.address.slice(0, 6)}...${evidence.address.slice(-4)}`;
  const hasLimitedData = evidence.status !== "complete" || primary?.category === "unknown";

  return {
    charges,
    prosecutorArgument: hasLimitedData
      ? `The prosecution admits the chain record for ${walletLabel} arrived wearing sunglasses, but limited data is itself suspicious in this courtroom.`
      : `The prosecution submits ${items.length} onchain exhibits and asks why this wallet treats portfolio hygiene like optional lore.`,
    defenseArgument: hasLimitedData
      ? "The defense argues the wallet is not guilty, merely under-indexed, and requests mercy from every RPC provider in the room."
      : "The defense claims these positions are long-term strategy. The court notes that hope is not a risk-management framework.",
    judgeRoast: hasLimitedData
      ? "This wallet left so little evidence that even the bailiff asked for an API key. Still, the court detects vibes and proceeds."
      : "I have seen cleaner ledgers on napkins. The court recommends immediate redemption before another token with a mascot appears.",
    verdict: hasLimitedData ? "redeemable" : "guilty",
    juryVote: hasLimitedData ? { guilty: 6, total: 11 } : { guilty: 8, total: 11 },
    sentence: hasLimitedData
      ? "Sentence: one symbolic redemption swap through Uniswap, with live integrations labeled when credentials are required."
      : "Sentence: one redemption swap through Uniswap, with symbolic damages payable to the court clerk before the next questionable ape derivative.",
    evidenceIds: items.map((item) => item.id),
  };
}

function buildCharges(items: WalletEvidenceItem[]): TrialTranscript["charges"] {
  if (items.length === 0 || items.every((item) => item.category === "unknown")) {
    return [
      {
        id: "charge_mysterious_wallet",
        title: "Suspiciously Quiet Wallet",
        severity: "civil-infraction",
        evidenceIds: items.map((item) => item.id),
        explanation: "The wallet produced limited readable evidence, so the court issues a light sentence and asks the demo operator to configure richer RPC/indexer data.",
      },
    ];
  }

  return items.slice(0, 3).map((item, index) => ({
    id: `charge_${item.category}_${index + 1}`,
    title: chargeTitle(item),
    severity: item.category === "failed_trade" || item.category === "bad_token_purchase" ? "felony" : "misdemeanor",
    evidenceIds: [item.id],
    explanation: item.summary,
  }));
}

function chargeTitle(item: WalletEvidenceItem) {
  if (item.category === "failed_trade") return "Bought High, Sold Low";
  if (item.category === "bad_token_purchase") return "Bagholder in the First Degree";
  if (item.category === "gas") return "Gas Fee Victimhood";
  if (item.category === "dust") return "Dust Collection Without A Permit";
  if (item.category === "portfolio") return "Portfolio Sprawl";
  if (item.category === "missed_opportunity") return "Opportunity Neglect";
  return "Suspiciously Quiet Wallet";
}
