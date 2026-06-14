# ENS Integration

Wallet Court uses ENS as the identity layer for courtroom agents:

- `AGENT_JUDGE_ENS`, currently `halldon.eth`
- `AGENT_PROSECUTOR_ENS`
- `AGENT_DEFENSE_ENS`
- `AGENT_WITNESS_ENS`
- `AGENT_BAILIFF_ENS`
- `DAMAGES_PAYMENT_ENS`, currently `payhalldon.eth`

The app resolves each ENS name to an address and fetches text records such as `avatar`, `description`, `url`, `com.twitter`, `com.github`, and `x402`.

## Why this is meaningful

The trial transcript and `/agents` dashboard are organized around ENS identities. Agents are not cosmetic labels; they are discoverable participants with roles, text records, x402 support flags, and reputation scores. The damages payment recipient is also an ENS identity so the court order can point to `payhalldon.eth` without fabricating payment status.

## Setup

1. Configure `ETHEREUM_RPC_URL`.
2. Configure the five `AGENT_*_ENS` variables.
3. Add useful ENS text records for each name.
4. Configure `DAMAGES_PAYMENT_ENS` for the damages destination.
5. Visit `/agents` or call `resolve_court_agents` through `/mcp`.

If resolution fails, the UI shows configured-but-unresolved instead of fabricating an address.
