# PLAN.md — Wallet Court / Roast My Wallet Court

## Goal

Build a polished hackathon MVP called Wallet Court.

User-facing pitch:
"Your wallet is guilty until proven profitable. AI court agents inspect your onchain activity, roast your financial crimes, and sentence you to a Uniswap-powered redemption swap."

The app must be funny, fast to demo, and directly aligned with the Google Cloud, Uniswap, and ENS prize tracks.

## Execution revision

The primary product surface is a ChatGPT Apps SDK app with MCP tools and a React/Three.js widget. A standalone Next.js web preview still exists for browser QA, Vercel deployability, evidence inspection, and fallback visuals.

LLM judgment is mandatory. ChatGPT-hosted LLM judgment is the path through the user's ChatGPT session. The standalone web preview must not require or collect OpenAI API keys from end users; if the app is not running inside ChatGPT, it must show "LLM court unavailable" and continue exposing evidence, ENS, Uniswap, and BigQuery inspection. It must not silently use an AI-free deterministic roast as the real court.

Visual target: a 3D voxel courtroom inspired by `/Users/jameshalldon/.codex/generated_images/019ec228-524f-76a0-983a-76e9283c813d/ig_00ec25b291a61bb5016a2d9e8005d0819684e25a50312f4dd6.png`, with the wallet defendant on the stand, judge, jury, prosecutor, defense, evidence holograms, verdict transcript, and Uniswap sentence in the first usable screen.

## Product experience

### Main flow

1. Landing page
   - Hero: "Your wallet is guilty until proven profitable."
   - CTA: "Put my wallet on trial"
   - Secondary CTA: "Try sample defendant"
   - Show sponsor badges: ENS, Google Cloud BigQuery, Uniswap API.

2. Wallet input
   - User can connect wallet or paste an address.
   - Validate address.
   - Load wallet evidence:
     - token balances if available
     - recent transactions if available
     - simple heuristics
     - optional fallback demo wallet

3. Courtroom setup
   - Display ENS-named court agents:
     - judge: Honorable Roast
     - prosecutor: Gas Fee Counsel
     - defense: Copium Counsel
     - witness: Liquidity Witness
     - bailiff: Swap Bailiff
   - Each agent must have:
     - ENS name from config
     - resolved address where available
     - fetched ENS text records where available
     - role
     - reputation score
     - x402/payment metadata placeholder where available

4. Trial generation
   - Generate a courtroom transcript:
     - Charges
     - Evidence
     - Prosecutor argument
     - Defense argument
     - Judge roast
     - Verdict
     - Sentence
   - Tone: funny, theatrical, not mean-spirited.
   - Output must be structured JSON plus rendered UI.
   - Use real wallet evidence when available.
   - LLM generation is required for the actual roast/verdict.
   - If no LLM path exists, show "LLM court unavailable" and do not invent a verdict.

5. Redemption sentence
   - Suggest a small Uniswap-powered swap.
   - Example: swap a tiny amount of ETH/USDC into a safer asset, or simulate quote if wallet cannot execute.
   - The Uniswap quote must come from the Uniswap API in real mode.
   - The execution path must be implemented clearly enough to generate a tx hash when wallet/API/network are configured.
   - Store or display the tx hash after execution.

6. Agent reputation / Google dashboard
   - Build `/agents` or `/reputation` page.
   - Query ERC-8004 identity/reputation/validation events with BigQuery.
   - Join/annotate local Wallet Court agents.
   - Compute simple reputation:
     - number of trials participated in
     - feedback count
     - average verdict helpfulness
     - x402/payment support flag
     - onchain validation/reputation event count from BigQuery when available
   - Provide filters:
     - role
     - x402 support
     - reputation score
     - ENS name
   - Show SQL query file in repo.

7. Case receipt
   - Generate a shareable verdict page:
     - wallet address
     - crimes
     - sentence
     - court agents
     - Uniswap tx hash if executed
     - ENS agent links
   - Add "The court has spoken."

## Architecture

Use a clean modular architecture:

- `app/page.tsx` — landing page
- `app/trial/page.tsx` — wallet trial flow
- `app/case/[id]/page.tsx` — verdict receipt
- `app/agents/page.tsx` — agent reputation/search
- `app/widget/courtroom/page.tsx` — ChatGPT widget/standalone 3D court
- `app/mcp/route.ts` — MCP JSON-RPC endpoint for ChatGPT Apps
- `app/api/wallet/evidence/route.ts`
- `app/api/trial/generate/route.ts`
- `app/api/uniswap/quote/route.ts`
- `app/api/uniswap/execute/route.ts`
- `app/api/ens/agents/route.ts`
- `app/api/google/erc8004/route.ts`
- `lib/ens/*`
- `lib/uniswap/*`
- `lib/google-bigquery/*`
- `lib/wallet-evidence/*`
- `lib/trial/*`
- `lib/scoring/*`
- `components/courtroom/*`
- `docs/*`
- `tests/*`

ChatGPT MCP tools:

