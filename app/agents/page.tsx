import { BadgeCheck, Filter, Network } from "lucide-react";
import { resolveCourtAgents, resolveDamagesRecipient } from "@/lib/ens/agents";
import { queryAgentReputation } from "@/lib/google-bigquery";

export const dynamic = "force-dynamic";

export default async function AgentsPage() {
  const [agents, damagesRecipient] = await Promise.all([resolveCourtAgents(), resolveDamagesRecipient()]);
  const reputation = await queryAgentReputation(agents);
  const reputationById = new Map(reputation.map((row) => [row.agentId, row]));

  return (
    <main className="min-h-screen px-4 py-6 sm:px-6">
      <section className="mx-auto max-w-7xl">
        <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h1 className="text-4xl font-black sm:text-6xl">ENS Court Agents</h1>
            <p className="mt-3 max-w-3xl text-[#c3cfca]">
              Agent identity is part of the court record: each role resolves from ENS where credentials and names are configured.
            </p>
          </div>
          <div className="court-panel flex items-center gap-2 rounded-[6px] px-4 py-3 text-sm font-bold">
            <Filter className="h-4 w-4 text-[var(--cyan)]" /> Filters planned: role, x402, reputation, ENS
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {agents.map((agent) => {
            const row = reputationById.get(agent.id);
            return (
              <article key={agent.id} className="court-shell rounded-[8px] p-5">
                <div className="mb-4 flex items-start justify-between gap-4">
                  <div>
                    <div className="text-sm font-black uppercase text-[var(--amber)]">{agent.role}</div>
                    <h2 className="mt-1 text-2xl font-black">{agent.displayName}</h2>
                    <p className="mt-1 font-mono text-sm text-[var(--cyan)]">{agent.ensName}</p>
                  </div>
                  <div className="rounded-[6px] bg-white/10 px-3 py-2 text-center">
                    <div className="text-2xl font-black">{row?.reputationScore ?? agent.reputationScore}</div>
                    <div className="text-xs text-[#a8b3b8]">score</div>
                  </div>
                </div>
                <div className="space-y-2 text-sm text-[#c3cfca]">
                  <p className="flex items-center gap-2">
                    <Network className="h-4 w-4" />
                    {agent.status === "resolved" ? agent.address : agent.unavailableReason}
                  </p>
                  <p className="flex items-center gap-2">
                    <BadgeCheck className="h-4 w-4" />
                    x402 support: {agent.x402Support ? "yes" : "not configured"}
                  </p>
                  <p>BigQuery source: {row?.source ?? "setup-required"}</p>
                  {row?.unavailableReason ? <p className="text-[var(--amber)]">{row.unavailableReason}</p> : null}
                </div>
            </article>
          );
          })}
          <article className="court-shell rounded-[8px] p-5">
            <div className="mb-4 flex items-start justify-between gap-4">
              <div>
                <div className="text-sm font-black uppercase text-[var(--amber)]">damages</div>
                <h2 className="mt-1 text-2xl font-black">{damagesRecipient.displayName}</h2>
                <p className="mt-1 font-mono text-sm text-[var(--cyan)]">{damagesRecipient.ensName}</p>
              </div>
              <div className="rounded-[6px] bg-white/10 px-3 py-2 text-center">
                <div className="text-2xl font-black">{damagesRecipient.status === "resolved" ? "OK" : "ENS"}</div>
                <div className="text-xs text-[#a8b3b8]">payee</div>
              </div>
            </div>
            <div className="space-y-2 text-sm text-[#c3cfca]">
              <p className="flex items-center gap-2">
                <Network className="h-4 w-4" />
                {damagesRecipient.status === "resolved" ? damagesRecipient.address : damagesRecipient.unavailableReason}
              </p>
              <p className="flex items-center gap-2">
                <BadgeCheck className="h-4 w-4" />
                Purpose: {damagesRecipient.purpose}
              </p>
              <p>Source: {damagesRecipient.source}</p>
            </div>
          </article>
        </div>
      </section>
    </main>
  );
}
