import assert from "node:assert/strict";
import { getConfig } from "@/lib/config";
import { getConfiguredAgents } from "@/lib/ens/agents";
import { sampleEvidence, sampleTranscript } from "@/lib/sample-data";
import { validateTrialTranscript } from "@/lib/trial/schema";
import { scoreWalletCrimes } from "@/lib/wallet-evidence/heuristics";
import type { WalletEvidence } from "@/lib/types";

function testWalletHeuristics() {
  const crimes = scoreWalletCrimes(sampleEvidence);
  const ids = crimes.map((crime) => crime.id);
  assert.ok(ids.includes("bagholder_first_degree"), "sample defendant should trigger bagholder crime");
  assert.ok(ids.includes("gas_fee_victim"), "sample defendant should trigger gas fee crime");

  const portfolioEvidence: WalletEvidence = {
    ...sampleEvidence,
    tokenBalances: Array.from({ length: 12 }).map((_, index) => ({
      tokenAddress: `0x${String(index + 1).padStart(40, "0")}` as `0x${string}`,
      symbol: `T${index}`,
      formattedBalance: "1",
    })),
    evidence: [
      {
        id: "ev_portfolio_sprawl_12_tokens",
        category: "portfolio",
        title: "Portfolio Sprawl",
        summary: "12 nonzero ERC-20 balances detected.",
        source: "real",
        confidence: "medium",
      },
    ],
    summary: {
      ...sampleEvidence.summary,
      tokenCount: 12,
    },
  };
  const bagholder = scoreWalletCrimes(portfolioEvidence).find((crime) => crime.id === "bagholder_first_degree");
  assert.ok(bagholder?.evidenceIds.includes("ev_portfolio_sprawl_12_tokens"), "portfolio evidence should support bagholder charge");
}

function testTrialSchema() {
  assert.equal(validateTrialTranscript(sampleTranscript, sampleEvidence).verdict, "guilty");
  assert.throws(
    () => validateTrialTranscript({ ...sampleTranscript, evidenceIds: ["fake-evidence"] }, sampleEvidence),
    /nonexistent evidence/,
  );
}

function testEnsConfig() {
  const agents = getConfiguredAgents();
  assert.equal(agents.length, 5);
  assert.deepEqual(
    agents.map((agent) => agent.role),
    ["judge", "prosecutor", "defense", "witness", "bailiff"],
  );
}

function testBlankEnvValues() {
  const previous = {
    NEXT_PUBLIC_APP_URL: process.env.NEXT_PUBLIC_APP_URL,
    NEXT_PUBLIC_DEMO_MODE_ALLOWED: process.env.NEXT_PUBLIC_DEMO_MODE_ALLOWED,
    ETHEREUM_RPC_URL: process.env.ETHEREUM_RPC_URL,
    UNISWAP_API_KEY: process.env.UNISWAP_API_KEY,
  };

  try {
    process.env.NEXT_PUBLIC_APP_URL = "";
    process.env.NEXT_PUBLIC_DEMO_MODE_ALLOWED = "";
    process.env.ETHEREUM_RPC_URL = "";
    process.env.UNISWAP_API_KEY = "";

    const config = getConfig();
    assert.equal(config.NEXT_PUBLIC_APP_URL, "http://localhost:3000");
    assert.equal(config.NEXT_PUBLIC_DEMO_MODE_ALLOWED, true);
    assert.equal(config.ETHEREUM_RPC_URL, undefined);
    assert.equal(config.UNISWAP_API_KEY, undefined);
  } finally {
    for (const [key, value] of Object.entries(previous)) {
      if (value === undefined) {
        delete process.env[key];
      } else {
        process.env[key] = value;
      }
    }
  }
}

testWalletHeuristics();
testTrialSchema();
testEnsConfig();
testBlankEnvValues();

console.log("Unit tests passed: wallet heuristics, trial schema, ENS config, env parsing.");
