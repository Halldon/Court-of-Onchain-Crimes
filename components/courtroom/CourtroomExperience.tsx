"use client";

import { Component, useEffect, useState, type ReactNode } from "react";
import {
  AlertTriangle,
  Box,
  Coins,
  Fuel,
  Gavel,
  Loader2,
  MousePointerClick,
  Scale,
  Skull,
  Sparkles,
  TrendingUp,
  Volume2,
  VolumeX,
  WalletCards,
} from "lucide-react";
import type { CourtCase, RedemptionQuote, WalletEvidence, WalletEvidenceItem } from "@/lib/types";
import { sampleCase } from "@/lib/sample-data";
import { CourtroomScene } from "@/components/courtroom/CourtroomScene";

type CourtroomExperienceProps = {
  courtCase?: CourtCase;
  embedded?: boolean;
  showWalletSubmission?: boolean;
};

type TrialResponse = {
  courtCase?: CourtCase;
  error?: string;
};

export function CourtroomExperience({
  courtCase: initialCourtCase = sampleCase,
  embedded = false,
  showWalletSubmission = !embedded,
}: CourtroomExperienceProps) {
  const [courtCase, setCourtCase] = useState(initialCourtCase);
  const [walletInput, setWalletInput] = useState<string>(showWalletSubmission ? "" : defendantInput(initialCourtCase));
  const [trialLoading, setTrialLoading] = useState(false);
  const [trialNotice, setTrialNotice] = useState<string | undefined>();
  const transcript = courtCase.transcript;
  const evidence = courtCase.evidence.evidence;
  const walletLabel = defendantLabel(courtCase);
  const walletDetail = shortAddress(courtCase.wallet);
  const guilty = transcript?.juryVote.guilty ?? 8;
  const total = transcript?.juryVote.total ?? 11;
  const [hydrated, setHydrated] = useState(false);
  const [sceneReady, setSceneReady] = useState(false);
  const [webglSupported, setWebglSupported] = useState<boolean | undefined>();
  const selectedEvidence = evidence[0];

  useEffect(() => {
    setCourtCase(initialCourtCase);
    if (showWalletSubmission) setWalletInput("");
  }, [initialCourtCase, showWalletSubmission]);

  useEffect(() => {
    const canvas = document.createElement("canvas");
    const supportsWebgl = Boolean(canvas.getContext("webgl2") ?? canvas.getContext("webgl"));
    setWebglSupported(supportsWebgl);
    setHydrated(true);
  }, []);

  async function submitWalletTrial(nextWallet: string) {
    const trimmedWallet = nextWallet.trim();
    if (!trimmedWallet) {
      setTrialNotice("Enter an ENS name or Ethereum address.");
      return;
    }
    setTrialLoading(true);
    setTrialNotice(undefined);
    try {
      const response = await fetch("/api/trial/generate", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ address: trimmedWallet }),
      });
      const json = await readTrialResponse(response);
      if (!response.ok || !json.courtCase) {
        throw new Error(json.error ?? "Trial failed.");
      }
      setCourtCase(json.courtCase);
      setWalletInput(json.courtCase.evidence.resolvedFrom.ensName ?? json.courtCase.evidence.resolvedFrom.input ?? json.courtCase.wallet);
      setTrialNotice(
        json.courtCase.evidence.resolvedFrom.kind === "ens"
          ? `Resolved ${json.courtCase.evidence.resolvedFrom.ensName} and updated the docket.`
          : "Wallet docket updated.",
      );
    } catch (trialError) {
      setTrialNotice(trialError instanceof Error ? trialError.message : "Trial failed.");
    } finally {
      setTrialLoading(false);
    }
  }

  return (
    <main
      className={embedded ? "min-h-screen bg-[#060a0f] p-1.5 text-[#f7f2e8]" : "min-h-screen bg-[#060a0f] p-1.5 text-[#f7f2e8]"}
      data-court-hydrated={hydrated ? "true" : "false"}
    >
      <section className="court-shell mx-auto grid min-h-[calc(100vh-12px)] max-w-[1368px] grid-rows-[auto_1fr_auto] overflow-hidden rounded-[8px] lg:h-[calc(100vh-12px)] lg:min-h-0">
        <TopBar
          showWalletSubmission={showWalletSubmission}
          trialLoading={trialLoading}
          trialNotice={trialNotice}
          walletInput={walletInput}
          walletLabel={walletLabel}
          walletDetail={walletDetail}
          onSubmitWalletTrial={submitWalletTrial}
          onWalletInputChange={setWalletInput}
        />

        <div className="grid min-h-0 grid-cols-1 overflow-hidden lg:grid-cols-[226px_minmax(0,1fr)_276px] xl:grid-cols-[246px_minmax(0,1fr)_286px] 2xl:grid-cols-[252px_minmax(0,1fr)_300px]">
          <EvidencePanel
            evidence={evidence}
            summary={courtCase.evidence.summary}
            selectedEvidenceId={selectedEvidence?.id}
          />
          <section
            id="courtroom-stage"
            className="court-stage relative order-1 min-h-[520px] overflow-hidden border-y border-[#1d2a32] bg-[#120c07] lg:order-none lg:min-h-0 lg:border-x lg:border-y-0"
          >
            {webglSupported === undefined ? (
              <SceneLoadingOverlay />
            ) : webglSupported ? (
              <SceneErrorBoundary fallback={<SceneFallback courtCase={courtCase} selectedEvidence={selectedEvidence} />}>
                <CourtroomScene courtCase={courtCase} selectedEvidenceId={selectedEvidence?.id} onReady={() => setSceneReady(true)} />
              </SceneErrorBoundary>
            ) : (
              <SceneFallback courtCase={courtCase} selectedEvidence={selectedEvidence} />
            )}
            {webglSupported === true && !sceneReady ? <SceneLoadingOverlay /> : null}
            {webglSupported ? (
              <SceneHolograms courtCase={courtCase} guilty={guilty} total={total} walletLabel={walletLabel} selectedEvidence={selectedEvidence} />
            ) : null}
            {courtCase.mode === "demo/mock" ? (
              <div className="absolute left-3 top-3 z-20 rounded-[4px] border border-[var(--cyan)]/35 bg-[#061014]/70 px-2 py-1 text-[9px] font-black uppercase tracking-[0.16em] text-[var(--cyan)]/90 shadow-[0_0_14px_rgba(77,231,255,0.12)]">
                demo/mock mode
              </div>
            ) : null}
          </section>
          <VerdictPanel courtCase={courtCase} guilty={guilty} total={total} selectedEvidence={selectedEvidence} />
        </div>

        <BottomHud />
      </section>
    </main>
  );
}

