# Demo Script

## 90 seconds

1. Open Wallet Court and show the voxel courtroom.
2. Enter a wallet or click sample defendant.
3. Show evidence exhibits with specific wallet-derived charges.
4. In ChatGPT, ask the app to inspect the wallet and render the trial.
5. Point out ENS agent identities on `/agents`.
6. Show Uniswap redemption sentence and quote/prepared transaction state.
7. End on the case receipt: "The court has spoken."

## ChatGPT app connection

Current local tunnel for this run:

```text
https://inn-sleeve-purchasing-magic.trycloudflare.com/mcp
```

Steps:

1. Keep `pnpm start` running on port 3000.
2. Keep the `cloudflared tunnel --url http://127.0.0.1:3000` session running.
3. Make sure `.env.local` has `NEXT_PUBLIC_APP_URL=https://inn-sleeve-purchasing-magic.trycloudflare.com`.
4. In ChatGPT, open Settings, Apps & Connectors, Advanced settings, then enable Developer Mode.
5. Create/connect a developer app using the MCP URL above if the ChatGPT UI exposes the developer app creation flow.
6. If the developer picker is unavailable, use the OpenAI Platform draft for app-review prep and MCP scanning. The current draft is:

```text
https://platform.openai.com/apps-manage/edit/asdk_app_6a2e9d63e1f88191981f118facaf04ee/asdk_app_v_6a2e9d6441b88191bcb89583f1c58be6?section=Submit
```

7. If ChatGPT exposes app prompts, choose `conduct_wallet_trial` and pass the wallet address.
8. Otherwise ask ChatGPT: "Use Wallet Court to conduct wallet trial for 0x000000000000000000000000000000000000dEaD. Inspect evidence, resolve agents, query reputation, get a Uniswap quote, produce an evidence-bound roast, and render the courtroom."
9. Confirm ChatGPT calls `inspect_wallet_evidence`, authors a `trialTranscript` that cites real evidence IDs, then calls `render_courtroom_trial`.

## OpenAI Platform draft checklist

- App draft: `Wallet Court`
- MCP URL: `https://inn-sleeve-purchasing-magic.trycloudflare.com/mcp`
- Website URL: `https://inn-sleeve-purchasing-magic.trycloudflare.com/`
- Support URL: `https://inn-sleeve-purchasing-magic.trycloudflare.com/support`
- Privacy URL: `https://inn-sleeve-purchasing-magic.trycloudflare.com/privacy`
- Terms URL: `https://inn-sleeve-purchasing-magic.trycloudflare.com/terms`
- Demo recording URL: `https://inn-sleeve-purchasing-magic.trycloudflare.com/demo/wallet-court-demo.webm`
- Domain verification: passed in the OpenAI Platform dashboard.
- MCP scan: passed and discovered all six Wallet Court tools.
- Submission status: ready at the Submit screen, but intentionally not submitted while using a Cloudflare quick tunnel.

## 3-minute Uniswap video

1. Configure `UNISWAP_API_KEY` and wallet.
2. Generate a trial.
3. Request quote.
4. Prepare transaction.
5. Sign in wallet.
6. Show tx hash in the receipt.

## Fallback

If credentials fail during judging, use sample defendant mode for visuals, then show setup-required states and docs proving the real integration paths.
