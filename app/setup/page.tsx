import { AlertTriangle, CheckCircle2, CircleDashed, ExternalLink, KeyRound, ShieldCheck } from "lucide-react";
import { getSetupReadiness, type ReadinessStatus } from "@/lib/readiness";

const loginTargets = [
  {
    name: "ChatGPT",
    href: "https://chatgpt.com/",
    purpose: "Connect Wallet Court in Developer Mode. ChatGPT supplies the LLM judgment through the user's ChatGPT session.",
    env: "HTTPS /mcp URL from ngrok, Cloudflare Tunnel, or hosted deploy.",
  },
  {
    name: "Uniswap Developer Dashboard",
    href: "https://developers.uniswap.org/dashboard",
    purpose: "Create the API key used for quote and swap transaction preparation.",
    env: "UNISWAP_API_KEY",
  },
  {
    name: "Google Cloud BigQuery",
    href: "https://console.cloud.google.com/bigquery",
    purpose: "Authorize BigQuery for ERC-8004 reputation and validation exploration.",
    env: "GOOGLE_CLOUD_PROJECT_ID, GOOGLE_APPLICATION_CREDENTIALS_JSON",
  },
  {
    name: "Alchemy Dashboard",
    href: "https://dashboard.alchemy.com/",
    purpose: "Create Ethereum mainnet RPC/API access for richer wallet evidence.",
    env: "ALCHEMY_API_KEY or ETHEREUM_RPC_URL",
  },
  {
    name: "ENS Manager",
    href: "https://app.ens.domains/",
    purpose: "Configure agent ENS names and text records.",
    env: "AGENT_JUDGE_ENS, AGENT_PROSECUTOR_ENS, AGENT_DEFENSE_ENS, AGENT_WITNESS_ENS, AGENT_BAILIFF_ENS",
  },
  {
    name: "Vercel",
    href: "https://vercel.com/dashboard",
    purpose: "Deploy the standalone preview and public demo.",
    env: "Project environment variables copied from .env.example.",
  },
  {
    name: "GitHub",
    href: "https://github.com/login",
    purpose: "Publish public repo for sponsor submission.",
    env: "No app env var.",
  },
];

export default function SetupPage() {
  const readiness = getSetupReadiness();
  return (
    <main className="min-h-screen bg-[#060a0f] p-4 text-[#f7f2e8] sm:p-6">
      <section className="court-shell mx-auto max-w-[1180px] overflow-hidden rounded-[9px]">
        <header className="border-b border-[#1d2a32] bg-[#070d14]/98 p-5">
          <div className="flex items-center gap-3">
            <KeyRound className="h-9 w-9 text-[var(--amber)]" />
            <div>
              <h1 className="text-3xl font-black sm:text-5xl">Wallet Court Demo Setup</h1>
              <p className="mt-2 max-w-3xl text-sm leading-6 text-[#c3cfca]">
                Log into these services, then paste sponsor keys into `.env.local` on this machine. OpenAI API keys are
                intentionally not part of this demo; LLM judgment happens through ChatGPT Apps. Do not paste private keys,
                seed phrases, passwords, or wallet recovery data into chat.
              </p>
            </div>
          </div>
        </header>

        <section className="border-b border-[#1d2a32] p-5">
          <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="text-2xl font-black">Demo Readiness</h2>
              <p className="mt-1 text-sm leading-6 text-[#c3cfca]">
                Sponsor-critical systems must show real paths or explicit setup-required states. This panel reads the
                current environment only; it never checks secrets into the app.
              </p>
            </div>
            <a href="/trial" className="court-control">
              Put wallet on trial
            </a>
          </div>
          <div className="grid gap-3 lg:grid-cols-5">
            {readiness.map((item) => (
              <article key={item.id} className="court-panel rounded-[8px] p-3">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="text-sm font-black uppercase tracking-[0.05em]">{item.label}</h3>
                  <ReadinessBadge status={item.status} />
                </div>
                <p className="mt-3 min-h-20 text-xs leading-5 text-[#c3cfca]">{item.detail}</p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {item.variables.slice(0, 3).map((variable) => (
                    <span key={variable} className="rounded-[5px] border border-white/10 bg-black/24 px-2 py-1 font-mono text-[10px] text-[#9daab5]">
                      {variable}
                    </span>
                  ))}
                  {item.variables.length > 3 ? (
                    <span className="rounded-[5px] border border-white/10 bg-black/24 px-2 py-1 font-mono text-[10px] text-[#9daab5]">
                      +{item.variables.length - 3}
                    </span>
                  ) : null}
                </div>
              </article>
            ))}
          </div>
        </section>

        <div className="grid gap-3 p-5 md:grid-cols-2">
          {loginTargets.map((target) => (
            <a
              key={target.href}
              href={target.href}
              target="_blank"
              rel="noreferrer"
              className="court-panel group flex min-h-44 flex-col justify-between rounded-[8px] p-4 transition hover:border-[var(--cyan)]/55 hover:bg-white/[0.045]"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <h2 className="text-xl font-black">{target.name}</h2>
                  <ExternalLink className="h-5 w-5 shrink-0 text-[#8f9aa3] transition group-hover:text-[var(--cyan)]" />
                </div>
                <p className="mt-3 text-sm leading-6 text-[#c3cfca]">{target.purpose}</p>
              </div>
              <div className="mt-4 rounded-[6px] border border-white/10 bg-black/22 p-3">
                <div className="mb-1 flex items-center gap-2 text-xs font-black uppercase tracking-[0.08em] text-[var(--green)]">
                  <ShieldCheck className="h-4 w-4" />
                  Unlocks
                </div>
                <p className="font-mono text-xs leading-5 text-[#dce6e8]">{target.env}</p>
              </div>
            </a>
          ))}
        </div>
      </section>
    </main>
  );
}

function ReadinessBadge({ status }: { status: ReadinessStatus }) {
  const badge = readinessBadge(status);
  return (
    <span className={`inline-flex items-center gap-1 rounded-[5px] border px-2 py-1 text-[10px] font-black uppercase ${badge.className}`}>
      {badge.icon}
      {badge.label}
    </span>
  );
}

function readinessBadge(status: ReadinessStatus) {
  if (status === "ready") {
    return {
      label: "ready",
      className: "border-[var(--green)]/35 bg-[var(--green)]/10 text-[var(--green)]",
      icon: <CheckCircle2 className="h-3.5 w-3.5" />,
    };
  }
  if (status === "blocked") {
    return {
      label: "blocked",
      className: "border-[var(--red)]/35 bg-[var(--red)]/10 text-[var(--red)]",
      icon: <AlertTriangle className="h-3.5 w-3.5" />,
    };
  }
  if (status === "manual") {
    return {
      label: "manual",
      className: "border-[var(--cyan)]/35 bg-[var(--cyan)]/10 text-[var(--cyan)]",
      icon: <CircleDashed className="h-3.5 w-3.5" />,
    };
  }
  return {
    label: "setup",
    className: "border-[var(--amber)]/35 bg-[var(--amber)]/10 text-[var(--amber)]",
    icon: <CircleDashed className="h-3.5 w-3.5" />,
  };
}
