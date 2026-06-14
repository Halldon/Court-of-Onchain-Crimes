import { NextResponse } from "next/server";
import { getConfig } from "@/lib/config";
import { resolveCourtAgents, resolveDamagesRecipient } from "@/lib/ens/agents";
import { queryAgentReputation } from "@/lib/google-bigquery";
import { sampleCase } from "@/lib/sample-data";
import { validateTrialTranscript } from "@/lib/trial/schema";
import { createCourtCase } from "@/lib/trial/case";
import { getUniswapQuote, prepareRedemptionSwapFromQuote } from "@/lib/uniswap";
import { inspectWalletEvidence } from "@/lib/wallet-evidence";
import type { RedemptionQuote, TrialTranscript } from "@/lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const TEMPLATE_URI = "ui://wallet-court/courtroom.html";

type JsonRpcRequest = {
  jsonrpc?: "2.0";
  id?: string | number | null;
  method?: string;
  params?: Record<string, unknown>;
};

function corsHeaders() {
  return {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET,POST,OPTIONS",
    "Access-Control-Allow-Headers": "content-type,authorization,mcp-session-id",
  };
}

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: corsHeaders() });
}

export async function GET(request: Request) {
  const appUrl = getAppUrl(request);
  return NextResponse.json(
    {
      name: "Wallet Court MCP",
      description: "MCP tools and widget resource for Wallet Court.",
      endpoint: "/mcp",
      templateUri: TEMPLATE_URI,
      appUrl,
    },
    { headers: corsHeaders() },
  );
}

export async function POST(request: Request) {
  const rpc = (await request.json()) as JsonRpcRequest;

  if (!rpc.id && rpc.method?.startsWith("notifications/")) {
    return new NextResponse(null, { status: 204, headers: corsHeaders() });
  }

  try {
    const result = await handleRpc(rpc, getAppUrl(request));
    return NextResponse.json({ jsonrpc: "2.0", id: rpc.id ?? null, result }, { headers: corsHeaders() });
  } catch (error) {
    return NextResponse.json(
      {
        jsonrpc: "2.0",
        id: rpc.id ?? null,
        error: {
          code: -32000,
          message: error instanceof Error ? error.message : "MCP request failed.",
        },
      },
      { status: 200, headers: corsHeaders() },
    );
  }
}

async function handleRpc(rpc: JsonRpcRequest, appUrl: string) {
  switch (rpc.method) {
    case "initialize":
      return {
        protocolVersion: "2025-06-18",
        capabilities: {
          tools: {},
          resources: {},
          prompts: {},
        },
        serverInfo: {
          name: "wallet-court",
          version: "0.1.0",
        },
      };
    case "tools/list":
      return { tools: getToolDescriptors() };
    case "resources/list":
      return {
        resources: [
          {
            uri: TEMPLATE_URI,
            name: "Wallet Courtroom",
            title: "Wallet Courtroom",
            description: "Interactive voxel courtroom widget for wallet trials.",
            mimeType: "text/html;profile=mcp-app",
          },
        ],
      };
    case "resources/read":
      return {
        contents: [
          {
            uri: TEMPLATE_URI,
            mimeType: "text/html;profile=mcp-app",
            text: buildWidgetHtml(appUrl),
            _meta: widgetResourceMeta(appUrl),
          },
        ],
      };
    case "prompts/list":
      return { prompts: getPromptDescriptors() };
    case "prompts/get":
      return getPrompt(rpc.params);
    case "tools/call":
      return callTool(rpc.params);
    default:
      throw new Error(`Unsupported MCP method: ${rpc.method}`);
  }
}

function getPromptDescriptors() {
  return [
    {
      name: "conduct_wallet_trial",
      title: "Conduct Wallet Court trial",
      description:
        "Use this prompt to inspect a wallet, author an evidence-bound roast/verdict, quote the Uniswap sentence, and render the 3D courtroom.",
      arguments: [
        {
          name: "address",
          description: "ENS name or Ethereum wallet address to put on trial.",
          required: true,
        },
      ],
    },
  ];
}

