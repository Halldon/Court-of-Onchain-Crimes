export type IntegrationMode = "real" | "setup-required" | "demo/mock";

export type CourtAgentRole = "judge" | "prosecutor" | "defense" | "witness" | "bailiff";

export type CourtAgent = {
  id: CourtAgentRole;
  role: CourtAgentRole;
  displayName: string;
  ensName: string;
  address?: `0x${string}`;
  avatarUrl?: string;
  description?: string;
  url?: string;
  x402Support: boolean;
  reputationScore: number;
  source: IntegrationMode;
  status: "resolved" | "configured-unresolved" | "not-configured";
  unavailableReason?: string;
  textRecords: Record<string, string>;
};

export type DamagesRecipient = {
  displayName: string;
  ensName: string;
  address?: `0x${string}`;
  purpose: string;
  source: IntegrationMode;
  status: "resolved" | "configured-unresolved" | "not-configured";
  unavailableReason?: string;
  textRecords: Record<string, string>;
};

export type TokenBalance = {
  tokenAddress: `0x${string}` | "native";
  symbol: string;
  name?: string;
  formattedBalance: string;
  usdValue?: number;
  ageDays?: number;
};

export type WalletEvidenceItem = {
  id: string;
  category:
    | "failed_trade"
    | "bad_token_purchase"
    | "gas"
    | "dust"
    | "missed_opportunity"
    | "portfolio"
    | "unknown";
  title: string;
  summary: string;
  amountUsd?: number;
  tokenSymbol?: string;
  occurredAt?: string;
  txHash?: `0x${string}`;
  source: IntegrationMode;
  confidence: "high" | "medium" | "low";
};

export type WalletEvidence = {
  address: `0x${string}`;
  resolvedFrom: {
    input: string;
    kind: "address" | "ens";
    ensName?: string;
  };
  chainId: number;
  mode: IntegrationMode;
  status: "complete" | "partial" | "setup-required";
  summary: {
    nativeBalanceEth?: string;
    transactionCount?: number;
    tokenCount?: number;
    dustCount?: number;
    stablecoinCount?: number;
  };
  tokenBalances: TokenBalance[];
  evidence: WalletEvidenceItem[];
  unavailable: string[];
};

export type WalletCrime = {
  id: string;
  title: string;
  severity: "misdemeanor" | "felony" | "civil-infraction";
  evidenceIds: string[];
  explanation: string;
};

export type TrialTranscript = {
  charges: WalletCrime[];
  prosecutorArgument: string;
  defenseArgument: string;
  judgeRoast: string;
  verdict: "guilty" | "mostly-guilty" | "hung-jury" | "redeemable";
  juryVote: {
    guilty: number;
    total: number;
  };
  sentence: string;
  evidenceIds: string[];
};

export type RedemptionQuote = {
  mode: IntegrationMode;
  status: "quoted" | "setup-required" | "unavailable";
  requestId?: string;
  routing?: string;
  tokenIn: string;
  tokenOut: string;
  amountIn: string;
  amountOut?: string;
  quoteRaw?: unknown;
  unavailableReason?: string;
};

export type PreparedSwap = {
  mode: IntegrationMode;
  status: "prepared" | "setup-required" | "unavailable";
  transactions: Array<{
    label: string;
    to: `0x${string}`;
    data: `0x${string}`;
    value?: string;
    chainId: number;
  }>;
  txHash?: `0x${string}`;
  unavailableReason?: string;
};

export type CourtCase = {
  id: string;
  wallet: `0x${string}`;
  createdAt: string;
  mode: IntegrationMode;
  evidence: WalletEvidence;
  agents: CourtAgent[];
  damagesRecipient: DamagesRecipient;
  transcript?: TrialTranscript;
  transcriptSource?: "chatgpt" | "preview" | "sample";
  quote?: RedemptionQuote;
  txHash?: `0x${string}`;
};