async function readTrialResponse(response: Response): Promise<TrialResponse> {
  const contentType = response.headers.get("content-type") ?? "";
  if (contentType.includes("application/json")) {
    return (await response.json()) as TrialResponse;
  }

  const text = await response.text();
  return {
    error: text.trim() ? "Trial server returned a non-JSON error. Refresh the demo server and try again." : "Trial server returned an empty response.",
  };
}

function TopBar({
  showWalletSubmission,
  trialLoading,
  trialNotice,
  walletInput,
  walletLabel,
  walletDetail,
  onSubmitWalletTrial,
  onWalletInputChange,
}: {
  showWalletSubmission: boolean;
  trialLoading: boolean;
  trialNotice?: string;
  walletInput: string;
  walletLabel: string;
  walletDetail: string;
  onSubmitWalletTrial: (wallet: string) => Promise<void>;
  onWalletInputChange: (wallet: string) => void;
}) {
  return (
    <header className="grid gap-2 border-b border-[#5b3a1a] bg-[linear-gradient(180deg,rgba(65,44,22,0.98),rgba(11,13,15,0.98))] px-3 py-1.5 shadow-[0_14px_30px_rgba(0,0,0,0.28)] lg:grid-cols-[minmax(280px,1fr)_minmax(340px,540px)_minmax(210px,auto)] lg:items-center">
      <div className="flex min-w-0 items-center gap-3">
        <Gavel className="h-7 w-7 shrink-0 text-[var(--parchment-light)] drop-shadow-[0_0_8px_rgba(246,185,54,0.28)]" />
        <h1 className="shrink-0 text-2xl font-black tracking-normal">Wallet Court</h1>
        <div className="hidden h-7 w-px bg-white/12 sm:block" />
        <p className="hidden truncate text-xs font-black text-[var(--amber)] xl:block">
          Your wallet is guilty until proven profitable
        </p>
      </div>

      {showWalletSubmission ? (
        <form
          className="grid gap-1 sm:grid-cols-[minmax(0,1fr)_auto]"
          onSubmit={(event) => {
            event.preventDefault();
            void onSubmitWalletTrial(walletInput);
          }}
        >
          <label className="grid gap-1">
            <span className="text-[9px] font-black uppercase tracking-[0.14em] text-[#f2dfad]">ENS or wallet address</span>
            <input
              aria-label="ENS name or wallet address"
              className="min-h-9 rounded-[4px] border border-[#7d552b]/75 bg-[#0b0d0f]/72 px-3 font-mono text-xs font-black text-[#f7f2e8] outline-none ring-[var(--cyan)]/0 transition placeholder:text-[#9daab5] focus:ring-2"
              disabled={trialLoading}
              onChange={(event) => onWalletInputChange(event.target.value)}
              placeholder="halldon.eth or 0x..."
              value={walletInput}
            />
          </label>
          <button
            className="inline-flex min-h-9 items-center justify-center gap-2 self-end rounded-[4px] border border-[#3f2c13] bg-[linear-gradient(180deg,#f4d57f,#c99430)] px-4 text-xs font-black text-[#1b1206] shadow-[inset_1px_1px_0_rgba(255,255,219,0.46),inset_-1px_-2px_0_rgba(76,43,19,0.38),0_2px_0_rgba(0,0,0,0.44)] disabled:cursor-wait disabled:opacity-70"
            disabled={trialLoading}
          >
            {trialLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Scale className="h-4 w-4" />}
            {trialLoading ? "Calling court" : "Put on trial"}
          </button>
          {trialNotice ? (
            <p className="min-h-4 text-[10px] font-black uppercase tracking-[0.08em] text-[#f2dfad] sm:col-span-2" role="status">
              {trialNotice}
            </p>
          ) : null}
        </form>
      ) : (
        <div className="court-bevel flex min-h-9 items-center justify-center rounded-[4px] px-3 text-center text-[10px] font-black uppercase tracking-[0.12em] text-[#f2dfad]">
          Court record view
        </div>
      )}

      <div className="flex flex-wrap justify-start gap-2 lg:justify-end">
        <span className="court-control" title="Read-only demo network">
          <span className="h-2 w-2 rounded-full bg-[var(--green)] shadow-[0_0_12px_rgba(72,229,111,0.75)]" />
          Ethereum Mainnet
        </span>
        <span className="court-control font-mono" title="Current defendant">
          <WalletCards className="h-4 w-4 text-[#c7c3ff]" />
          {walletLabel}
          {walletDetail !== walletLabel ? <span className="hidden text-[#9daab5] xl:inline">{walletDetail}</span> : null}
        </span>
      </div>
    </header>
  );
}

