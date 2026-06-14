# AGENTS.md

## Project mission

Build "Wallet Court / Roast My Wallet Court" for ETHGlobal New York 2026.

The product: users connect or enter a wallet, AI courtroom agents inspect the wallet, produce a funny courtroom roast, assign onchain "crimes," and sentence the user to a real Uniswap-powered redemption swap. The project must be whimsical and demo-friendly, but technically serious enough for sponsor prizes.

## Prize targets

Primary prize stack:
1. Google Cloud: Best On-Chain Agent Economy Application — $5,000
2. Uniswap Foundation: Best Uniswap API Integration — up to $4,000
3. ENS: Best ENS Integration for AI Agents — up to $2,500
4. ENS integration pool — $6,000 split among qualifying projects

Relevant sponsor requirements:
- ENS must be meaningfully used for agent identity/discoverability, not as a cosmetic add-on. Demo must be functional, not hard-coded, with open-source code and a video/live demo.
- Google Cloud requires BigQuery as the core for querying Ethereum mainnet ERC-8004 reputation/validation data, using the specific ERC-8004 reputation and validation addresses, paired with a lightweight frontend or visualization.
- Uniswap requires Uniswap API integration with a valid API key for core functionality such as trade execution/routing/payments, plus transaction IDs demonstrating real onchain execution, a public GitHub repo, clear README, demo video, and feedback form completion.

## Engineering rules

- Use TypeScript.
- Prefer Next.js App Router, Tailwind, viem/wagmi, and small focused modules.
- Keep the app deployable on Vercel.
- Never hard-code demo results as the only behavior. Mock mode is allowed only for local fallback and must be clearly labeled "demo/mock mode."
- All sponsor-critical functionality must have real integration paths.
- Put all sponsor docs and final demo instructions in `/docs`.
- Add or update tests for every major feature.
- After code changes, run:
  - `pnpm lint`
  - `pnpm typecheck`
  - `pnpm test`
  - `pnpm build`
  - Playwright smoke tests where applicable
- If a command fails, fix the failure and rerun it.
- Keep a running implementation log in `docs/STATUS.md`.

## Done means

The project is not done until:
- The app runs locally.
- Wallet Court flow works end-to-end.
- ENS agent identity page works with configured ENS names and text records.
- Google/BigQuery ERC-8004 reputation explorer exists and has a real query path.
- Uniswap API quote/execution path exists and can produce transaction IDs when credentials and wallet are configured.
- README explains setup, env vars, demo flow, sponsor mapping, and limitations.
- Sponsor scorecard rates every target track at 4/5 or better, or explicitly explains the blocker.
- All validation commands pass.
