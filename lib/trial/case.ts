import { getConfiguredDamagesRecipient } from "@/lib/ens/agents";
import type { CourtAgent, CourtCase, RedemptionQuote, TrialTranscript, WalletEvidence } from "@/lib/types";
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
    transcript: input.transcript,
    quote: input.quote,
  };
}
