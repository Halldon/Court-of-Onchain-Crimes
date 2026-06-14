# Google Cloud / BigQuery / ERC-8004

Wallet Court uses BigQuery for the agent reputation dashboard.

## Configuration

- `GOOGLE_CLOUD_PROJECT_ID`
- `GOOGLE_APPLICATION_CREDENTIALS` for local credential files
- `GOOGLE_APPLICATION_CREDENTIALS_JSON` for Vercel-style JSON secret injection
- `ERC8004_IDENTITY_REGISTRY_ADDRESS`
- `ERC8004_REPUTATION_REGISTRY_ADDRESS`
- `ERC8004_VALIDATION_REGISTRY_ADDRESS`

## Query

SQL lives in `docs/sql/erc8004-agent-reputation.sql`.

The query reads Ethereum mainnet logs from `bigquery-public-data.crypto_ethereum.logs` and counts events emitted by configured ERC-8004 registry addresses.

## Reputation scoring

The first MVP combines local court-agent metadata with BigQuery event counts. Missing credentials or registry addresses are shown as setup-required and are not replaced with fake onchain counts.