function getPrompt(params: Record<string, unknown> | undefined) {
  const name = params?.name;
  const args = (params?.arguments ?? {}) as Record<string, unknown>;
  if (name !== "conduct_wallet_trial") {
    throw new Error(`Unknown prompt: ${String(name)}`);
  }

  const address = typeof args.address === "string" && args.address.length > 0 ? args.address : "<ens-or-wallet-address>";
  return {
    description: "Wallet Court evidence-bound trial flow.",
    messages: [
      {
        role: "user",
        content: {
          type: "text",
          text: [
            `Put wallet ${address} on trial in Wallet Court.`,
            "",
            "Required flow:",
            "1. Call inspect_wallet_evidence with the ENS name or wallet address.",
            "2. Call resolve_court_agents and use the returned judge ENS plus damagesRecipient ENS in the court record.",
            "3. Call query_agent_reputation.",
            "4. Call get_uniswap_redemption_quote.",
            "5. Author a trialTranscript as JSON using only evidence IDs returned by inspect_wallet_evidence.",
            "6. The transcript must include charges, prosecutorArgument, defenseArgument, judgeRoast, verdict, juryVote, sentence, and evidenceIds.",
            "7. The jokes must cite specific evidence facts or explicitly say unknown/setup-required when the evidence is incomplete.",
            "8. The sentence may say damages are payable to the returned damagesRecipient ENS, but do not claim payment has occurred unless a real transaction hash is present.",
            "9. Call render_courtroom_trial with the address and trialTranscript.",
            "10. If a real quote was returned, optionally call prepare_redemption_swap and summarize whether wallet signature is required.",
            "",
            "Do not invent transactions, token purchases, ENS resolutions, BigQuery success, quotes, or transaction hashes.",
          ].join("\n"),
        },
      },
    ],
  };
}

async function callTool(params: Record<string, unknown> | undefined) {
  const name = params?.name;
  const args = (params?.arguments ?? {}) as Record<string, unknown>;
  if (typeof name !== "string") {
    throw new Error("tools/call requires params.name.");
  }

  switch (name) {
    case "inspect_wallet_evidence": {
      const address = requireString(args.address, "address");
      const evidence = await inspectWalletEvidence(address);
      return {
        structuredContent: { evidence },
        content: [{ type: "text", text: `Inspected wallet evidence for ${evidence.address}.` }],
      };
    }
    case "resolve_court_agents": {
      const [agents, damagesRecipient] = await Promise.all([resolveCourtAgents(), resolveDamagesRecipient()]);
      return {
        structuredContent: { agents, damagesRecipient },
        content: [{ type: "text", text: `Resolved ${agents.length} Wallet Court agents and damages recipient ${damagesRecipient.ensName}.` }],
      };
    }
    case "query_agent_reputation": {
      const agents = await resolveCourtAgents();
      const reputation = await queryAgentReputation(agents);
      return {
        structuredContent: { reputation },
        content: [{ type: "text", text: "Queried ERC-8004 agent reputation data or setup-required statuses." }],
      };
    }
    case "get_uniswap_redemption_quote": {
      const address = requireString(args.address, "address");
      const evidence = await inspectWalletEvidence(address);
      const quote = await getUniswapQuote({ wallet: evidence.address, evidence });
      return {
        structuredContent: { quote },
        content: [{ type: "text", text: quote.status === "quoted" ? "Uniswap quote ready." : "Uniswap quote setup is required." }],
      };
    }
    case "prepare_redemption_swap": {
      const quote = args.quote as RedemptionQuote | undefined;
      if (!quote) throw new Error("prepare_redemption_swap requires quote.");
      const prepared = await prepareRedemptionSwapFromQuote(quote);
      return {
        structuredContent: { prepared },
        content: [{ type: "text", text: prepared.status === "prepared" ? "Swap transaction request prepared for wallet signature." : "Swap preparation unavailable." }],
      };
    }
    case "render_courtroom_trial": {
      const address = requireString(args.address, "address");
      const evidence = await inspectWalletEvidence(address);
      const [agents, damagesRecipient] = await Promise.all([resolveCourtAgents(), resolveDamagesRecipient()]);
      const trialTranscript = args.trialTranscript as TrialTranscript | undefined;
      if (!trialTranscript) throw new Error("render_courtroom_trial requires a model-authored trialTranscript.");
      const transcript = validateTrialTranscript(trialTranscript, evidence);
      const quote = await getUniswapQuote({ wallet: evidence.address, evidence });
      const courtCase = createCourtCase({ wallet: evidence.address, evidence, agents, damagesRecipient, transcript, quote });
      return {
        structuredContent: { courtCase },
        content: [{ type: "text", text: "Rendering the Wallet Court 3D courtroom. The court has spoken." }],
        _meta: {
          courtCase,
          ui: { resourceUri: TEMPLATE_URI },
          "openai/outputTemplate": TEMPLATE_URI,
        },
      };
    }
    default:
      throw new Error(`Unknown tool: ${name}`);
  }
}