- `inspect_wallet_evidence`
- `resolve_court_agents`
- `query_agent_reputation`
- `get_uniswap_redemption_quote`
- `prepare_redemption_swap`
- `render_courtroom_trial`

## Environment variables

Create `.env.example` with:

- `NEXT_PUBLIC_APP_URL`
- `NEXT_PUBLIC_CHAIN_ID`
- `NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID`
- `NEXT_PUBLIC_DEMO_MODE_ALLOWED`
- `UNISWAP_API_KEY`
- `ALCHEMY_API_KEY`
- `ETHEREUM_RPC_URL`
- `GOOGLE_CLOUD_PROJECT_ID`
- `GOOGLE_APPLICATION_CREDENTIALS`
- `GOOGLE_APPLICATION_CREDENTIALS_JSON`
- `BIGQUERY_DATASET`
- `ERC8004_IDENTITY_REGISTRY_ADDRESS`
- `ERC8004_REPUTATION_REGISTRY_ADDRESS`
- `ERC8004_VALIDATION_REGISTRY_ADDRESS`
- `AGENT_JUDGE_ENS`
- `AGENT_PROSECUTOR_ENS`
- `AGENT_DEFENSE_ENS`
- `AGENT_WITNESS_ENS`
- `AGENT_BAILIFF_ENS`

If an env var is missing, the app should degrade gracefully and display what is unavailable. Do not silently fake sponsor-critical integrations.

## Sponsor implementation requirements

### ENS

Implement:
- ENS agent config.
- ENS resolution for each agent.
- ENS text record fetching.
- Agent profile UI.
- Agent identity/discoverability must be central to the app.

Required docs:
- `docs/ens.md`
  - Explain each agent ENS name.
  - Explain text records used.
  - Explain how ENS improves identity/discovery.
  - Explain how to configure real ENS names.

Acceptance:
- Visiting `/agents` shows ENS identities.
- Trial transcript references agents by ENS identity.
- Code includes real ENS resolution/text record logic.
- No hard-coded fake ENS-only behavior in real mode.

### Uniswap

Implement:
- Uniswap API quote route.
- Swap recommendation engine.
- Execution route or wallet transaction preparation flow.
- Display tx hash after execution.
- Include clear fallback/simulation mode only when API key or wallet execution is unavailable.

Required docs:
- `docs/uniswap.md`
  - Explain API usage.
  - Explain route/quote/execution flow.
  - Explain how to produce the tx ID for submission.
  - Include where tx hashes appear in UI.

Acceptance:
- Quote route works with configured `UNISWAP_API_KEY`.
- UI clearly shows Uniswap-generated quote.
- Code path exists to execute and capture tx hash.
- README lists Uniswap feedback form as final manual submission step.

### Google Cloud / BigQuery / ERC-8004

Implement:
- BigQuery client wrapper.
- SQL file for ERC-8004 reputation/validation events.
- `/agents` dashboard that uses BigQuery data when credentials are present.
- Local fallback dataset for UI development only.

Required docs:
- `docs/google-cloud.md`
  - Explain BigQuery dataset.
  - Explain ERC-8004 addresses/config.
  - Include the SQL.
  - Explain reputation scoring.
  - Explain how x402 support is flagged.

Acceptance:
- BigQuery route exists and runs when credentials are present.
- SQL is stored in repo.
- UI displays query-backed reputation where available.
- Sponsor scorecard explains exactly how this satisfies the Google brief.

## Wallet evidence heuristics

Implement simple heuristics first:

- `Bagholder in the First Degree`
  - Many tiny token balances or old low-value holdings.
- `Stablecoin Avoidance`
  - No stablecoin balance detected.
- `Dust Collector`
  - Many low-value token balances.
- `Gas Fee Victim`
  - Many transactions with little current value.
- `Overdiversified Delusion`
  - Too many tiny positions.
- `Paper Hands Misdemeanor`
  - Recent rapid buy/sell pattern if data allows.
- `Diamond Hands Disorder`
  - Long-held low-value assets if data allows.

Heuristics should be transparent and not require perfect indexer coverage.

## Visual direction

Make the app memorable:
- 3D voxel courtroom scene implemented with Three.js / React Three Fiber.
- Judge bench.
- Wallet defendant on the witness stand.
- Jury visibly judging with guilty/not-guilty reaction cards.
- Prosecutor and defense agents presenting evidence.
- Evidence cards.
- Floating evidence holograms referencing specific wallet-derived trades, purchases, balances, gas spend, or explicitly marked unknowns.
- Animated "Objection!" / "Guilty!" moments.
- Agent avatars can be voxel block characters.
- Tone should be Stupid Hackathon energy wrapped in serious sponsor integrations.

Important copy:
- "Your wallet is guilty until proven profitable."
- "The court has spoken."
- "Sentence: one redemption swap."
- "Charge: excessive possession of dead bags."
- "Objection: my client was early, not wrong."

## Iterative validation loop

After each milestone:

1. Update `docs/STATUS.md`:
   - What changed
   - What works
   - What is blocked
   - Test results
   - Next target

