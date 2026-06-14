import type { WalletCrime, WalletEvidence } from "@/lib/types";

export function scoreWalletCrimes(evidence: WalletEvidence): WalletCrime[] {
  const crimes: WalletCrime[] = [];
  const dustEvidence = evidence.evidence.filter((item) => item.category === "dust").map((item) => item.id);
  const gasEvidence = evidence.evidence.filter((item) => item.category === "gas").map((item) => item.id);
  const portfolioEvidence = evidence.evidence.filter((item) => item.category === "portfolio").map((item) => item.id);
  const badPurchaseEvidence = evidence.evidence
    .filter((item) => item.category === "bad_token_purchase" || item.category === "failed_trade")
    .map((item) => item.id);
  const stablecoinCount = evidence.summary.stablecoinCount ?? 0;

  if ((evidence.summary.dustCount ?? 0) >= 5 || dustEvidence.length > 0) {
    crimes.push({
      id: "dust_collector",
      title: "Dust Collector",
      severity: "civil-infraction",
      evidenceIds: dustEvidence,
      explanation: "The wallet is carrying enough tiny token positions to qualify as a junk drawer.",
    });
  }

  if (stablecoinCount === 0 && evidence.tokenBalances.length > 0) {
    crimes.push({
      id: "stablecoin_avoidance",
      title: "Stablecoin Avoidance",
      severity: "misdemeanor",
      evidenceIds: evidence.evidence.slice(0, 2).map((item) => item.id),
      explanation: "No stablecoin cushion was detected, which leaves the portfolio with main-character volatility.",
    });
  }

  if ((evidence.summary.transactionCount ?? 0) > 80 && gasEvidence.length > 0) {
    crimes.push({
      id: "gas_fee_victim",
      title: "Gas Fee Victim",
      severity: "misdemeanor",
      evidenceIds: gasEvidence,
      explanation: "The wallet appears to have paid for blockspace like it was bottle service.",
    });
  }

  if ((evidence.summary.tokenCount ?? evidence.tokenBalances.length) >= 12 || badPurchaseEvidence.length > 0) {
    crimes.push({
      id: "bagholder_first_degree",
      title: "Bagholder in the First Degree",
      severity: "felony",
      evidenceIds: [...new Set([...badPurchaseEvidence, ...dustEvidence, ...portfolioEvidence])],
      explanation: "The wallet contains signs of long-tail positions that may need financial archaeology.",
    });
  }

  return crimes;
}
