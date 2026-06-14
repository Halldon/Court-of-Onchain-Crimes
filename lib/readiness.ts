import { getConfig } from "@/lib/config";

export type ReadinessStatus = "ready" | "setup-required" | "manual" | "blocked";

export type ReadinessItem = {
  id: string;
  label: string;
  status: ReadinessStatus;
  detail: string;
  variables: string[];
};

export function getSetupReadiness(): ReadinessItem[] {
  const config = getConfig();
  const hasUniswap = Boolean(config.UNISWAP_API_KEY);
  const hasRpc = Boolean(config.ETHEREUM_RPC_URL || config.ALCHEMY_API_KEY);
  const agentNames = [
    config.AGENT_JUDGE_ENS,
    config.AGENT_PROSECUTOR_ENS,
    config.AGENT_DEFENSE_ENS,
    config.AGENT_WITNESS_ENS,
    config.AGENT_BAILIFF_ENS,
    config.DAMAGES_PAYMENT_ENS,
  ];
  const hasPlaceholderAgentNames = agentNames.some((name) => name.includes("walletcourt.eth"));
  const hasGoogleCredentials = Boolean(
    config.GOOGLE_CLOUD_PROJECT_ID && (config.GOOGLE_APPLICATION_CREDENTIALS || config.GOOGLE_APPLICATION_CREDENTIALS_JSON),
  );
  const hasErc8004Addresses = Boolean(
    config.ERC8004_IDENTITY_REGISTRY_ADDRESS &&
      config.ERC8004_REPUTATION_REGISTRY_ADDRESS &&
      config.ERC8004_VALIDATION_REGISTRY_ADDRESS,
  );

  return [
    {
      id: "chatgpt-llm",
      label: "ChatGPT / LLM court",
      status: "manual",
      detail:
        "Real roasts and verdicts run through ChatGPT Apps. Users connect the app in ChatGPT; this project does not ask end users for OpenAI API keys.",
      variables: ["CHATGPT_DEVELOPER_MODE", "HTTPS_MCP_URL"],
    },
    {
      id: "wallet-evidence",
      label: "Wallet evidence",
      status: hasRpc ? "ready" : "setup-required",
      detail: hasRpc
        ? "Ethereum reads can use the configured RPC path."
        : "Evidence falls back to labeled demo data until ETHEREUM_RPC_URL or ALCHEMY_API_KEY is configured.",
      variables: ["ETHEREUM_RPC_URL", "ALCHEMY_API_KEY"],
    },
    {
      id: "ens-agents",
      label: "ENS court agents",
      status: hasRpc ? (hasPlaceholderAgentNames ? "manual" : "ready") : "setup-required",
      detail: hasRpc
        ? hasPlaceholderAgentNames
          ? "RPC is configured, but placeholder agent ENS names still need owned names/text records or live verification on /agents."
          : "Agent ENS names can be resolved and text records inspected. Verify resolved status on /agents."
        : "Agent names are configured, but real ENS resolution needs an Ethereum RPC path.",
      variables: [
        "AGENT_JUDGE_ENS",
        "AGENT_PROSECUTOR_ENS",
        "AGENT_DEFENSE_ENS",
        "AGENT_WITNESS_ENS",
        "AGENT_BAILIFF_ENS",
        "DAMAGES_PAYMENT_ENS",
      ],
    },
    {
      id: "uniswap",
      label: "Uniswap redemption",
      status: hasUniswap ? "ready" : "setup-required",
      detail: hasUniswap
        ? "Quote and transaction-preparation routes can call the Uniswap API."
        : "No fake quotes or tx hashes are generated. Add UNISWAP_API_KEY for real routing.",
      variables: ["UNISWAP_API_KEY"],
    },
    {
      id: "bigquery",
      label: "Google BigQuery ERC-8004",
      status: hasGoogleCredentials && hasErc8004Addresses ? "ready" : hasGoogleCredentials ? "blocked" : "setup-required",
      detail: hasGoogleCredentials
        ? hasErc8004Addresses
          ? "BigQuery credentials and ERC-8004 registry addresses are configured."
          : "BigQuery credentials exist, but sponsor-specific ERC-8004 registry addresses are still required."
        : "Add Google Cloud credentials and the sponsor registry addresses before claiming this path as real.",
      variables: [
        "GOOGLE_CLOUD_PROJECT_ID",
        "GOOGLE_APPLICATION_CREDENTIALS_JSON",
        "ERC8004_IDENTITY_REGISTRY_ADDRESS",
        "ERC8004_REPUTATION_REGISTRY_ADDRESS",
        "ERC8004_VALIDATION_REGISTRY_ADDRESS",
      ],
    },
  ];
}
