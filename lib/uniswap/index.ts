import { getConfig } from "@/lib/config";
import type { PreparedSwap, RedemptionQuote, WalletEvidence } from "@/lib/types";

const UNISWAP_QUOTE_URL = "https://trade-api.gateway.uniswap.org/v1/quote";
const UNISWAP_SWAP_URL = "https://trade-api.gateway.uniswap.org/v1/swap";
const NATIVE_ETH = "0x0000000000000000000000000000000000000000";
const USDC_MAINNET = "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48";
const WETH_MAINNET = "0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2";

export function recommendRedemptionSwap(evidence: WalletEvidence) {
  const hasEth = Number(evidence.summary.nativeBalanceEth ?? "0.01") > 0.005;
  return {
    chainId: 1,
    tokenIn: hasEth ? NATIVE_ETH : USDC_MAINNET,
    tokenOut: hasEth ? USDC_MAINNET : WETH_MAINNET,
    amount: hasEth ? "1000000000000000" : "1000000",
    rationale: hasEth
      ? "The court recommends converting a tiny ETH amount into USDC as a symbolic stability sentence."
      : "The court recommends a tiny USDC-to-WETH quote to prove the redemption route is live.",
  };
}

export async function getUniswapQuote(input: {
  wallet: `0x${string}`;
  evidence: WalletEvidence;
}): Promise<RedemptionQuote> {
  const config = getConfig();
  const recommendation = recommendRedemptionSwap(input.evidence);

  if (!config.UNISWAP_API_KEY) {
    return {
      mode: "setup-required",
      status: "setup-required",
      tokenIn: displayToken(recommendation.tokenIn),
      tokenOut: displayToken(recommendation.tokenOut),
      amountIn: displayAmount(recommendation.amount, recommendation.tokenIn),
      amountOut: "quote pending",
      unavailableReason: "UNISWAP_API_KEY is missing. No quote was fabricated.",
    };
  }

  const body = {
    type: "EXACT_INPUT",
    amount: recommendation.amount,
    tokenInChainId: recommendation.chainId,
    tokenOutChainId: recommendation.chainId,
    tokenIn: recommendation.tokenIn,
    tokenOut: recommendation.tokenOut,
    swapper: input.wallet,
    slippageTolerance: 0.5,
    protocols: ["V2", "V3", "V4"],
  };

  const response = await fetch(UNISWAP_QUOTE_URL, {
    method: "POST",
    headers: getUniswapHeaders(config.UNISWAP_API_KEY),
    body: JSON.stringify(body),
  });

  const json = (await response.json()) as Record<string, unknown>;
  if (!response.ok) {
    return {
      mode: "real",
      status: "unavailable",
      tokenIn: displayToken(recommendation.tokenIn),
      tokenOut: displayToken(recommendation.tokenOut),
      amountIn: displayAmount(recommendation.amount, recommendation.tokenIn),
      amountOut: "quote unavailable",
      quoteRaw: json,
      unavailableReason: `Uniswap quote failed with ${response.status}.`,
    };
  }

  const quote = json.quote as { output?: { amount?: string }; input?: { amount?: string }; routing?: string } | undefined;

  return {
    mode: "real",
    status: "quoted",
    requestId: typeof json.requestId === "string" ? json.requestId : undefined,
    routing: typeof json.routing === "string" ? json.routing : quote?.routing,
    tokenIn: displayToken(recommendation.tokenIn),
    tokenOut: displayToken(recommendation.tokenOut),
    amountIn: displayAmount(quote?.input?.amount ?? recommendation.amount, recommendation.tokenIn),
    amountOut: quote?.output?.amount ? displayAmount(quote.output.amount, recommendation.tokenOut) : undefined,
    quoteRaw: json,
  };
}

