import { ArrowLeft, BadgeCheck, Coins, FileText, Gavel, Scale } from "lucide-react";
import { CaseReceiptActions } from "@/components/courtroom/CaseReceiptActions";
import { sampleCase } from "@/lib/sample-data";

export default async function CasePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const courtCase = { ...sampleCase, id };
  const transcript = courtCase.transcript;
  const walletLabel = courtCase.evidence.resolvedFrom.ensName ?? `${courtCase.wallet.slice(0, 6)}...${courtCase.wallet.slice(-4)}`;

  return (
    <main className="min-h-screen bg-[#060a0f] p-4 text-[#f7f2e8] sm:p-6">
      <section className="court-shell mx-auto max-w-[1180px] overflow-hidden rounded-[9px]">
        <header className="grid gap-4 border-b border-[#1d2a32] bg-[#070d14]/98 p-5 lg:grid-cols-[1fr_auto] lg:items-center">
          <div>
            <a href="/" className="mb-4 inline-flex items-center gap-2 text-sm font-black text-[var(--cyan)]">
              <ArrowLeft className="h-4 w-4" />
              Back to court
            </a>
            <div className="flex items-center gap-3">
              <Gavel className="h-9 w-9 text-[var(--amber)]" />
              <div>
                <h1 className="text-3xl font-black sm:text-5xl">Case Receipt</h1>
                <p className="mt-1 font-mono text-sm text-[#a8b3b8]">{id}</p>
              </div>
            </div>
          </div>
          <div className="grid gap-3 text-sm">
            <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-1">
              <div className="court-control justify-start font-mono">{walletLabel}</div>
              <div className="court-control justify-start">
                <span className="h-2 w-2 rounded-full bg-[var(--green)]" />
                {courtCase.mode}
              </div>
            </div>
            <CaseReceiptActions caseId={id} />
          </div>
        </header>

        <div className="grid gap-4 p-5 lg:grid-cols-[1fr_320px]">
          <section className="grid gap-4">
            <div className="grid gap-4 sm:grid-cols-3">
              <ReceiptMetric label="Verdict" value={transcript?.verdict.toUpperCase() ?? "LLM REQUIRED"} tone="red" />
              <ReceiptMetric label="Jury vote" value={`${transcript?.juryVote.guilty ?? 0} / ${transcript?.juryVote.total ?? 0}`} tone="amber" />
              <ReceiptMetric label="Sentence" value="Redemption Swap" tone="green" />
            </div>

            <section className="court-panel overflow-hidden rounded-[8px]">
              <div className="grid gap-4 p-4 md:grid-cols-[1fr_180px] md:items-center">
                <div>
                  <h2 className="text-xl font-black uppercase">Court Record</h2>
                  <p className="mt-2 text-sm leading-6 text-[#c3cfca]">
                    This receipt serializes the trial artifacts: wallet evidence, LLM-validated charges, agent identities,
                    and the Uniswap sentence state. Demo/mock mode remains labeled here and does not stand in for sponsor proof.
                  </p>
                </div>
                <div className="rounded-[7px] border border-[var(--red)]/35 bg-[var(--red)]/10 p-4 text-center shadow-[0_0_28px_rgba(255,91,87,0.1)]">
                  <div className="text-[10px] font-black uppercase tracking-[0.16em] text-[var(--red)]">Stamped</div>
                  <div className="mt-1 rotate-[-3deg] text-3xl font-black uppercase text-[var(--red)]">
                    {transcript?.verdict ?? "pending"}
                  </div>
                  <div className="mt-2 font-mono text-[11px] text-[#ffd5d3]">{formatReceiptDate(courtCase.createdAt)}</div>
                </div>
              </div>
            </section>

            <section className="court-panel rounded-[8px] p-4">
              <h2 className="flex items-center gap-2 text-xl font-black uppercase">
                <Scale className="h-5 w-5 text-[var(--amber)]" />
                Charges Sustained
              </h2>
              <div className="mt-4 grid gap-3">
                {transcript?.charges.map((charge) => (
                  <article key={charge.id} className="rounded-[7px] border border-[var(--red)]/35 bg-[var(--red)]/8 p-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <h3 className="text-lg font-black text-[var(--red)]">{charge.title}</h3>
                      <span className="rounded-[5px] bg-black/25 px-2 py-1 text-xs font-black uppercase text-[#c3cfca]">
                        {charge.severity}
                      </span>
                    </div>
                    <p className="mt-2 text-sm leading-6 text-[#dce6e8]">{charge.explanation}</p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {charge.evidenceIds.map((evidenceId) => (
                        <span key={evidenceId} className="rounded-[5px] border border-white/10 bg-black/20 px-2 py-1 font-mono text-[11px] text-[#a8b3b8]">
                          {evidenceId}
                        </span>
                      ))}
                    </div>
                  </article>
                ))}
              </div>
            </section>

            <section className="court-panel rounded-[8px] p-4">
              <h2 className="flex items-center gap-2 text-xl font-black uppercase">
                <FileText className="h-5 w-5 text-[var(--cyan)]" />
                Evidence Cited
              </h2>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {courtCase.evidence.evidence.map((item) => (
                  <article key={item.id} className="rounded-[7px] border border-white/10 bg-black/20 p-3">
                    <div className="text-sm font-black uppercase text-[#f7f2e8]">{item.title}</div>
                    <p className="mt-1 text-sm leading-5 text-[#c3cfca]">{item.summary}</p>
                    <div className="mt-2 flex justify-between gap-3 text-xs">
                      <span className="font-black text-[var(--red)]">
                        {typeof item.amountUsd === "number" ? formatUsd(item.amountUsd) : item.confidence}
                      </span>
                      <span className="font-mono text-[#8f9aa3]">{item.txHash ?? item.source}</span>
                    </div>
                  </article>
                ))}
              </div>
            </section>
          </section>

          <aside className="grid content-start gap-4">
            <section className="court-panel rounded-[8px] p-4">
              <h2 className="flex items-center gap-2 text-lg font-black uppercase text-[var(--green)]">
                <Coins className="h-5 w-5" />
                Redemption
              </h2>
              <div className="mt-4 rounded-[7px] border border-[var(--amber)]/35 bg-[var(--amber)]/10 p-4">
                <div className="text-xs text-[#c3cfca]">Damages payable to</div>
                <a
                  className="mt-1 block truncate font-mono text-xl font-black text-[var(--amber)] underline decoration-[var(--amber)]/25 underline-offset-4"
                  href={`https://app.ens.domains/${courtCase.damagesRecipient.ensName}`}
                  rel="noreferrer"
                  target="_blank"
                >
                  {courtCase.damagesRecipient.ensName}
                </a>
                <div className="mt-1 truncate text-xs text-[#a8b3b8]">
                  {courtCase.damagesRecipient.address ?? courtCase.damagesRecipient.status}
                </div>
              </div>
              <div className="mt-4 rounded-[7px] border border-[var(--green)]/40 bg-[var(--green)]/10 p-4">
                <div className="text-xs text-[#c3cfca]">Swap</div>
                <div className="mt-1 text-3xl font-black">{courtCase.quote?.amountIn ?? "setup required"}</div>
                <div className="mt-1 text-sm text-[#c3cfca]">for {courtCase.quote?.amountOut ?? courtCase.quote?.tokenOut ?? "quote"}</div>
              </div>
              <p className="mt-3 text-xs leading-5 text-[#a8b3b8]">
                {courtCase.quote?.mode === "demo/mock"
                  ? "Demo quote only. A live Uniswap quote plus wallet signature is required for sponsor proof."
                  : courtCase.quote?.status === "quoted"
                    ? "Live quote ready. Wallet signature required before any transaction is sent."
                  : courtCase.quote?.unavailableReason ?? "No fake quote or tx hash generated."}
              </p>
            </section>

            <section className="court-panel rounded-[8px] p-4">
              <h2 className="flex items-center gap-2 text-lg font-black uppercase">
                <BadgeCheck className="h-5 w-5 text-[var(--cyan)]" />
                Sponsor Proof
              </h2>
              <div className="mt-4 grid gap-2 text-sm">
                <ProofRow label="ENS agents" value={`${courtCase.agents.length} configured`} />
                <ProofRow label="Damages ENS" value={courtCase.damagesRecipient.ensName} />
                <ProofRow label="Uniswap" value={uniswapProofLabel(courtCase.quote)} />
                <ProofRow label="BigQuery" value="setup-required until credentials" />
                <ProofRow label="LLM court" value={transcript ? "trial JSON validated" : "unavailable"} />
                <ProofRow label="Transaction ID" value={courtCase.txHash ?? "none in demo/mock mode"} />
              </div>
            </section>
          </aside>
        </div>
      </section>
    </main>
  );
}