function getToolDescriptors() {
  return [
    {
      name: "inspect_wallet_evidence",
      title: "Inspect wallet evidence",
      description: "Use this when an ENS name or wallet address needs onchain evidence before the court can judge it.",
      inputSchema: objectSchema({ address: { type: "string", description: "ENS name or Ethereum wallet address." } }, ["address"]),
      outputSchema: objectSchema({ evidence: { type: "object", description: "Normalized wallet evidence and setup status." } }, ["evidence"]),
      annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: true },
      _meta: statusMeta("Inspecting wallet…", "Evidence ready"),
    },
    {
      name: "resolve_court_agents",
      title: "Resolve court agents",
      description: "Use this when the court needs ENS identities, text records, role metadata, and the damages payment ENS recipient.",
      inputSchema: objectSchema({}, []),
      outputSchema: objectSchema(
        {
          agents: { type: "array", items: { type: "object" } },
          damagesRecipient: { type: "object", description: "ENS payment destination for court-ordered damages." },
        },
        ["agents", "damagesRecipient"],
      ),
      annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: true },
      _meta: statusMeta("Resolving ENS agents…", "Agents resolved"),
    },
    {
      name: "query_agent_reputation",
      title: "Query agent reputation",
      description: "Use this when the court needs BigQuery/ERC-8004 validation and reputation data for the agent dashboard.",
      inputSchema: objectSchema({}, []),
      outputSchema: objectSchema(
        { reputation: { type: "array", items: { type: "object" }, description: "ERC-8004 reputation query status rows." } },
        ["reputation"],
      ),
      annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: true },
      _meta: statusMeta("Querying BigQuery…", "Reputation ready"),
    },
    {
      name: "get_uniswap_redemption_quote",
      title: "Get Uniswap redemption quote",
      description: "Use this after wallet evidence is known to quote the defendant's symbolic redemption swap.",
      inputSchema: objectSchema({ address: { type: "string", description: "ENS name or Ethereum wallet address." } }, ["address"]),
      outputSchema: objectSchema({ quote: { type: "object", description: "Uniswap quote or setup-required status." } }, ["quote"]),
      annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: true },
      _meta: statusMeta("Requesting Uniswap quote…", "Quote ready"),
    },
    {
      name: "prepare_redemption_swap",
      title: "Prepare redemption swap",
      description: "Use this only after a real Uniswap quote exists to prepare wallet-signed transaction requests. This does not send transactions.",
      inputSchema: objectSchema({ quote: redemptionQuoteSchema() }, ["quote"]),
      outputSchema: objectSchema({ prepared: { type: "object", description: "Wallet-signable transaction request data or unavailable status." } }, ["prepared"]),
      annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: true },
      _meta: statusMeta("Preparing transaction…", "Transaction request ready"),
    },
    {
      name: "render_courtroom_trial",
      title: "Render courtroom trial",
      description:
        "Use this after you author an evidence-bound trialTranscript from inspected evidence. It validates evidence IDs and renders the 3D court widget.",
      inputSchema: objectSchema(
        {
          address: { type: "string" },
          trialTranscript: trialTranscriptSchema(),
        },
        ["address", "trialTranscript"],
      ),
      outputSchema: objectSchema({ courtCase: { type: "object", description: "Validated case payload rendered by the courtroom widget." } }, ["courtCase"]),
      annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: true },
      _meta: {
        ...statusMeta("Calling court to order…", "Courtroom rendered"),
        ui: { resourceUri: TEMPLATE_URI },
        "openai/outputTemplate": TEMPLATE_URI,
      },
    },
  ];
}

