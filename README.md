# Wallet Court

Wallet Court, also called Roast My Wallet Court, is an ETHGlobal New York 2026 project.

Users connect or enter an ENS name or Ethereum wallet address. Courtroom agents inspect onchain evidence, ask an LLM to judge the case, produce a comedic courtroom verdict, and sentence the defendant to a Uniswap-powered redemption swap.

The app is whimsical on the surface and serious underneath: sponsor-critical ENS, Uniswap, and Google BigQuery paths return real setup-required states when credentials are missing instead of pretending that a demo succeeded.

## Current Stack

- Next.js App Router
- TypeScript
- React and React Three Fiber
- Tailwind CSS
- viem
- Google BigQuery client
- Playwright smoke tests

## App Routes

- Production: `https://wallet-court.vercel.app`
- `/` shows the main voxel courtroom experience.
- `/trial` lets a user enter an ENS name or wallet address, or run the labeled sample defendant flow.
- `/agents` shows ENS court-agent identity and BigQuery reputation status.
- `/case/[id]` renders a case receipt.
- `/widget/courtroom` is the ChatGPT widget surface.
- `/mcp` exposes the ChatGPT/MCP-style JSON-RPC endpoint.

## LLM Policy

LLM judgment is required for real court verdicts and wallet roasts.

The primary LLM path is ChatGPT Apps: ChatGPT calls the MCP tools, receives wallet evidence, writes structured trial JSON, and asks the app to render the courtroom widget.

The standalone web preview does not ask users for OpenAI API keys. Outside ChatGPT, it may inspect wallet evidence, ENS status, Uniswap quote/setup, and BigQuery setup, but real roasts and verdicts remain unavailable until the app is connected in ChatGPT.

## Local Setup

Use Node 22.13 or newer when possible. The current fallback scripts also work on Node 20.20 in this workspace.

Install dependencies:

```bash
pnpm install
```

Copy the example environment file:

```bash
cp .env.example .env.local
```

Start the app:

```bash
pnpm dev
```

Open:

```text
http://localhost:3000
```

## Environment Variables

See `.env.example` for the full list. Key groups:

- App: `NEXT_PUBLIC_APP_URL`, `NEXT_PUBLIC_CHAIN_ID`, `NEXT_PUBLIC_DEMO_MODE_ALLOWED`
- Uniswap: `UNISWAP_API_KEY`
- Wallet evidence: `ETHEREUM_RPC_URL`, `ALCHEMY_API_KEY`
- Google Cloud: `GOOGLE_CLOUD_PROJECT_ID`, `GOOGLE_APPLICATION_CREDENTIALS`, `GOOGLE_APPLICATION_CREDENTIALS_JSON`, `BIGQUERY_DATASET`
- ERC-8004: `ERC8004_IDENTITY_REGISTRY_ADDRESS`, `ERC8004_REPUTATION_REGISTRY_ADDRESS`, `ERC8004_VALIDATION_REGISTRY_ADDRESS`
- ENS agents and payments: `AGENT_JUDGE_ENS`, `AGENT_PROSECUTOR_ENS`, `AGENT_DEFENSE_ENS`, `AGENT_WITNESS_ENS`, `AGENT_BAILIFF_ENS`, `DAMAGES_PAYMENT_ENS`

Do not commit real credentials.

## Validation

Run the core loop:

```bash
pnpm validate
```

Additional checks:

```bash
pnpm test:e2e
pnpm test:mcp
pnpm scorecard
```

## Sponsor Mapping

ENS:
Court agents have configured ENS names, resolution status, addresses, and text-record placeholders. The current judge is `halldon.eth`, and court-ordered damages point to `payhalldon.eth`. See `docs/ens.md`.

Uniswap:
The app has quote and transaction-preparation paths using the Uniswap API. It does not fabricate quotes or transaction hashes. See `docs/uniswap.md`.

Google Cloud:
The app has a BigQuery module and ERC-8004 SQL loader for reputation and validation data. Missing registry addresses are documented as blockers. See `docs/google-cloud.md`.

ChatGPT/OpenAI:
The intended demo path is a ChatGPT app connected to `/mcp`. Users authorize/connect the app in ChatGPT; Wallet Court does not require or collect end-user OpenAI API keys. The stable production MCP endpoint is `https://wallet-court.vercel.app/mcp`.

## Demo Integrity

- Sample defendant mode is visibly labeled demo/mock mode.
- Demo/mock Uniswap quotes are labeled as demo-only and do not count as sponsor proof.
- Missing credentials produce setup-required states.
- The court transcript validator rejects model output that cites nonexistent evidence IDs.
- Uniswap transaction preparation never signs on behalf of the user.
- Fake transaction hashes, fake ENS resolutions, fake BigQuery success, and hard-coded sponsor-critical results are not allowed.

## Docs

- `docs/architecture.md`
- `docs/demo-script.md`
- `docs/ens.md`
- `docs/google-cloud.md`
- `docs/uniswap.md`
- `docs/sponsor-scorecard.md`
- `docs/STATUS.md`

## Current Limitations

- ChatGPT web currently does not show the Wallet Court developer app in the composer picker for this account, even though the OpenAI Platform draft scans successfully.
- OpenAI Platform app draft should be updated from the old tunnel MCP URL to `https://wallet-court.vercel.app/mcp` before final submission.
- ERC-8004 prize proof still needs sponsor-confirmed registry addresses.
- Non-Halldon placeholder agent ENS names still need owned names/text records if they should resolve.
- A live Uniswap sponsor proof still needs a user-signed transaction hash.
