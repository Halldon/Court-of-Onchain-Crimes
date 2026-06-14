import { createPublicClient, http } from "viem";
import { mainnet } from "viem/chains";
import { getConfig } from "@/lib/config";
import type { CourtAgent, CourtAgentRole, DamagesRecipient } from "@/lib/types";

type AgentDefinition = {
  id: CourtAgentRole;
  displayName: string;
  envKey:
    | "AGENT_JUDGE_ENS"
    | "AGENT_PROSECUTOR_ENS"
    | "AGENT_DEFENSE_ENS"
    | "AGENT_WITNESS_ENS"
    | "AGENT_BAILIFF_ENS";
  x402Support: boolean;
  baseScore: number;
};

const AGENTS: AgentDefinition[] = [
  { id: "judge", displayName: "Honorable Halldon", envKey: "AGENT_JUDGE_ENS", x402Support: true, baseScore: 88 },
  { id: "prosecutor", displayName: "Gas Fee Counsel", envKey: "AGENT_PROSECUTOR_ENS", x402Support: true, baseScore: 83 },
  { id: "defense", displayName: "Copium Counsel", envKey: "AGENT_DEFENSE_ENS", x402Support: false, baseScore: 72 },
  { id: "witness", displayName: "Liquidity Witness", envKey: "AGENT_WITNESS_ENS", x402Support: true, baseScore: 79 },
  { id: "bailiff", displayName: "Swap Bailiff", envKey: "AGENT_BAILIFF_ENS", x402Support: true, baseScore: 80 },
];

const TEXT_KEYS = ["avatar", "description", "url", "com.twitter", "com.github", "x402"];

export function getConfiguredAgents(): CourtAgent[] {
  const config = getConfig();
  return AGENTS.map((agent) => {
    const ensName = config[agent.envKey];
    return {
      id: agent.id,
      role: agent.id,
      displayName: agent.displayName,
      ensName,
      x402Support: agent.x402Support,
      reputationScore: agent.baseScore,
      source: "setup-required",
      status: ensName ? "configured-unresolved" : "not-configured",
      textRecords: {},
      unavailableReason: ensName ? "ENS resolution has not been fetched yet." : `${agent.envKey} is not configured.`,
    };
  });
}

export function getConfiguredDamagesRecipient(): DamagesRecipient {
  const config = getConfig();
  const ensName = config.DAMAGES_PAYMENT_ENS;
  return {
    displayName: "Damages Payment Clerk",
    ensName,
    purpose: "Court-ordered damages and demo payment destination.",
    source: "setup-required",
    status: ensName ? "configured-unresolved" : "not-configured",
    unavailableReason: ensName ? "ENS resolution has not been fetched yet." : "DAMAGES_PAYMENT_ENS is not configured.",
    textRecords: {},
  };
}

export async function resolveCourtAgents(): Promise<CourtAgent[]> {
  const config = getConfig();
  const rpcUrl = config.ETHEREUM_RPC_URL;
  const configured = getConfiguredAgents();

  if (!rpcUrl) {
    return configured.map((agent) => ({
      ...agent,
      source: "setup-required",
      unavailableReason: "ETHEREUM_RPC_URL is required for live ENS resolution.",
    }));
  }

  const client = createPublicClient({ chain: mainnet, transport: http(rpcUrl) });

  return Promise.all(
    configured.map(async (agent) => {
      if (!agent.ensName) return agent;
      try {
        const name = agent.ensName;
        const [address, ...records] = await Promise.all([
          client.getEnsAddress({ name }),
          ...TEXT_KEYS.map(async (key) => [key, await client.getEnsText({ name, key }).catch(() => null)] as const),
        ]);
        const textRecords = Object.fromEntries(records.filter(([, value]) => Boolean(value))) as Record<string, string>;
        return {
          ...agent,
          address: address ?? undefined,
          avatarUrl: textRecords.avatar,
          description: textRecords.description,
          url: textRecords.url,
          x402Support: agent.x402Support || textRecords.x402 === "true",
          source: address ? "real" : "setup-required",
          status: address ? "resolved" : "configured-unresolved",
          unavailableReason: address ? undefined : `${agent.ensName} did not resolve to an address.`,
          textRecords,
        };
      } catch (error) {
        return {
          ...agent,
          source: "setup-required" as const,
          status: "configured-unresolved" as const,
          unavailableReason: error instanceof Error ? error.message : "ENS resolution failed.",
        };
      }
    }),
  );
}

export async function resolveDamagesRecipient(): Promise<DamagesRecipient> {
  const config = getConfig();
  const rpcUrl = config.ETHEREUM_RPC_URL;
  const recipient = getConfiguredDamagesRecipient();

  if (!rpcUrl) {
    return {
      ...recipient,
      source: "setup-required",
      unavailableReason: "ETHEREUM_RPC_URL is required for live ENS resolution.",
    };
  }

  if (!recipient.ensName) return recipient;

  const client = createPublicClient({ chain: mainnet, transport: http(rpcUrl) });
  try {
    const name = recipient.ensName;
    const [address, ...records] = await Promise.all([
      client.getEnsAddress({ name }),
      ...TEXT_KEYS.map(async (key) => [key, await client.getEnsText({ name, key }).catch(() => null)] as const),
    ]);
    const textRecords = Object.fromEntries(records.filter(([, value]) => Boolean(value))) as Record<string, string>;
    return {
      ...recipient,
      address: address ?? undefined,
      source: address ? "real" : "setup-required",
      status: address ? "resolved" : "configured-unresolved",
      unavailableReason: address ? undefined : `${recipient.ensName} did not resolve to an address.`,
      textRecords,
    };
  } catch (error) {
    return {
      ...recipient,
      source: "setup-required",
      status: "configured-unresolved",
      unavailableReason: error instanceof Error ? error.message : "ENS resolution failed.",
    };
  }
}