function EvidencePanel({
  evidence,
  summary,
  selectedEvidenceId,
}: {
  evidence: WalletEvidenceItem[];
  summary: WalletEvidence["summary"];
  selectedEvidenceId?: string;
}) {
  return (
    <aside id="evidence-panel" className="order-2 min-h-0 border-r border-[#5b3a1a] bg-[linear-gradient(180deg,rgba(48,32,16,0.96),rgba(8,13,16,0.96))] p-2 lg:order-none">
      <div className="court-bevel mb-2 flex items-center justify-between rounded-[4px] px-2 py-1">
        <h2 className="flex items-center gap-2 text-sm font-black uppercase tracking-[0.04em] text-[#f2dfad]">
          <Scale className="h-5 w-5 text-[#c99430]" />
          Evidence Exhibits
        </h2>
        <span className="text-[9px] font-black uppercase tracking-[0.12em] text-[#d8c18c]">Filed</span>
      </div>

      <div className="no-scrollbar flex flex-col gap-1.5 overflow-visible lg:max-h-[calc(100vh-134px)] lg:overflow-auto">
        {evidence.map((item) => {
          const tone = evidenceTone(item.category);
          return (
            <article
              key={item.id}
              data-selected={item.id === selectedEvidenceId ? "true" : "false"}
              className={`case-file-card grid min-h-[76px] grid-cols-[40px_minmax(0,1fr)] overflow-hidden rounded-[4px] border text-left ${tone.border} ${tone.shadow} ${
                item.id === selectedEvidenceId ? "ring-1 ring-[#f2dfad]/60" : "opacity-85"
              }`}
            >
              <div className={`flex items-center justify-center border-r border-black/35 ${tone.bg}`}>{evidenceIcon(item.category)}</div>
              <div className="min-w-0 px-2.5 py-1.5">
                <div className={`text-[12px] font-black uppercase leading-tight ${tone.text}`}>{item.title}</div>
                <p className="mt-0.5 line-clamp-2 text-[10.5px] font-semibold leading-[1.35] text-[#c7d1d6]">
                  {compactSummary(item)}
                </p>
                <div className="mt-0.5 flex items-end justify-between gap-2">
                  <div>
                    <div className={`text-[17px] font-black leading-none ${item.amountUsd && item.amountUsd < 0 ? tone.amount : "text-[var(--cyan)]"}`}>
                      {evidenceValueLabel(item)}
                    </div>
                    <div className="mt-0.5 text-[10px] font-bold uppercase tracking-[0.02em] text-[#9daab5]">{evidenceMeta(item, summary)}</div>
                  </div>
                  <span className="shrink-0 text-right text-[10px] text-[#9daab5]">{evidenceDateLabel(item)}</span>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </aside>
  );
}

function SceneHolograms({
  courtCase,
  guilty,
  total,
  walletLabel,
  selectedEvidence,
}: {
  courtCase: CourtCase;
  guilty: number;
  total: number;
  walletLabel: string;
  selectedEvidence?: WalletEvidenceItem;
}) {
  const transcript = courtCase.transcript;
  const verdictLabel = (transcript?.verdict ?? "pending").toUpperCase();
  const firstLoss = selectedEvidence?.amountUsd ?? courtCase.evidence.evidence[0]?.amountUsd;
  const hasLimitedEvidence = courtCase.evidence.status !== "complete" || courtCase.evidence.evidence.some((item) => item.category === "unknown");
  const evidenceStatusCards = courtCase.mode === "demo/mock"
    ? [
        ["BOUGHT HIGH", "$3,672"],
        ["SOLD LOW", "$1,829"],
        ["LOSS", typeof firstLoss === "number" ? formatUsd(firstLoss) : "FILED"],
      ]
    : hasLimitedEvidence
    ? [
        ["LIMITED DATA", "DEMO-SAFE"],
        ["INDEXER", "PENDING"],
        ["SCAN", "FALLBACK"],
      ]
    : [
        ["EXHIBIT", selectedEvidence?.title.toUpperCase() ?? "EVIDENCE"],
        ["VALUE", typeof firstLoss === "number" ? formatUsd(firstLoss) : "FILED"],
        ["TX COUNT", courtCase.evidence.summary.transactionCount?.toLocaleString() ?? "LIVE"],
      ];
  return (
    <div className="pointer-events-none absolute inset-0 z-10 hidden lg:block">
      <div className="holo holo-cyan absolute left-[6%] top-[8%] w-[130px] rotate-[-5deg]">
        <div className="text-lg">ONCHAIN</div>
        <div className="text-lg">EVIDENCE</div>
        <Box className="mx-auto mt-2.5 h-8 w-8" />
      </div>

      <div className="absolute left-[15%] top-[36%] grid w-[112px] gap-1.5 rotate-[-8deg]">
        {evidenceStatusCards.map(([title, value]) => (
          <MiniHolo key={title} tone="red" title={title} value={value} />
        ))}
      </div>

      <div className="holo holo-pink absolute right-[8%] top-[7%] w-[152px] rotate-[4deg]">
        <div>JURY</div>
        <div>VERDICT</div>
        <div className="mt-3 text-2xl">{guilty} / {total}</div>
        <div className="text-xl leading-none tracking-normal">{verdictLabel}</div>
      </div>

      <div className="holo holo-cyan absolute bottom-[36%] left-[48%] w-[116px] rotate-[6deg]">
        <div>{walletLabel}</div>
        <div className="text-[11px] normal-case tracking-normal">
          {courtCase.evidence.resolvedFrom.kind === "ens" ? "ENS defendant" : "Wallet address"}
        </div>
      </div>

      <div className="absolute right-[8%] top-[55%] grid w-[106px] gap-1.5 rotate-[-10deg]">
        <MiniHolo tone="green" title="EXHIBIT" value={selectedEvidence?.title ?? "Evidence"} />
        <MiniHolo tone="green" title="CONFIDENCE" value={selectedEvidence?.confidence ?? "high"} />
        <MiniHolo tone="green" title="SENTENCE" value="ONE SWAP" />
      </div>
    </div>
  );
}

function MiniHolo({ tone, title, value }: { tone: "red" | "green"; title: string; value: string }) {
  return (
    <div className={tone === "red" ? "holo-mini holo-red" : "holo-mini holo-green"}>
      <div>{title}</div>
      <strong>{value}</strong>
    </div>
  );
}

class SceneErrorBoundary extends Component<{ children: ReactNode; fallback: ReactNode }, { hasError: boolean }> {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

function SceneLoadingOverlay() {
  return (
    <div className="pointer-events-none absolute inset-0 z-30 grid place-items-center bg-[#120c07]/72 backdrop-blur-[1px]">
      <div className="rounded-[7px] border border-[var(--cyan)]/28 bg-[#061014]/82 px-4 py-3 text-center shadow-[0_0_24px_rgba(77,231,255,0.18)]">
        <div className="mx-auto mb-2 h-8 w-8 animate-pulse rounded-[4px] border border-[var(--cyan)]/50 bg-[var(--cyan)]/12" />
        <p className="text-xs font-black uppercase tracking-[0.14em] text-[var(--cyan)]">Summoning voxel court</p>
      </div>
    </div>
  );
}

function SceneFallback({
  courtCase,
  selectedEvidence,
}: {
  courtCase: CourtCase;
  selectedEvidence?: WalletEvidenceItem;
}) {
  const transcript = courtCase.transcript;
  return (
    <div className="absolute inset-0 z-20 grid place-items-center bg-[#120c07] p-6">
      <div className="max-w-[520px] rounded-[8px] border border-[var(--amber)]/35 bg-[#070d14]/92 p-5 text-center shadow-[0_0_38px_rgba(246,185,54,0.12)]">
        <div className="mx-auto mb-4 grid h-20 w-20 place-items-center rounded-[7px] border border-[var(--amber)]/45 bg-[var(--amber)]/10">
          <Gavel className="h-10 w-10 text-[var(--amber)]" />
        </div>
        <h2 className="text-2xl font-black">3D courtroom unavailable</h2>
        <p className="mt-3 text-sm leading-6 text-[#c3cfca]">
          The court can still read the record. WebGL is disabled or unavailable in this browser, so the voxel scene has
          stepped aside for a transcript-first view.
        </p>
        <div className="mt-4 grid gap-2 rounded-[7px] border border-white/10 bg-black/24 p-3 text-left text-sm">
          <ProofRowCompact label="Wallet" value={defendantLabel(courtCase)} />
          <ProofRowCompact label="Focused exhibit" value={selectedEvidence?.title ?? "Evidence"} />
          <ProofRowCompact label="Verdict" value={transcript?.verdict ?? "LLM required"} />
        </div>
      </div>
    </div>
  );
}

function ProofRowCompact({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-[6px] border border-white/10 bg-black/22 px-3 py-2">
      <span className="text-[#9daab5]">{label}</span>
      <span className="min-w-0 truncate text-right font-mono font-black text-[#f7f2e8]">{value}</span>
    </div>
  );
}

function VerdictPanel({
  courtCase,
  guilty,
  total,
  selectedEvidence,
}: {
  courtCase: CourtCase;
  guilty: number;
  total: number;
  selectedEvidence?: WalletEvidenceItem;
}) {
  const transcript = courtCase.transcript;
  const quote = courtCase.quote;
  const damagesRecipient = courtCase.damagesRecipient;
  const swapStatus = readableSwapStatus(quote);
  return (
    <aside id="verdict-panel" className="order-3 grid min-h-0 grid-rows-[minmax(0,1fr)_auto] gap-2 overflow-hidden border-l border-[#5b3a1a] bg-[linear-gradient(180deg,rgba(48,32,16,0.96),rgba(8,13,16,0.96))] p-2 lg:order-none">
      <section className="parchment-panel min-h-0 rounded-[4px] p-3">
        <div className="relative z-10 mb-2 grid grid-cols-[1fr_auto] items-start gap-3">
          <div>
            <p className="official-label">Court Record</p>
            <h2 className="font-serif text-[1.08rem] font-black leading-tight text-[#2b190d]">{transcriptTitle(courtCase)}</h2>
            <p className="mt-0.5 text-[10px] font-bold uppercase tracking-[0.08em] text-[#7d552b]">
              Docket {courtCase.id}
            </p>
          </div>
          <div className="official-stamp px-2 py-1 text-[10px] font-black">
            {transcript?.verdict ?? "pending"}
            <span className="mt-1 block text-[8px]">{guilty}/{total} jury</span>
          </div>
        </div>

        <div className="relative z-10 h-full min-h-[244px] overflow-hidden rounded-[3px] border border-[#7d552b]/45 bg-[#f2dfad]/34 px-3 py-2.5 text-[11px] leading-[1.45] text-[#2b190d] shadow-[inset_0_0_18px_rgba(76,43,19,0.16)]">
          {transcript ? (
            <>
              <div className="official-row flex items-start justify-between gap-3 border-t-0 pt-0">
                <span className="official-label">Defendant</span>
                <span className="text-right font-mono font-black">Analyzing {defendantLabel(courtCase)}</span>
              </div>
              <div className="official-row grid grid-cols-2 gap-2 text-[10px] font-bold uppercase tracking-[0.04em] text-[#5d3918]">
                <span>Scanning onchain history</span>
                <span>Evaluating trades</span>
                <span>Checking token health</span>
                <span>Calculating damages</span>
              </div>
              <div className="official-row">
                <span className="official-label">Exhibit in focus</span>
                <p className="mt-1 font-serif text-sm font-black text-[#17333a]">Exhibit in focus: {selectedEvidence?.title ?? "Evidence"}</p>
              </div>
              <div className="official-row">
                <span className="official-label">Witness Statement</span>
                <p className="mt-1 font-serif text-sm font-black">Witness: {witnessNote(selectedEvidence)}</p>
              </div>
              <div className="official-row">
                <span className="official-label">Charge Sustained</span>
                <p className="mt-1 font-serif text-sm font-black text-[#8f2218]">
                  Charge: {transcript.charges[0]?.title ?? "Portfolio Mischief"}
                </p>
              </div>
              <div className="official-row grid grid-cols-[1fr_auto] items-center gap-3">
                <div>
                  <span className="official-label">Jury Deliberation</span>
                  <p className="mt-1 font-black">{guilty} / {total} guilty</p>
                </div>
                <div className="official-stamp px-3 py-2 text-base font-black">{transcript.verdict.toUpperCase()}</div>
              </div>
              <div className="official-row">
                <span className="official-label">Recommendation</span>
                <p className="mt-1 font-serif text-sm font-black text-[#1f5b2a]">Recommendation: Mandatory redemption via Uniswap</p>
              </div>
              <p className="mt-2 border-t border-[#7d552b]/35 pt-2 text-center font-serif text-base font-black text-[#1f5b2a]">
                {courtClosingLine(courtCase)}
              </p>
            </>
          ) : (
            <>
              <p className="font-serif text-sm font-black">LLM court unavailable.</p>
              <p className="mt-2">Connect through ChatGPT Apps to let ChatGPT judge.</p>
              <p className="mt-2">Evidence inspection remains available.</p>
            </>
          )}
        </div>
      </section>

      <section className="parchment-panel rounded-[4px] p-3">
        <div className="relative z-10 flex items-center justify-between gap-3">
          <div>
            <p className="official-label">Order of Remediation</p>
            <h2 className="font-serif text-sm font-black uppercase leading-tight text-[#1f5b2a]">Sentence: One Redemption Swap</h2>
          </div>
          <Scale className="h-7 w-7 shrink-0 text-[#6b3e1d]" />
        </div>
        <p className="relative z-10 mt-2 rounded-[3px] border border-[#7d552b]/45 bg-[#f2dfad]/32 p-2.5 font-serif text-[12px] font-bold leading-[1.45] text-[#2b190d]">
          {transcript?.sentence ?? "The court cannot sentence without an LLM verdict, but the Uniswap quote path can still be inspected."}
        </p>
        <div className="relative z-10 mt-2.5 rounded-[3px] border border-[#7d552b]/45 bg-[#f2dfad]/32 p-2.5">
          <div className="official-label">Damages payable to</div>
          <div className="mt-1 block truncate font-mono text-sm font-black text-[#17333a]">
            {damagesRecipient.ensName}
          </div>
          <div className="mt-1 truncate text-[10px] font-bold text-[#5d3918]">
            {damagesRecipient.address ?? recipientStatusLabel(damagesRecipient.status)}
          </div>
        </div>
        <div className="swap-ledger relative z-10 mt-2.5 rounded-[3px] p-2.5">
          <div className="grid grid-cols-[1fr_26px_1fr] items-center gap-3">
            <div>
              <div className="official-label">You will swap</div>
              <div className="text-xl font-black text-[#2b190d]">{quote?.amountIn ?? "$245.31"}</div>
              <div className="text-[10px] font-bold text-[#5d3918]">of eligible assets</div>
            </div>
            <Coins className="h-5 w-5 text-[#1f5b2a]" />
            <div className="text-right">
              <div className="official-label">For</div>
              <div className="text-lg font-black text-[#2b190d]">{quote?.tokenOut ?? "ETH"}</div>
              <div className="text-[10px] font-bold text-[#5d3918]">{quote?.amountOut ?? "quote"}</div>
            </div>
          </div>
        </div>
        <p id="swap-status" className="relative z-10 mt-2.5 rounded-[3px] border border-[#7d552b]/35 bg-[#f2dfad]/28 px-2.5 py-2 text-center text-[10px] font-bold text-[#5d3918]" role="status">
          {swapStatus}
        </p>
      </section>
    </aside>
  );
}

function BottomHud() {
  const [soundOn, setSoundOn] = useState(true);
  return (
    <footer className="grid gap-2 border-t border-[#5b3a1a] bg-[linear-gradient(180deg,rgba(37,25,13,0.98),rgba(7,10,12,0.98))] p-1.5 text-[10.5px] text-[#d8c18c] lg:grid-cols-[1fr_auto]">
      <div className="court-bevel flex min-h-9 flex-wrap items-center justify-center gap-4 rounded-[4px] px-3 py-1.5">
        <span className="flex items-center gap-1.5"><MousePointerClick className="h-4 w-4" /> Drag to orbit</span>
        <span className="flex items-center gap-1.5"><WalletCards className="h-4 w-4" /> Scroll to zoom</span>
        <span className="hidden items-center gap-1.5 uppercase tracking-[0.1em] text-[#b99e64] md:flex">
          Submit a wallet to refresh the docket
        </span>
      </div>
      <button
        aria-label={soundOn ? "Mute ambient court audio" : "Unmute ambient court audio"}
        aria-pressed={soundOn}
        className="court-bevel grid min-h-9 w-10 place-items-center rounded-[4px] px-2 py-1.5 text-[#f2dfad]/75 transition hover:text-[#f2dfad] hover:brightness-110"
        title={soundOn ? "Mute ambient court audio" : "Unmute ambient court audio"}
        type="button"
        onClick={() => setSoundOn((current) => !current)}
      >
        {soundOn ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
      </button>
    </footer>
  );
}

function evidenceTone(category: WalletEvidenceItem["category"]) {
  switch (category) {
    case "failed_trade":
    case "bad_token_purchase":
      return {
        border: "border-[var(--red)]/55",
        bg: "bg-[var(--red)]/20",
        text: "text-[var(--red)]",
        amount: "text-[var(--red)]",
        shadow: "shadow-[0_0_18px_rgba(255,91,87,0.08)]",
      };
    case "gas":
      return {
        border: "border-[var(--amber)]/60",
        bg: "bg-[var(--amber)]/18",
        text: "text-[var(--amber)]",
        amount: "text-[var(--amber)]",
        shadow: "shadow-[0_0_18px_rgba(246,185,54,0.08)]",
      };
    case "dust":
      return {
        border: "border-[#435dff]/65",
        bg: "bg-[#435dff]/18",
        text: "text-[#6f7dff]",
        amount: "text-[#6f7dff]",
        shadow: "shadow-[0_0_18px_rgba(67,93,255,0.1)]",
      };
    default:
      return {
        border: "border-purple-400/55",
        bg: "bg-purple-500/18",
        text: "text-purple-300",
        amount: "text-purple-300",
        shadow: "shadow-[0_0_18px_rgba(192,132,252,0.1)]",
      };
  }
}

function evidenceIcon(category: WalletEvidenceItem["category"]) {
  if (category === "failed_trade") return <Skull className="h-6 w-6 text-[var(--red)]" />;
  if (category === "bad_token_purchase") return <Coins className="h-6 w-6 text-[var(--red)]" />;
  if (category === "gas") return <Fuel className="h-6 w-6 text-[var(--amber)]" />;
  if (category === "dust") return <Sparkles className="h-6 w-6 text-[#6f7dff]" />;
  if (category === "missed_opportunity") return <TrendingUp className="h-6 w-6 text-purple-300" />;
  return <AlertTriangle className="h-6 w-6 text-[var(--red)]" />;
}

function compactSummary(item: WalletEvidenceItem) {
  if (item.category === "failed_trade") return "Bought High, Sold Low";
  if (item.category === "bad_token_purchase") return item.tokenSymbol ? `Zombie Inu (${item.tokenSymbol})` : "Token purchase gone cold";
  if (item.category === "gas") return "Total Gas Spent";
  if (item.category === "dust") return "Dust Balance";
  if (item.category === "unknown") return "Demo-safe scan";
  return item.summary;
}

function witnessNote(item?: WalletEvidenceItem) {
  if (!item) return "Evidence selected.";
  if (item.category === "failed_trade") return "Bought high, sold low.";
  if (item.category === "bad_token_purchase") return `${item.tokenSymbol ?? "Token"} became lunch money.`;
  if (item.category === "gas") return "Gas budget entered the chat.";
  if (item.category === "dust") return "Dust collection confirmed.";
  if (item.category === "missed_opportunity") return "Opportunity objected.";
  return item.summary;
}

function evidenceMeta(item: WalletEvidenceItem, summary: WalletEvidence["summary"]) {
  if (item.category === "failed_trade") return `ETH -> ${item.tokenSymbol ?? "UNKNOWN"}`;
  if (item.category === "bad_token_purchase") return `99.9B ${item.tokenSymbol ?? "TOKEN"}`;
  if (item.category === "gas") return summary.transactionCount ? `${summary.transactionCount.toLocaleString()} Transactions` : "Tx Count";
  if (item.category === "dust") return summary.tokenCount ? `${summary.tokenCount.toLocaleString()} Tokens` : "Token Balance";
  if (item.category === "missed_opportunity") return "Opportunity Cost";
  if (item.category === "unknown") return "Setup-limited";
  return item.confidence;
}

function evidenceValueLabel(item: WalletEvidenceItem) {
  if (typeof item.amountUsd === "number") return formatUsd(item.amountUsd);
  if (item.category === "unknown") return "limited";
  return item.confidence;
}

function readableSwapStatus(quote?: RedemptionQuote) {
  if (quote?.mode === "demo/mock") return "Demo quote only. Add a Uniswap API key and wallet signature for sponsor proof.";
  if (quote?.status === "quoted") return "Live quote ready. Wallet signature is required before any transaction is sent.";
  if (quote?.status === "setup-required") return "Demo-safe route shown. Add a Uniswap API key for live quote execution.";
  if (quote?.status === "unavailable") return "Route could not be quoted live; the redemption path remains visible for demo review.";
  return "No fake quote or tx hash is generated.";
}

function shortDate(value?: string) {
  if (!value) return undefined;
  const date = new Date(`${value}T00:00:00Z`);
  if (Number.isNaN(date.valueOf())) return value;
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });
}

function evidenceDateLabel(item: WalletEvidenceItem) {
  if (item.category === "gas") return "All Time";
  if (item.category === "dust") return "Current";
  if (item.category === "unknown") return "Demo-safe";
  return shortDate(item.occurredAt) ?? item.source;
}

function formatUsd(value: number) {
  const sign = value < 0 ? "-" : "";
  return `${sign}$${Math.abs(value).toLocaleString(undefined, { maximumFractionDigits: 2, minimumFractionDigits: 2 })}`;
}

function recipientStatusLabel(status: string) {
  if (status === "resolved") return "ENS resolved";
  if (status === "configured-unresolved") return "ENS configured";
  return "ENS setup needed";
}

function shortAddress(address: string) {
  if (address.length <= 13) return address;
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
}

function defendantLabel(courtCase: CourtCase) {
  return courtCase.evidence.resolvedFrom.kind === "ens" && courtCase.evidence.resolvedFrom.ensName
    ? courtCase.evidence.resolvedFrom.ensName
    : shortAddress(courtCase.wallet);
}

function defendantInput(courtCase: CourtCase) {
  return courtCase.evidence.resolvedFrom.ensName ?? courtCase.evidence.resolvedFrom.input ?? courtCase.wallet;
}

function transcriptTitle(courtCase: CourtCase) {
  if (courtCase.transcriptSource === "chatgpt") return "AI Verdict Transcript";
  if (courtCase.transcriptSource === "sample") return "Sample Verdict Transcript";
  return "Docket Preview";
}

function courtClosingLine(courtCase: CourtCase) {
  if (courtCase.transcriptSource === "chatgpt") return "The court has spoken";
  if (courtCase.transcriptSource === "sample") return "Sample court has spoken";
  return "Preview docket prepared";
}