export async function prepareRedemptionSwapFromQuote(quote: RedemptionQuote): Promise<PreparedSwap> {
  if (quote.status !== "quoted" || quote.mode !== "real") {
    return {
      mode: quote.mode,
      status: quote.status === "setup-required" ? "setup-required" : "unavailable",
      transactions: [],
      unavailableReason: quote.unavailableReason ?? "A real Uniswap quote is required before preparing transactions.",
    };
  }

  const config = getConfig();
  if (!config.UNISWAP_API_KEY) {
    return {
      mode: "setup-required",
      status: "setup-required",
      transactions: [],
      unavailableReason: "UNISWAP_API_KEY is missing. Swap calldata was not requested.",
    };
  }

  const raw = quote.quoteRaw as
    | {
        quote?: Record<string, unknown>;
        permitData?: Record<string, unknown> | null;
        permitTransaction?: { to?: string; data?: string; value?: string; chainId?: number };
        swap?: { to?: string; data?: string; value?: string; chainId?: number };
        transaction?: { to?: string; data?: string; value?: string; chainId?: number };
      }
    | undefined;

  if (raw?.permitData) {
    return {
      mode: "real",
      status: "unavailable",
      transactions: [],
      unavailableReason: "Wallet signature for Permit2 is required before Uniswap swap calldata can be prepared.",
    };
  }

  if (raw?.quote) {
    const response = await fetch(UNISWAP_SWAP_URL, {
      method: "POST",
      headers: getUniswapHeaders(config.UNISWAP_API_KEY),
      body: JSON.stringify({
        quote: raw.quote,
        refreshGasPrice: true,
        simulateTransaction: false,
        safetyMode: "SAFE",
      }),
    });
    const json = (await response.json()) as {
      swap?: { to?: string; data?: string; value?: string; chainId?: number };
      transaction?: { to?: string; data?: string; value?: string; chainId?: number };
      detail?: string;
      error?: string;
      message?: string;
    };

    if (!response.ok) {
      return {
        mode: "real",
        status: "unavailable",
        transactions: [],
        unavailableReason: `Uniswap swap calldata failed with ${response.status}: ${
          json.detail ?? json.error ?? json.message ?? "unknown error"
        }`,
      };
    }

    const tx = json.swap ?? json.transaction;
    if (tx?.to && tx.data) {
      return {
        mode: "real",
        status: "prepared",
        transactions: [
          {
            label: "Redemption swap",
            to: tx.to as `0x${string}`,
            data: tx.data as `0x${string}`,
            value: tx.value,
            chainId: tx.chainId ?? 1,
          },
        ],
      };
    }
  }

  const candidates = [
    ["Permit2 approval", raw?.permitTransaction],
    ["Redemption swap", raw?.swap ?? raw?.transaction],
  ] as const;

  const transactions = candidates.flatMap(([label, tx]) => {
    if (!tx?.to || !tx.data) return [];
    return [
      {
        label,
        to: tx.to as `0x${string}`,
        data: tx.data as `0x${string}`,
        value: tx.value,
        chainId: tx.chainId ?? 1,
      },
    ];
  });

  return {
    mode: "real",
    status: transactions.length > 0 ? "prepared" : "unavailable",
    transactions,
    unavailableReason: transactions.length > 0 ? undefined : "Quote response did not include transaction calldata.",
  };
}

function getUniswapHeaders(apiKey: string) {
  return {
    accept: "application/json",
    "content-type": "application/json",
    "x-api-key": apiKey,
    "x-universal-router-version": "2.0",
    "x-erc20eth-enabled": "true",
    "x-permit2-disabled": "false",
  };
}

function displayToken(token: string) {
  if (token === NATIVE_ETH) return "ETH";
  if (token.toLowerCase() === USDC_MAINNET.toLowerCase()) return "USDC";
  if (token.toLowerCase() === WETH_MAINNET.toLowerCase()) return "WETH";
  return `${token.slice(0, 6)}...${token.slice(-4)}`;
}

function displayAmount(amount: string, token: string) {
  const decimals = token === NATIVE_ETH || token.toLowerCase() === WETH_MAINNET.toLowerCase() ? 18 : 6;
  const symbol = displayToken(token);
  try {
    const raw = BigInt(amount);
    const divisor = 10n ** BigInt(decimals);
    const whole = raw / divisor;
    const fraction = raw % divisor;
    const fractionText = fraction.toString().padStart(decimals, "0").replace(/0+$/, "").slice(0, 6);
    return `${whole.toString()}${fractionText ? `.${fractionText}` : ""} ${symbol}`;
  } catch {
    return amount.includes(symbol) ? amount : `${amount} ${symbol}`;
  }
}
