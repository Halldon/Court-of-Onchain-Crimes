import { z } from "zod";
import type { TrialTranscript, WalletEvidence } from "@/lib/types";

export const walletCrimeSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  severity: z.enum(["misdemeanor", "felony", "civil-infraction"]),
  evidenceIds: z.array(z.string().min(1)).min(1),
  explanation: z.string().min(1),
});

export const trialTranscriptSchema = z.object({
  charges: z.array(walletCrimeSchema).min(1),
  prosecutorArgument: z.string().min(1),
  defenseArgument: z.string().min(1),
  judgeRoast: z.string().min(1),
  verdict: z.enum(["guilty", "mostly-guilty", "hung-jury", "redeemable"]),
  juryVote: z.object({
    guilty: z.number().int().min(0),
    total: z.number().int().min(1),
  }),
  sentence: z.string().min(1),
  evidenceIds: z.array(z.string().min(1)).min(1),
});

export function validateTrialTranscript(
  transcript: unknown,
  evidence: WalletEvidence,
): TrialTranscript {
  const parsed = trialTranscriptSchema.parse(transcript);
  const allowedEvidenceIds = new Set(evidence.evidence.map((item) => item.id));
  const referenced = new Set([
    ...parsed.evidenceIds,
    ...parsed.charges.flatMap((charge) => charge.evidenceIds),
  ]);

  const unknownEvidenceIds = [...referenced].filter((id) => !allowedEvidenceIds.has(id));
  if (unknownEvidenceIds.length > 0) {
    throw new Error(`Trial transcript referenced nonexistent evidence: ${unknownEvidenceIds.join(", ")}`);
  }

  if (parsed.juryVote.guilty > parsed.juryVote.total) {
    throw new Error("Jury guilty votes cannot exceed total jurors.");
  }

  return parsed;
}

export function buildTrialPrompt(evidence: WalletEvidence): string {
  return [
    "You are Wallet Court, a funny but evidence-bound onchain courtroom.",
    "Judge the wallet using only the evidence IDs and summaries below.",
    "You must be theatrical and witty, but not cruel, and you must not invent concrete trades, dates, prices, or tx hashes.",
    "Return JSON only matching this TypeScript shape:",
    "{ charges: Array<{id,title,severity,evidenceIds,explanation}>, prosecutorArgument, defenseArgument, judgeRoast, verdict, juryVote:{guilty,total}, sentence, evidenceIds }.",
    "",
    `Wallet: ${evidence.address}`,
    `Evidence:\n${evidence.evidence
      .map((item) => `- ${item.id}: ${item.title}; ${item.summary}; source=${item.source}; confidence=${item.confidence}`)
      .join("\n")}`,
  ].join("\n");
}
