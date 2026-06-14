# Demo Script

## 90 seconds

1. Open Wallet Court and show the voxel courtroom.
2. Enter an ENS name or wallet address, or click sample defendant.
3. Show evidence exhibits with specific wallet-derived charges.
4. In ChatGPT, ask the app to inspect the wallet and render the trial.
5. Point out ENS agent identities on `/agents`.
6. Show Uniswap redemption sentence and quote/prepared transaction state.
7. End on the case receipt: "The court has spoken."

## ChatGPT app connection

Current local tunnel for this run:

```text
https://wallet-court.vercel.app/mcp
```

Steps:

1. Use the stable production app at `https://wallet-court.vercel.app`.
2. Use the MCP URL `https://wallet-court.vercel.app/mcp`.
3. Keep local `pnpm start` and the old Cloudflare tunnel only as a development fallback.
4. In ChatGPT, open Settings, Apps & Connectors, Advanced settings, then enable Developer Mode.
5. Create/connect a developer app using the MCP URL above if the ChatGPT UI exposes the developer app creation flow.
6. If the developer picker is unavailable, use the OpenAI Platform draft for app-review prep and MCP scanning. The current draft is:

```text
https://platform.openai.com/apps-manage/edit/asdk_app_6a2e9d63e1f88191981f118facaf04ee/asdk_app_v_6a2e9d6441b88191bcb89583f1c58be6?section=Submit
```

7. If ChatGPT exposes app prompts, choose `conduct_wallet_trial` and pass an ENS name or wallet address.
8. Otherwise ask ChatGPT: "Use Wallet Court to conduct wallet trial for halldon.eth. Inspect evidence, resolve agents, query reputation, get a Uniswap quote, produce an evidence-bound roast, and render the courtroom."
9. Confirm ChatGPT calls `inspect_wallet_evidence`, authors a `trialTranscript` that cites real evidence IDs, then calls `render_courtroom_trial`.

## OpenAI Platform draft checklist

- App draft: `Wallet Court`
- MCP URL: `https://wallet-court.vercel.app/mcp`
- Website URL: `https://wallet-court.vercel.app/`
- Support URL: `https://wallet-court.vercel.app/support`
- Privacy URL: `https://wallet-court.vercel.app/privacy`
- Terms URL: `https://wallet-court.vercel.app/terms`
- Demo recording URL: `https://wallet-court.vercel.app/demo/wallet-court-demo.webm`
- Domain verification: passed previously for the tunnel; rerun verification for the Vercel domain before final submission.
- MCP scan: passed for the tunnel and local smoke now passes for the Vercel MCP endpoint.
- Submission status: not submitted. Update the Platform draft URLs from tunnel to Vercel first.

## 3-minute Uniswap video

1. Configure `UNISWAP_API_KEY` and wallet.
2. Generate a trial.
3. Request quote.
4. Prepare transaction.
5. Sign in wallet.
6. Show tx hash in the receipt.

## Fallback

If credentials fail during judging, use sample defendant mode for visuals, then show setup-required states and docs proving the real integration paths.