2. Run:
   - `pnpm lint`
   - `pnpm typecheck`
   - `pnpm test`
   - `pnpm build`

3. Run Playwright smoke tests:
   - landing page loads
   - wallet address can be entered
   - trial can be generated in mock mode
   - agent page loads
   - quote UI handles missing API key gracefully

4. Run sponsor scorecard:
   - Create or update `docs/sponsor-scorecard.md`
   - Score each target from 1–5:
     - ENS
     - Google Cloud
     - Uniswap
     - Demo quality
     - README/submission readiness

5. If any score is below 4:
   - Identify the smallest high-impact fix.
   - Implement it.
   - Rerun validation.
   - Repeat.

6. If all scores are 4 or higher:
   - Improve polish:
     - UI clarity
     - demo script
     - README
     - error states
     - deployment readiness
     - sponsor docs
   - Rerun validation.

7. Stop only when:
   - all validation commands pass
   - sponsor scorecard is 4+ for ENS, Google, and Uniswap
   - app is deployable
   - README and demo script are complete
   - remaining blockers require external credentials, API keys, deployed ENS setup, or manual hackathon submission steps

## Testing requirements

Create:
- unit tests for wallet crime heuristics
- unit tests for trial JSON schema
- unit tests for ENS config parsing
- unit tests for sponsor scorecard helper if implemented
- Playwright smoke tests for the main flow

Add scripts:
- `pnpm validate`
  - lint + typecheck + test + build
- `pnpm test:e2e`
  - Playwright
- `pnpm test:mcp`
  - MCP descriptor/tool smoke test
- `pnpm scorecard`
  - optional script that checks docs/env/integration readiness and prints sponsor readiness

## Documentation requirements

Create:

- `README.md`
  - What the app is
  - How to run
  - Env vars
  - Demo flow
  - Sponsor prize mapping
  - Known limitations
  - Submission checklist

- `docs/demo-script.md`
  - 90-second live demo
  - 3-minute Uniswap video demo outline
  - fallback plan if API/wallet fails during judging

- `docs/ens.md`
- `docs/uniswap.md`
- `docs/google-cloud.md`
- `docs/architecture.md`
- `docs/STATUS.md`
- `docs/sponsor-scorecard.md`

## Implementation milestones

### Milestone 0 — Toolchain and scaffold

- Pin working package manager.
- Add `.nvmrc` and Node guidance.
- Set up Next.js App Router with TypeScript, Tailwind, Vitest, Playwright, and MCP route.
- Add baseline docs and validation scripts.

Acceptance:
- Dependencies install.
- App shell builds.
- MCP endpoint lists planned tools.

### Milestone 1 — Project skeleton

- Set up app.
- Add styling.
- Add landing page.
- Add trial page shell.
- Add `/mcp` and `/widget/courtroom`.
- Add docs skeleton.
- Add validation scripts.

Acceptance:
- App runs.
- `pnpm validate` works or has documented initial failures.

### Milestone 2 — Wallet evidence and trial generation

- Address input.
- Evidence model.
- Crime heuristics.
- Trial JSON schema.
- Evidence-bound trial JSON validation.
- ChatGPT Apps LLM path.
- Standalone evidence/quote preview with no generated roast.

Acceptance:
- User can enter wallet and get a funny court verdict only when an LLM path is available.
- Missing LLM path is clearly shown and does not fabricate a verdict.
- Tests cover heuristics and schema.

### Milestone 3 — ENS agent identities

- Agent config from env.
- ENS resolution/text records.
- Agent cards.
- Agent profile/reputation page.

Acceptance:
- Agents appear by ENS name.
- ENS integration is visibly central to the experience.

### Milestone 4 — Uniswap sentence

- Swap recommendation logic.
- Uniswap quote route.
- Quote UI.
- Execution/tx preparation path.
- Tx hash display when executed.

Acceptance:
- Real quote path exists.
- Missing credentials show clear setup guidance.
- Docs explain how to generate tx ID.

### Milestone 5 — Google BigQuery / ERC-8004 dashboard

- BigQuery client.
- SQL query file.
- Agent reputation dashboard.
- x402 support flag.
- Local fallback only for UI development.

Acceptance:
- Real BigQuery path exists.
- Dashboard is useful and sponsor-aligned.
- Docs include SQL and architecture.

### Milestone 6 — Polish and submission readiness

- 3D voxel courtroom UI polish.
- Case receipt.
- README.
- Demo script.
- Sponsor scorecard.
- Error states.
- Deployability check.

Acceptance:
- Sponsor scorecard is 4+ for ENS, Google, Uniswap.
- End-to-end demo works.
- All validation commands pass.

## Work style

Proceed autonomously. Do not stop after the first working version. Continue improving until the stopping criteria are met.

Ask for help only when blocked by:
- missing API keys
- missing wallet/private signing capability
- missing Google credentials
- missing owned ENS names
- external service outage
- decision that materially changes the product

When blocked, keep building everything else using clean interfaces and clearly documented placeholders.
