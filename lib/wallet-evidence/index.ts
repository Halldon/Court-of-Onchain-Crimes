import { createPublicClient, formatEther, formatUnits, http, isAddress } from "viem";
import { mainnet } from "viem/chains";
import { normalize } from "viem/ens";
import { getConfig } from "@/lib/config";
import { sampleEvidence, SAMPLE_WALLET } from "@/lib/sample-data";
import type { WalletEvidence, WalletEvidenceItem } from "@/lib/types";

const STABLECOINS = new Set(["USDC", "USDT", "DAI", "USDE", "PYUSD", "GUSD", "LUSD"]);

export function normalizeAddress(address: string): `0x${string}` {
  if (!isAddress(address, { strict: false })) {
    throw new Error("Invalid Ethereum address.");
  }
  return address.toLowerCase() as `0x${string}`;
}

export async function resolveWalletIdentifier(input: string): Promise<WalletEvidence["resolvedFrom"] & { address: `0x${string}` }> {
  const trimmedInput = input.trim();
  if (!trimmedInput) {
    throw new Error("Enter an ENS name or Ethereum address.");
  }

  if (isAddress(trimmedInput, { strict: false })) {
    return {
      input: trimmedInput,
      kind: "address",
      address: trimmedInput.toLowerCase() as `0x${string}`,
    };
  }

  if (!looksLikeEnsName(trimmedInput)) {
    throw new Error("Enter a valid ENS name or Ethereum address.");
  }

  const config = getConfig();
  if (!config.ETHEREUM_RPC_URL) {
    throw new Error("ETHEREUM_RPC_URL is required to resolve ENS names.");
  }

  const ensName = normalize(trimmedInput);
  const client = createPublicClient({
    chain: mainnet,
    transport: http(config.ETHEREUM_RPC_URL),
  });
  const address = await client.getEnsAddress({ name: ensName });
  if (!address) {
    throw new Error(`${ensName} did not resolve to an Ethereum address.`);
  }

  return {
    input: trimmedInput,
    kind: "ens",
    ensName,
    address,
  };
}

export async function inspectWalletEvidence(inputAddress: string): Promise<WalletEvidence> {
  const resolved = await resolveWalletIdentifier(inputAddress);
  const address = resolved.address;
  const config = getConfig();

  if (address.toLowerCase() === SAMPLE_WALLET.toLowerCase() && config.NEXT_PUBLIC_DEMO_MODE_ALLOWED) {
    return {
      ...sampleEvidence,
      resolvedFrom: {
        input: resolved.input,
        kind: resolved.kind,
        ensName: resolved.ensName,
      },
    };
  }

  const unavailable: string[] = [];
  let nativeBalanceEth: string | undefined;
  let transactionCount: number | undefined;

  if (config.ETHEREUM_RPC_URL) {
    const client = createPublicClient({
      chain: mainnet,
      transport: http(config.ETHEREUM_RPC_URL),
    });
    const [balance, txCount] = await Promise.all([
      client.getBalance({ address }),
      client.getTransactionCount({ address }),
    ]);
    nativeBalanceEth = Number(formatEther(balance)).toFixed(5);
    transactionCount = txCount;
  } else {
    unavailable.push("ETHEREUM_RPC_URL is missing, so native balance and transaction count are unavailable.");
  }

  const tokenBalances = await fetchAlchemyTokenBalances(address).catch((error: unknown) => {
    unavailable.push(`Alchemy token balances unavailable: ${String(error instanceof Error ? error.message : error)}`);
    return [];
  });

  const dustCount = tokenBalances.filter((token) => (token.usdValue ?? 0) > 0 && (token.usdValue ?? 0) < 5).length;
  const stablecoinCount = tokenBalances.filter((token) => STABLECOINS.has(token.symbol.toUpperCase())).length;
  const evidence: WalletEvidenceItem[] = [];

  if (typeof transactionCount === "number" && transactionCount > 80) {
    evidence.push({
      id: `ev_gas_tx_count_${transactionCount}`,
      category: "gas",
      title: "Gas Fee Victim",
      summary: `${transactionCount} transactions detected. Without richer indexer coverage, exact gas spend is not yet known.`,
      source: "real",
      confidence: "medium",
    });
  }

  if (tokenBalances.length >= 12) {
    evidence.push({
      id: `ev_portfolio_sprawl_${tokenBalances.length}_tokens`,
      category: "portfolio",
      title: "Portfolio Sprawl",
      summary: `${tokenBalances.length} nonzero ERC-20 balances detected. The court recommends consolidating the witness list.`,
      source: "real",
      confidence: "medium",
    });
  }

  if (dustCount >= 5) {
    evidence.push({
      id: `ev_dust_${dustCount}_positions`,
      category: "dust",
      title: "Dust Collector",
      summary: `${dustCount} low-value token positions detected through token balance inspection.`,
      source: "real",
      confidence: "medium",
    });
  }

  if (stablecoinCount === 0 && tokenBalances.length > 0) {
    evidence.push({
      id: "ev_no_stablecoin_balance",
      category: "portfolio",
      title: "Stablecoin Avoidance",
      summary: "No common stablecoin balance was detected in token balances.",
      source: "real",
      confidence: "medium",
    });
  }

  if (evidence.length === 0) {
    evidence.push({
      id: "ev_limited_wallet_data",
      category: "unknown",
      title: "Limited Wallet Data",
      summary: "The court can still run a demo-safe judgment while richer RPC or indexer evidence is being configured.",
      source: config.ETHEREUM_RPC_URL || config.ALCHEMY_API_KEY ? "real" : "setup-required",
      confidence: "low",
    });
  }

  return {
    address,
    resolvedFrom: {
      input: resolved.input,
      kind: resolved.kind,
      ensName: resolved.ensName,
    },
    chainId: config.NEXT_PUBLIC_CHAIN_ID,
    mode: unavailable.length > 0 ? "setup-required" : "real",
    status: unavailable.length > 0 ? "partial" : "complete",
    summary: {
      nativeBalanceEth,
      transactionCount,
      tokenCount: tokenBalances.length,
      dustCount,
      stablecoinCount,
    },
    tokenBalances,
    evidence,
    unavailable,
  };
}