function buildWidgetHtml(appUrl: string) {
  const widgetUrl = `${appUrl}/widget/courtroom`;
  const origin = new URL(appUrl).origin;
  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Wallet Courtroom</title>
    <style>
      html, body { margin: 0; min-height: 100%; background: #061014; color: #f7f2e8; }
      iframe { width: 100%; min-height: 760px; border: 0; display: block; background: #061014; }
    </style>
  </head>
  <body>
    <iframe id="courtroom" src="${widgetUrl}" allow="clipboard-write"></iframe>
    <script>
      const frame = document.getElementById("courtroom");
      function send() {
        frame.contentWindow?.postMessage({
          type: "wallet-court:update",
          toolOutput: window.openai?.toolOutput,
          toolResponseMetadata: window.openai?.toolResponseMetadata
        }, "${origin}");
      }
      function sendToolResult(result) {
        frame.contentWindow?.postMessage({
          type: "wallet-court:update",
          toolOutput: result?.structuredContent,
          toolResponseMetadata: result?._meta
        }, "${origin}");
      }
      window.addEventListener("openai:set_globals", send, { passive: true });
      window.addEventListener("message", (event) => {
        const data = event.data || {};
        if (data.method !== "ui/notifications/tool-result") return;
        sendToolResult(data.params?.result ?? data.params);
      }, { passive: true });
      frame.addEventListener("load", send);
      send();
    </script>
  </body>
</html>`;
}

function widgetResourceMeta(appUrl: string) {
  const origin = new URL(appUrl).origin;
  return {
    ui: {
      prefersBorder: false,
      domain: origin,
      csp: {
        connectDomains: [origin, "https://trade-api.gateway.uniswap.org", "https://eth-mainnet.g.alchemy.com"],
        resourceDomains: [origin],
        frameDomains: [origin],
      },
    },
    "openai/widgetDescription": "A live voxel courtroom that visualizes a wallet trial, evidence exhibits, jury verdict, and Uniswap sentence.",
    "openai/widgetPrefersBorder": false,
    "openai/widgetDomain": origin,
    "openai/widgetCSP": {
      connect_domains: [origin, "https://trade-api.gateway.uniswap.org", "https://eth-mainnet.g.alchemy.com"],
      resource_domains: [origin],
      frame_domains: [origin],
    },
  };
}

function getAppUrl(request?: Request) {
  const configuredUrl = getConfig().NEXT_PUBLIC_APP_URL.replace(/\/$/, "");
  const isLocalDefault = configuredUrl.includes("localhost") || configuredUrl.includes("127.0.0.1");
  if (!request || !isLocalDefault) return configuredUrl;

  const forwardedHost = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  if (!forwardedHost) return configuredUrl;
  const forwardedProto = request.headers.get("x-forwarded-proto") ?? (forwardedHost.includes("localhost") ? "http" : "https");
  return `${forwardedProto}://${forwardedHost}`.replace(/\/$/, "");
}

function statusMeta(invoking: string, invoked: string) {
  return {
    "openai/toolInvocation/invoking": invoking,
    "openai/toolInvocation/invoked": invoked,
  };
}

function objectSchema(properties: Record<string, unknown>, required: string[]) {
  return {
    type: "object",
    properties,
    required,
    additionalProperties: false,
  };
}

function redemptionQuoteSchema() {
  return objectSchema(
    {
      mode: { type: "string", enum: ["real", "setup-required", "demo/mock"] },
      status: { type: "string", enum: ["quoted", "setup-required", "unavailable"] },
      requestId: { type: "string" },
      routing: { type: "string" },
      tokenIn: { type: "string" },
      tokenOut: { type: "string" },
      amountIn: { type: "string" },
      amountOut: { type: "string" },
      quoteRaw: { type: "object", description: "Raw quote payload returned by Uniswap." },
      unavailableReason: { type: "string" },
    },
    ["mode", "status", "tokenIn", "tokenOut", "amountIn"],
  );
}

function trialTranscriptSchema() {
  const chargeSchema = objectSchema(
    {
      id: { type: "string" },
      title: { type: "string" },
      severity: { type: "string", enum: ["misdemeanor", "felony", "civil-infraction"] },
      evidenceIds: { type: "array", items: { type: "string" } },
      explanation: { type: "string" },
    },
    ["id", "title", "severity", "evidenceIds", "explanation"],
  );

  return objectSchema(
    {
      charges: { type: "array", items: chargeSchema },
      prosecutorArgument: { type: "string" },
      defenseArgument: { type: "string" },
      judgeRoast: { type: "string" },
      verdict: { type: "string", enum: ["guilty", "mostly-guilty", "hung-jury", "redeemable"] },
      juryVote: objectSchema(
        {
          guilty: { type: "number" },
          total: { type: "number" },
        },
        ["guilty", "total"],
      ),
      sentence: { type: "string" },
      evidenceIds: { type: "array", items: { type: "string" } },
    },
    ["charges", "prosecutorArgument", "defenseArgument", "judgeRoast", "verdict", "juryVote", "sentence", "evidenceIds"],
  );
}

function requireString(value: unknown, name: string): string {
  if (typeof value !== "string" || value.length === 0) {
    throw new Error(`${name} is required.`);
  }
  return value;
}
