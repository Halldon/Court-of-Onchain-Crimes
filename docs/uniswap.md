# Uniswap Integration

Wallet Court sentences guilty wallets to one symbolic redemption swap.

The court record separately displays `DAMAGES_PAYMENT_ENS` as the damages destination. The default is `payhalldon.eth`. This is an ENS payment identity, not a fabricated proof of payment.

## Flow

1. `lib/uniswap` recommends a tiny redemption route from wallet evidence.
2. `/api/uniswap/quote` or MCP tool `get_uniswap_redemption_quote` calls the Uniswap API with `UNISWAP_API_KEY`.
3. `prepare_redemption_swap` converts real quote transaction data into wallet-signable transaction requests.
4. The frontend displays tx hashes only after the connected wallet signs and sends a transaction.
5. The frontend displays the damages recipient ENS next to the sentence so the user knows where symbolic damages are payable.

## Demo integrity

- No fake quotes are generated.
- No fake tx hashes are generated.
- Missing `UNISWAP_API_KEY` returns setup-required status.

## Submission note

The final README/demo video should show where the Uniswap quote appears, how transaction preparation works, and where a real tx hash is displayed after execution.