function looksLikeEnsName(value: string): boolean {
  return /^[^\s.]+(\.[^\s.]+)+$/.test(value);
}

async function fetchAlchemyTokenBalances(address: `0x${string}`): Promise<WalletEvidence["tokenBalances"]> {
  const config = getConfig();
  if (!config.ALCHEMY_API_KEY) {
    throw new Error("ALCHEMY_API_KEY is missing.");
  }

  const url = `https://eth-mainnet.g.alchemy.com/v2/${config.ALCHEMY_API_KEY}`;
  const response = await fetch(url, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      id: 1,
      jsonrpc: "2.0",
      method: "alchemy_getTokenBalances",
      params: [address, "erc20"],
    }),
  });

  if (!response.ok) {
    throw new Error(`Alchemy returned ${response.status}`);
  }

  const json = (await response.json()) as {
    result?: { tokenBalances?: Array<{ contractAddress: `0x${string}`; tokenBalance: string }> };
  };

  const balances = json.result?.tokenBalances ?? [];
  const nonZeroBalances = balances
    .filter((balance) => balance.tokenBalance !== "0x0")
    .slice(0, 24);

  const metadata = await Promise.all(nonZeroBalances.map((balance) => fetchAlchemyTokenMetadata(balance.contractAddress)));

  return nonZeroBalances.map((balance, index) => {
    const tokenMetadata = metadata[index];
    const decimals = typeof tokenMetadata?.decimals === "number" ? tokenMetadata.decimals : 18;
    const rawBalance = BigInt(balance.tokenBalance);
    return {
      tokenAddress: balance.contractAddress,
      symbol: tokenMetadata?.symbol?.trim() || `TOKEN${index + 1}`,
      name: tokenMetadata?.name?.trim() || undefined,
      formattedBalance: compactTokenAmount(formatUnits(rawBalance, decimals)),
    };
  });
}

async function fetchAlchemyTokenMetadata(tokenAddress: `0x${string}`): Promise<{ name?: string; symbol?: string; decimals?: number } | undefined> {
  const config = getConfig();
  if (!config.ALCHEMY_API_KEY) return undefined;

  const response = await fetch(`https://eth-mainnet.g.alchemy.com/v2/${config.ALCHEMY_API_KEY}`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      id: tokenAddress,
      jsonrpc: "2.0",
      method: "alchemy_getTokenMetadata",
      params: [tokenAddress],
    }),
  });

  if (!response.ok) return undefined;
  const json = (await response.json()) as { result?: { name?: string; symbol?: string; decimals?: number } };
  return json.result;
}

function compactTokenAmount(value: string): string {
  const [whole, fraction = ""] = value.split(".");
  if (whole.length > 9) return `${whole.slice(0, 9)}...`;
  const trimmedFraction = fraction.replace(/0+$/, "").slice(0, 4);
  return trimmedFraction ? `${whole}.${trimmedFraction}` : whole;
}