function ReceiptMetric({ label, value, tone }: { label: string; value: string; tone: "red" | "amber" | "green" }) {
  const color = tone === "red" ? "text-[var(--red)]" : tone === "amber" ? "text-[var(--amber)]" : "text-[var(--green)]";
  return (
    <div className="court-panel rounded-[8px] p-4">
      <div className="text-xs font-black uppercase tracking-[0.1em] text-[#8f9aa3]">{label}</div>
      <div className={`mt-2 text-2xl font-black ${color}`}>{value}</div>
    </div>
  );
}

function ProofRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-[6px] border border-white/10 bg-black/20 px-3 py-2">
      <span className="text-[#c3cfca]">{label}</span>
      <span className="text-right font-black text-[#f7f2e8]">{value}</span>
    </div>
  );
}

function formatUsd(value: number) {
  const sign = value < 0 ? "-" : "";
  return `${sign}$${Math.abs(value).toLocaleString(undefined, { maximumFractionDigits: 2, minimumFractionDigits: 2 })}`;
}

function formatReceiptDate(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.valueOf())) return value;
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}

function uniswapProofLabel(quote: typeof sampleCase.quote) {
  if (!quote) return "setup-required";
  if (quote.mode === "demo/mock") return "demo/mock quote";
  return quote.status;
}
