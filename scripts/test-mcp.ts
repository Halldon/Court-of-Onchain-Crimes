const baseUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://127.0.0.1:3000";

async function rpc(method: string, params?: Record<string, unknown>) {
  const response = await fetch(`${baseUrl.replace(/\/$/, "")}/mcp`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ jsonrpc: "2.0", id: method, method, params }),
  });
  if (!response.ok) throw new Error(`${method} returned ${response.status}`);
  const json = (await response.json()) as { error?: { message?: string }; result?: unknown };
  if (json.error) throw new Error(`${method} failed: ${json.error.message}`);
  return json.result;
}

async function main() {
  await rpc("initialize", { clientInfo: { name: "wallet-court-test", version: "0.1.0" } });
  const tools = (await rpc("tools/list")) as { tools?: Array<{ name: string }> };
  const names = new Set(tools.tools?.map((tool) => tool.name));
  for (const name of [
    "inspect_wallet_evidence",
    "resolve_court_agents",
    "query_agent_reputation",
    "get_uniswap_redemption_quote",
    "prepare_redemption_swap",
    "render_courtroom_trial",
  ]) {
    if (!names.has(name)) throw new Error(`Missing MCP tool ${name}`);
  }
  const prompts = (await rpc("prompts/list")) as { prompts?: Array<{ name: string }> };
  const promptNames = new Set(prompts.prompts?.map((prompt) => prompt.name));
  if (!promptNames.has("conduct_wallet_trial")) throw new Error("Missing MCP prompt conduct_wallet_trial");
  const prompt = (await rpc("prompts/get", {
    name: "conduct_wallet_trial",
    arguments: { address: "0x000000000000000000000000000000000000dEaD" },
  })) as { messages?: Array<{ content?: { text?: string } }> };
  if (!prompt.messages?.[0]?.content?.text?.includes("inspect_wallet_evidence")) {
    throw new Error("Wallet trial prompt does not describe the evidence flow.");
  }
  console.log(`MCP smoke passed at ${baseUrl}/mcp`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
