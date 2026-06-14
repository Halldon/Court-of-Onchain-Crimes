"use client";

import { useEffect, useState } from "react";
import { AlertTriangle, ExternalLink, Loader2, Scale } from "lucide-react";
import type { CourtCase } from "@/lib/types";
import { CourtroomExperience } from "@/components/courtroom/CourtroomExperience";
import { SAMPLE_WALLET, sampleCase } from "@/lib/sample-data";

type TrialResponse = {
  courtCase?: CourtCase;
  error?: string;
};

const trialSteps = [
  "Swearing in the wallet",
  "Reading onchain evidence",
  "Preparing ChatGPT-ready roast docket",
  "Validating cited exhibits",
  "Preparing the Uniswap sentence",
];

export function TrialForm() {
  const [address, setAddress] = useState("");
  const [courtCase, setCourtCase] = useState<CourtCase | undefined>(sampleCase);
  const [error, setError] = useState<string | undefined>();
  const [loading, setLoading] = useState(false);
  const [trialStepIndex, setTrialStepIndex] = useState(0);

  useEffect(() => {
    if (!loading) return undefined;
    setTrialStepIndex(0);
    const interval = window.setInterval(() => {
      setTrialStepIndex((current) => Math.min(current + 1, trialSteps.length - 1));
    }, 900);
    return () => window.clearInterval(interval);
  }, [loading]);

  async function submitTrial(nextAddress: string) {
    const trimmedAddress = nextAddress.trim();
    if (!trimmedAddress) {
      setError("Enter an ENS name or Ethereum address, or use the sample defendant.");
      return;
    }
    setLoading(true);
    setError(undefined);
    try {
      const response = await fetch("/api/trial/generate", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ address: trimmedAddress }),
      });
      const json = (await response.json()) as TrialResponse;
      if (!response.ok || !json.courtCase) {
        throw new Error(json.error ?? "Trial failed.");
      }
      setCourtCase(json.courtCase);
      setAddress(json.courtCase.evidence.resolvedFrom.ensName ?? json.courtCase.evidence.resolvedFrom.input ?? json.courtCase.wallet);
    } catch (trialError) {
      setError(trialError instanceof Error ? trialError.message : "Trial failed.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen">
      <section className="mx-auto max-w-[1760px] px-4 pb-4 pt-6 sm:px-6">
        <div className="court-shell grid gap-4 rounded-[8px] p-4 lg:grid-cols-[1fr_auto] lg:items-end">
          <div>
            <h1 className="text-3xl font-black sm:text-5xl">Put a wallet on trial</h1>
            <p className="mt-2 max-w-3xl text-[#c3cfca]">
              ChatGPT Apps is the LLM court path. This standalone preview can inspect evidence and Uniswap sentencing,
              but roasts and verdicts are authored by ChatGPT after the app is connected through MCP.
            </p>
            <a className="mt-3 inline-flex items-center gap-2 text-sm font-black text-[var(--cyan)]" href="/setup">
              Setup readiness
              <ExternalLink className="h-4 w-4" />
            </a>
          </div>
          <form
            className="grid gap-2 sm:grid-cols-[minmax(280px,420px)_auto_auto]"
            onSubmit={(event) => {
              event.preventDefault();
              void submitTrial(address);
            }}
          >
            <input
              className="min-h-12 rounded-[6px] border border-white/15 bg-black/25 px-4 font-mono text-sm outline-none ring-[var(--cyan)] transition focus:ring-2"
              placeholder="halldon.eth or 0x..."
              value={address}
              aria-label="ENS name or wallet address"
              onChange={(event) => setAddress(event.target.value)}
            />
            <button
              disabled={loading || !address.trim()}
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-[6px] bg-[var(--amber)] px-5 font-black text-[#1b1206] disabled:opacity-60"
            >
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Scale className="h-4 w-4" />}
              {loading ? "Calling court" : "Put on trial"}
            </button>
            <button
              type="button"
              className="min-h-12 rounded-[6px] border border-white/15 px-5 font-black"
              onClick={() => {
                setAddress(SAMPLE_WALLET);
                void submitTrial(SAMPLE_WALLET);
              }}
            >
              Sample defendant
            </button>
          </form>
        </div>
        {loading ? (
          <div className="mt-4 rounded-[7px] border border-[var(--cyan)]/28 bg-[var(--cyan)]/8 p-4" role="status" aria-live="polite">
            <div className="mb-3 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-sm font-black uppercase tracking-[0.08em] text-[var(--cyan)]">
                <Loader2 className="h-4 w-4 animate-spin" />
                Court in session
              </div>
              <span className="font-mono text-xs text-[#9daab5]">
                {trialStepIndex + 1}/{trialSteps.length}
              </span>
            </div>
            <div className="grid gap-2 sm:grid-cols-5">
              {trialSteps.map((step, index) => (
                <div
                  key={step}
                  className={`rounded-[6px] border px-3 py-2 text-xs font-black ${
                    index <= trialStepIndex
                      ? "border-[var(--cyan)]/35 bg-[var(--cyan)]/12 text-[#e8fbff]"
                      : "border-white/10 bg-black/18 text-[#8f9aa3]"
                  }`}
                >
                  {step}
                </div>
              ))}
            </div>
          </div>
        ) : null}
        {error ? (
          <div className="mt-4 flex items-start gap-3 rounded-[6px] border border-[var(--red)]/50 bg-[var(--red)]/10 p-4 text-[var(--red)]" role="alert">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" />
            <div>
              <div className="font-black">Objection sustained</div>
              <p className="mt-1 text-sm leading-6 text-[#ffd5d3]">{error}</p>
            </div>
          </div>
        ) : null}
      </section>
      <CourtroomExperience courtCase={courtCase} showWalletSubmission={false} />
    </div>
  );
}
