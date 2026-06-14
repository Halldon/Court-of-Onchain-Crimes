# Architecture

Wallet Court is a Next.js App Router project with a ChatGPT Apps/MCP surface and a standalone evidence/visual preview.

## Primary surfaces

- `/mcp` exposes the MCP JSON-RPC endpoint used by ChatGPT Developer Mode.
- `/widget/courtroom` renders the React/Three.js courtroom widget.
- `/trial` provides standalone wallet evidence, ENS, Uniswap, and visual preview. Real roasts and verdicts are authored through ChatGPT Apps.
- `/agents` shows ENS identities and BigQuery/ERC-8004 reputation status.

## Module boundaries

- `lib/wallet-evidence` validates addresses, reads RPC/Alchemy data, and emits evidence IDs.
- `lib/trial` validates model-authored trial JSON and rejects nonexistent evidence references.
- `lib/ens` resolves court agents through ENS.
- `lib/uniswap` quotes and prepares redemption swaps without handling private keys.
- `lib/google-bigquery` queries ERC-8004 registry logs through BigQuery.
- `components/courtroom` owns the voxel court UI.

## Demo integrity

Sponsor-critical paths never fake success. Missing credentials produce setup-required states. Sample defendant data is allowed only as visibly labeled demo/mock mode.
