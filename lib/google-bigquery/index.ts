import { BigQuery } from "@google-cloud/bigquery";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { getConfig } from "@/lib/config";
import type { CourtAgent, IntegrationMode } from "@/lib/types";

export type AgentReputationRow = {
  agentId: string;
  ensName: string;
  role: string;
  reputationScore: number;
  validationEventCount: number;
  reputationEventCount: number;
  x402Support: boolean;
  source: IntegrationMode;
  unavailableReason?: string;
};

export async function queryAgentReputation(agents: CourtAgent[]): Promise<AgentReputationRow[]> {
  const config = getConfig();
  const missing = [
    !config.GOOGLE_CLOUD_PROJECT_ID && "GOOGLE_CLOUD_PROJECT_ID",
    !config.ERC8004_IDENTITY_REGISTRY_ADDRESS && "ERC8004_IDENTITY_REGISTRY_ADDRESS",
    !config.ERC8004_REPUTATION_REGISTRY_ADDRESS && "ERC8004_REPUTATION_REGISTRY_ADDRESS",
    !config.ERC8004_VALIDATION_REGISTRY_ADDRESS && "ERC8004_VALIDATION_REGISTRY_ADDRESS",
  ].filter(Boolean);

  if (missing.length > 0) {
    return agents.map((agent) => ({
      agentId: agent.id,
      ensName: agent.ensName,
      role: agent.role,
      reputationScore: agent.reputationScore,
      validationEventCount: 0,
      reputationEventCount: 0,
      x402Support: agent.x402Support,
      source: "setup-required",
      unavailableReason: `Missing ${missing.join(", ")}. BigQuery result not fabricated.`,
    }));
  }

  try {
    const client = createBigQueryClient();
    const sql = await getErc8004Sql();
    const [rows] = await client.query({
      query: sql,
      params: {
        identityRegistry: config.ERC8004_IDENTITY_REGISTRY_ADDRESS?.toLowerCase(),
        reputationRegistry: config.ERC8004_REPUTATION_REGISTRY_ADDRESS?.toLowerCase(),
        validationRegistry: config.ERC8004_VALIDATION_REGISTRY_ADDRESS?.toLowerCase(),
      },
    });

    const eventCounts = new Map<string, { validation: number; reputation: number }>();
    for (const row of rows as Array<{ registry_address?: string; event_count?: number }>) {
      const registry = row.registry_address?.toLowerCase();
      if (!registry) continue;
      const existing = eventCounts.get(registry) ?? { validation: 0, reputation: 0 };
      if (registry === config.ERC8004_VALIDATION_REGISTRY_ADDRESS?.toLowerCase()) {
        existing.validation += Number(row.event_count ?? 0);
      }
      if (registry === config.ERC8004_REPUTATION_REGISTRY_ADDRESS?.toLowerCase()) {
        existing.reputation += Number(row.event_count ?? 0);
      }
      eventCounts.set(registry, existing);
    }

    const validationTotal = eventCounts.get(config.ERC8004_VALIDATION_REGISTRY_ADDRESS?.toLowerCase() ?? "")?.validation ?? 0;
    const reputationTotal = eventCounts.get(config.ERC8004_REPUTATION_REGISTRY_ADDRESS?.toLowerCase() ?? "")?.reputation ?? 0;

    return agents.map((agent) => ({
      agentId: agent.id,
      ensName: agent.ensName,
      role: agent.role,
      reputationScore: Math.min(100, agent.reputationScore + Math.min(12, validationTotal + reputationTotal)),
      validationEventCount: validationTotal,
      reputationEventCount: reputationTotal,
      x402Support: agent.x402Support,
      source: "real",
    }));
  } catch (error) {
    return agents.map((agent) => ({
      agentId: agent.id,
      ensName: agent.ensName,
      role: agent.role,
      reputationScore: agent.reputationScore,
      validationEventCount: 0,
      reputationEventCount: 0,
      x402Support: agent.x402Support,
      source: "setup-required",
      unavailableReason: error instanceof Error ? error.message : "BigQuery query failed.",
    }));
  }
}

function createBigQueryClient(): BigQuery {
  const config = getConfig();
  if (config.GOOGLE_APPLICATION_CREDENTIALS_JSON) {
    return new BigQuery({
      projectId: config.GOOGLE_CLOUD_PROJECT_ID,
      credentials: JSON.parse(config.GOOGLE_APPLICATION_CREDENTIALS_JSON) as Record<string, string>,
    });
  }
  return new BigQuery({ projectId: config.GOOGLE_CLOUD_PROJECT_ID });
}

export async function getErc8004Sql(): Promise<string> {
  return readFile(path.join(process.cwd(), "docs/sql/erc8004-agent-reputation.sql"), "utf8");
}
