# Wallet Court Status

## 2026-06-14

### Live demo hardening pass

- Hardened the home courtroom flow for audience demos: the first screen now has one primary action, `ENS or wallet address` plus `Put on trial`, with the home-screen sample button removed.
- Fixed live wallet submissions so the entered wallet remains visible, the docket updates without clearing back to the sample defendant, and non-JSON server failures show a readable court-safe error instead of `Unexpected token`.
- Added deterministic fallback transcript generation for wallet scans without LLM output, so arbitrary valid wallets produce a coherent `redeemable` docket instead of `LLM court unavailable`.
- Cleaned setup-limited wallet evidence copy and holograms: fallback scans now show `Limited Wallet Data`, `Demo-safe`, `Setup-limited`, and no sample loss labels like `BOUGHT HIGH` or raw wei amounts.
- Made the verdict UI and 3D jury sign use the actual transcript verdict, so fallback cases no longer show `REDEEMABLE` in the document while a scene sign says `GUILTY`.
- Switched final local demo serving to production mode on `http://localhost:3001/` to avoid Next dev/prod `.next` cache races during live demos.
- Live browser smoke on `http://localhost:3001/` passed after submitting `0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045`: hydrated page, visible canvas, no home sample button, `REDEEMABLE` docket, readable Uniswap quote, no raw wei, no `configured-unresolved`, no `LLM court unavailable`, and no sample `BOUGHT HIGH` labels after submit.
- Validation passed: `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm build`, and `pnpm test:e2e` with 26/26 tests.

### Launch-readiness swarm pass

- Spawned parallel audits for wallet/ENS input, MCP/ChatGPT contract, sponsor integrations, and UI/QA polish.
- Added first-class ENS-or-address input support through `resolveWalletIdentifier`; ENS names resolve through the configured Ethereum RPC, and non-checksummed sample addresses are normalized before onchain use.
- Preserved ENS identity in the courtroom UI after resolution, updated the primary action to `Put on trial`, and changed labels/placeholders to `ENS name or wallet address`.
- Added `resolvedFrom` metadata to wallet evidence and `transcriptSource` to court cases so sample, standalone preview, and ChatGPT-authored verdicts are labeled differently.
- Changed standalone preview language from AI verdict claims to docket-preview wording, while ChatGPT/MCP-rendered cases still show `AI Verdict Transcript`.
- Tightened demo integrity around Uniswap quotes: demo/mock quotes now display as demo-only in the courtroom and receipt instead of `Route prepared`.
- Fixed MCP `query_agent_reputation` output schema to declare an array, updated MCP prompt/tool descriptions to accept ENS names, and made MCP smoke call `inspect_wallet_evidence` for the BEEF/CAFE sample defendant.
- Added a standard `ui/notifications/tool-result` listener to the MCP widget shell in addition to the ChatGPT `window.openai` globals bridge.
- Switched `pnpm test` to run the repo's Vitest suite, fixed the Vitest alias for paths with spaces, and added ENS/address resolver plus env config coverage.
- Made setup readiness more conservative for ENS by marking placeholder agent ENS names as manual verification instead of automatically ready.
- Validation so far: `pnpm lint`, `pnpm typecheck`, and `pnpm test` pass with 5 Vitest files and 8 tests.
- Applied UI audit quick wins after the first Vercel deploy: the home ENS/address field now starts empty with a visible `halldon.eth or 0x...` placeholder, has a compact visible label, includes a restrained sample defendant button, and mobile visual order shows the 3D courtroom before the evidence rail.
- Updated e2e coverage for empty initial input, placeholder text, sample button visibility, absence of `COURT RECESS`, and mobile stage-before-evidence ordering.
- Final local validation for this pass: `pnpm lint`, `pnpm typecheck`, `pnpm test`, clean `pnpm build`, `pnpm test:e2e` with 26/26 tests, local `pnpm test:mcp`, and `pnpm scorecard` passed. One chained `pnpm test:mcp` attempt failed only because Playwright had already shut down its temporary web server.
- Deployed the polished build to Vercel production and aliased it to `https://wallet-court.vercel.app`.
- Production smoke passed: `NEXT_PUBLIC_APP_URL=https://wallet-court.vercel.app pnpm test:mcp`, route HEAD checks for `/`, `/agents`, `/setup`, `/trial`, `/case/sample-defendant`, and `/mcp`, Browser QA with no console errors, and Playwright live desktop/mobile canvas checks.
- Live canvas proof: desktop canvas 730x588.5 with nonzero data URL length 14446; mobile canvas 374x518 with nonzero data URL length 7918; mobile stage top 234.5 renders before evidence top 754.5.
- Remaining launch hardening: cache evidence snapshots with an `evidenceSetId`, store raw Uniswap quotes behind a `quoteId`, replace the nested MCP iframe with a direct widget resource, update/rescan the OpenAI Platform draft against Vercel, add real wallet signing/tx hash capture, and configure sponsor-confirmed ERC-8004 registry addresses.

### Reduced-interaction courtroom pass

- Simplified the home courtroom around one primary action: submit a wallet address from the top bar.
- Removed the home-screen `Share Court`, `Add Evidence`, `Exhibit File`, mobile exhibit navigation, case-receipt header link, visible courtroom number, and execution button controls.
- Converted evidence exhibits into read-only case-file rows so the side rail reads as documentation instead of a button stack.
- Made the audio control icon-only with accessible mute/unmute labels, keeping it available without competing with the wallet submission flow.
- Kept the trial page's fuller wallet form intact while hiding the duplicate in-court form there.
- Updated e2e smoke coverage to protect the cleaner interaction contract across desktop and mobile.
- Validation passed: `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm build`, and `pnpm test:e2e` with 26/26 tests. The e2e pass used a freshly started production server after clearing a stale `:3000` listener.

### Official document / old-school court UI pass

- Reworked the courtroom chrome toward an official docket plus old-school fantasy-game frame style: warmer oak/stone borders, beveled controls, parchment documents, stamped verdicts, and case-file evidence rows.
- Replaced the right rail's terminal-like verdict log with a parchment `Court Record` that keeps the same transcript facts while reading more like a signed judgment.
- Reworked the sentence area into an `Order of Remediation` document with a ledger-style swap summary and raised green execution button.
- Updated mobile nav, top chrome, evidence controls, and bottom HUD to share the same bevel/parchment visual language.
- Browser plugin QA passed on `http://localhost:3001/`: canvas visible, page hydrated, parchment verdict UI present, evidence selection updates the official verdict record, and no console warnings/errors.
- Validation passed: `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm build`, and `pnpm test:e2e` with 26/26 tests.
- Restarted the dev server after validation on `http://localhost:3001/` to avoid mixed `.next` dev/build cache state.

### Courtroom material and polish pass

- Removed the procedural skin texture from voxel people; skin now uses clean flat material colors while clothing, wood, paper, metal, floor, and wall textures remain.
- Added in-scene evidence holograms tied to the focused exhibit so the 3D court itself responds to evidence selection.
- Added a subtle court-seal/floor-focus treatment plus a warmer aisle runner and edge glow to give the courtroom stronger depth and composition.
- Polished the app shell with a subtler panel gradient, stage vignette/scanline overlay, and a more deliberate selected-evidence row treatment.
- Browser plugin QA passed on the live app at `http://localhost:3001/`: canvas visible, page hydrated, no console warnings/errors, desktop screenshot captured.
- Validation passed: `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm build`, and `pnpm test:e2e` with 26/26 tests.
- The first e2e run hit a stale `:3000` Next server and timing-sensitive 3D hydration assertions; clearing the stale server and making the smoke waits/nav selector match the app behavior fixed the suite.

## 2026-06-13

### UI push toward supplied reference

- Reworked `/` from marketing hero plus preview into a full-screen court application shell.
- Matched the supplied 1280x720 reference more closely with compact top chrome, left evidence rail, center voxel courtroom, right verdict/sentence rail, and bottom HUD.
- Updated the sample defendant wallet to the BEEF/CAFE demo address used by the reference image.
- Added readable neon HTML holograms layered over the Three.js court: onchain evidence, bought-high/sold-low/loss, jury verdict, wallet address, and defense objections.
- Expanded the Three.js court with warm wall lighting, windows, torches, judge bench, counsel tables, witness stand, larger judge, clearer jury cards, and voxel face details.
- Tightened mobile layout so evidence stacks first and the courtroom remains reachable below.

### Latest visual QA

- Reference inspected with `view_image`: `/tmp/codex-remote-attachments/019ec228-524f-76a0-983a-76e9283c813d/CD9E0247-595F-4B2B-8274-5BD8B109BA93/1-Pasted-Image-1.jpg`.
- Final rendered screenshot inspected with `view_image`: `/tmp/wallet-court-1280x720-final.png`.
- Final mobile screenshot captured: `/tmp/wallet-court-mobile-final.png`.
- Browser plugin connected and loaded the page, but screenshot capture timed out on the WebGL view; Playwright Chrome was used for screenshot/canvas fallback.
- Final Playwright visual smoke: canvas 716x579, nonblank `toDataURL`, footer visible inside 720px, no console errors, no HTTP 4xx responses.
- Fidelity ledger: app-shell layout, top CTA/network/wallet controls, left evidence rail, right transcript/sentence rail, bottom HUD, neon callouts, BEEF/CAFE wallet label, and voxel courtroom direction now align with the supplied image. Intentional deviation: sample mode remains visibly labeled `demo/mock mode` for demo integrity.

### Interaction and receipt push

- Evidence exhibits are now clickable buttons. Selecting an exhibit updates the highlighted row, transcript focus line, witness note, bottom HUD focus text, HTML holograms, jury motion, and Three.js camera target.
- The bottom `Share Court` control now links to `/case/[id]` instead of being inert.
- `/case/[id]` is now a real receipt surface with verdict, jury vote, redemption sentence, charges sustained, evidence cited, and sponsor proof status.
- Real wallet evidence via Alchemy now fetches token metadata and formatted balances when `ALCHEMY_API_KEY` is configured.
- Added real portfolio-sprawl evidence and wired it into bagholder charge scoring.
- Renamed the gas charge to `Gas Fee Victim`.
- Latest interaction screenshots: `/tmp/wallet-court-interactive-final.png`, `/tmp/wallet-court-receipt-final.png`, `/tmp/wallet-court-mobile-interactive-final.png`.
- Browser plugin loaded but timed out waiting for this WebGL page, so Playwright Chrome was used for final interaction screenshots. Playwright showed no console errors and no HTTP 4xx responses.

### Google Cloud setup pass

- Enabled the BigQuery API in Google Cloud project `gen-lang-client-0424587294`.
- Added ignored local env config in `.env.local` pointing Wallet Court at `GOOGLE_CLOUD_PROJECT_ID=gen-lang-client-0424587294`.
- Fixed env parsing so blank `.env.local` placeholders are treated as unset values instead of invalid config.
- Retested `/api/google/erc8004` and the `query_agent_reputation` MCP tool; both now return setup-required status without fabricating BigQuery results.
- Created the `wallet-court-bigquery` service account for project `gen-lang-client-0424587294` and granted `roles/bigquery.jobUser`.
- Installed a local Google Cloud CLI under `~/.codex/tools/google-cloud-sdk` for setup operations.
- Created one local service-account key, stored it at ignored path `.secrets/google-application-credentials.json`, locked it to `0600`, and pointed `.env.local` at it through `GOOGLE_APPLICATION_CREDENTIALS`.
- Deleted the orphan browser-created key that could not be retrieved from the in-app browser download flow; only the local CLI-created user-managed key remains.
- Verified a real BigQuery query succeeds with the local key: `SELECT 1 AS ok`.
- Adjusted the mobile evidence-click smoke test to assert the evidence card is visible, then force the click through Playwright's animated-layout stability guard.
- ERC-8004 registry addresses remain unset until sponsor-provided or confirmed deployment addresses are available.

### Judge and jury visual polish

- Rebuilt the voxel judge model so it reads as a judge at a glance: powdered wig blocks, stern brows, robe, white collar, gold neck detail, raised gavel, and bench nameplate geometry.
- Reworked the jury into a tiered wood jury box with rails, seated voxel juror bodies, varied skin/hair/suit colors, and individual red/green vote placards.
- Added a non-visible `data-court-hydrated` marker so e2e waits for React hydration before clicking courtroom evidence controls.
- Latest reference comparison used `view_image` on the accepted concept and `/tmp/wallet-court-judge-jury-1280.png`.
- Latest mobile visual smoke screenshot: `/tmp/wallet-court-judge-jury-mobile.png`.

### Full-body court and reference layout pass

- Added fuller voxel anatomy for courtroom characters: visible torsos, legs, shoes, hands, raised jury placard handles, and role-specific arm poses for prosecutor, defense, defendant, judge, and jurors.
- Tightened the desktop shell to better match the supplied 1280x720 reference: compact top bar, narrow evidence rail, wide center courtroom, transcript-over-sentence right rail, and shorter bottom HUD.
- Removed the extra right-side cross-examination card and moved the selected-evidence witness note into the verdict transcript, closer to the reference image structure.
- Shifted the jury box and right-side holograms inward so the jury reads as a court section instead of crowding the right panel, while keeping the defendant and defense counsel visible.
- Added a subtle stage inset treatment around the Three.js court to make the center viewport feel more like the reference monitor.
- Latest reference comparison used `view_image` on the accepted concept and `/tmp/wallet-court-full-bodies-1280.png`.
- Latest mobile visual smoke screenshot: `/tmp/wallet-court-full-bodies-mobile.png`.

### Cleaner reference UI pass

- Reduced duplicated evidence signage by letting the HTML neon overlay carry the crisp readable holograms while the Three.js canvas focuses on the judge, jury, counsel, defendant, benches, lighting, and courtroom depth.
- Added aisle rails and a warmer center-floor path to make the defendant stand, judge bench, and jury box read closer to the reference composition.
- Softened panel borders, button glows, top chrome, control backgrounds, and hologram shadows for a cleaner/minimal HUD feel.
- Shortened the evidence rows so the left rail fits fully at 1280x720 with the `Add Evidence` control visible.
- Replaced repeated row-level `demo/mock` labels with court-style timing labels (`All Time`, `Current`) while preserving the global `demo/mock mode` label for demo integrity.
- Shortened verdict transcript witness copy so the right panel fits like the reference and still shows the recommendation/sentence flow.
- Latest reference-style desktop screenshot: `/tmp/wallet-court-cleaner-final-1280.png`.
- Latest mobile smoke screenshot: `/tmp/wallet-court-cleaner-final-mobile.png`.

### Voxel texture fidelity pass

- Added procedural pixel-art textures for wood, dark wood, floor tile, brick wall, cloth, skin, paper, and metal using `CanvasTexture` with nearest-neighbor filtering.
- Applied the textures to courtroom floors, benches, rails, jury box, wall posts, judge robe, suits, paper placards, gavel/gold trim, and docket papers while keeping the blocky voxel geometry.
- Added small fidelity props and trim: wall beams/posts, carved judge-bench panels, docket paper stacks, witness-stand paper, richer torch flame blocks, and a subtle front warm light.
- Rebalanced texture brightness after QA so the judge wig stays readable and the courtroom does not become overly dark.
- Added `@types/three` so the direct Three.js texture imports remain type-safe.
- Refreshing dependencies also cleared the previous local `@next/swc-darwin-arm64` truncated-binary warning; `pnpm build` and `pnpm start` now run without that warning.
- Latest delayed desktop screenshot: `/tmp/wallet-court-voxel-textures-final-1280.png`.
- Latest delayed mobile screenshot: `/tmp/wallet-court-voxel-textures-final-mobile.png`.

### UX polish pass

- Removed inert courtroom controls: `Add Evidence` now opens `/trial`, the wallet status opens the case receipt, and the network indicator is a read-only status instead of a dead button.
- Added keyboard evidence navigation with ArrowRight/ArrowLeft and N/P so exhibits can be reviewed without clicking each card.
- Added real local state to the bottom HUD sound control; it now toggles `Sound ON` / `Sound OFF` with `aria-pressed`.
- Added sponsor-safe feedback to `Execute Redemption Swap`; demo mode explains that no real Uniswap execution happens until credentials and a wallet are configured.
- Improved evidence-card accessibility with descriptive `aria-label` strings.
- Improved `/trial` form UX: empty submits are blocked, the input has an accessible wallet-address label, and the loading state says `Calling court`.
- Added e2e coverage for the new UX behavior: keyboard focus, sound toggle, swap notice, and Add Evidence navigation.
- Latest UX screenshots: `/tmp/wallet-court-ux-polish-1280.png` and `/tmp/wallet-court-ux-trial.png`.

### End-to-end demo polish pass

- Added a `/setup` readiness strip that reads local env configuration and labels ChatGPT/LLM, wallet evidence, ENS agents, Uniswap, and BigQuery/ERC-8004 as ready, manual, setup-required, or blocked.
- Added a trial-generation progress sequence on `/trial` so live wallet submissions feel active while evidence, LLM judgment, citation validation, and Uniswap sentence prep run.
- Added a selected-evidence `Exhibit File` drawer with amount, token, date, source mode, confidence, evidence ID, transaction availability, and a reminder that mock/setup-required data is not sponsor proof.
- Added mobile courtroom navigation for previous exhibit, courtroom jump, verdict jump, and next exhibit.
- Added a pre-canvas WebGL support check, loading veil, and transcript-first fallback for browsers or ChatGPT iframes that cannot create a WebGL context.
- Polished `/case/[id]` into a stronger shareable receipt with copy/share actions, court record summary, verdict stamp, created date, and explicit transaction-ID status.
- Added e2e coverage for the exhibit drawer, mobile nav, WebGL fallback, receipt copy action, and setup readiness page.
- Latest final screenshots: `/tmp/wallet-court-final-home-1280.png`, `/tmp/wallet-court-final-exhibit-drawer-1280.png`, `/tmp/wallet-court-final-receipt-1280.png`, `/tmp/wallet-court-final-setup-1280.png`, and `/tmp/wallet-court-final-mobile-390.png`.

### Real Uniswap API key pass

- Added `UNISWAP_API_KEY` to ignored local `.env.local` and deduped the env entry without printing the secret.
- Verified the app's `/api/uniswap/quote` route returns a real Uniswap quote with `mode=real`, `status=quoted`, a present request ID, native ETH input, USDC output, and an output amount.
- Updated the Uniswap module to use native ETH as the default redemption quote path when ETH balance is available or unknown, which avoids requiring Permit2 before the first demo calldata proof.
- Added real `/swap` calldata preparation through the Uniswap API for quotes that do not require Permit2 signature data.
- Verified the app's `/api/uniswap/execute` route now returns `status=prepared` with one `Redemption swap` transaction request containing `to`, `data`, `value`, and `chainId=1`.
- Permit2-required ERC-20 quotes still return an explicit wallet-signature-required unavailable reason instead of pretending the server can sign for the user.

### ChatGPT OAuth-only LLM path

- Removed the standalone OpenAI API key path from the app. Wallet Court no longer asks end users for `OPENAI_API_KEY`, and `.env.example` no longer includes OpenAI API variables.
- Removed the OpenAI SDK dependency and deleted the server-side OpenAI trial-generation helper.
- Updated `/trial` so standalone mode can inspect evidence, agents, and Uniswap sentencing, but does not generate real roasts or verdicts outside ChatGPT.
- Updated setup/readiness copy to explain that real roasts and verdicts are authored by ChatGPT after users connect the app through ChatGPT Apps/MCP.
- Cleaned local `.env.local` to remove stale blank OpenAI API/model entries.
- Note: ChatGPT Apps OAuth is for connecting/authenticating the app and user resources in ChatGPT. It is not a browser-site token grant that lets the standalone app spend a user's OpenAI API entitlement.

### Public ChatGPT MCP tunnel

- Installed `cloudflared` 2026.6.0 locally under `~/.codex/tools/cloudflared`.
- Started a Cloudflare quick tunnel to the local production server.
- Current tunnel MCP URL: `https://inn-sleeve-purchasing-magic.trycloudflare.com/mcp`.
- Updated ignored local `.env.local` so `NEXT_PUBLIC_APP_URL=https://inn-sleeve-purchasing-magic.trycloudflare.com`, then restarted Next. The tunnel must stay running for this URL to remain usable.
- Verified public `/mcp` over HTTPS: `initialize`, `tools/list`, and `resources/read` all pass.
- Verified widget metadata now points to the HTTPS tunnel origin, including iframe URL and CSP domains.
- Verified public MCP Uniswap tools: `get_uniswap_redemption_quote` returns a real quote and `prepare_redemption_swap` returns a prepared wallet-signable transaction request.
- Verified `/widget/courtroom` through the tunnel with Playwright: 732x578 live canvas, no page errors, no horizontal overflow. Screenshot: `/tmp/wallet-court-tunnel-widget-1280.png`.
- Added ChatGPT connection steps and the current MCP URL to `docs/demo-script.md`.

### MCP prompt/runbook support

- Added MCP `prompts/list` and `prompts/get` support.
- Added a `conduct_wallet_trial` prompt that instructs ChatGPT to call evidence, ENS, BigQuery, Uniswap quote, author an evidence-bound `trialTranscript`, render the courtroom, and avoid invented transactions, quotes, ENS resolutions, BigQuery success, or tx hashes.
- Extended `scripts/test-mcp.ts` to assert the prompt exists and includes the evidence-first tool flow.
- Updated `docs/demo-script.md` to use the prompt when available.

### OpenAI Platform app draft pass

- Added public app-policy pages required for app review prep: `/support`, `/privacy`, and `/terms`.
- Added a real demo video asset at `/demo/wallet-court-demo.webm` and verified it is publicly reachable through the current tunnel.
- Added OpenAI domain verification challenge file at `/.well-known/openai-apps-challenge`; the Platform dashboard reported the domain as verified.
- Tightened MCP tool descriptors for Platform scanning: every tool now has an `outputSchema`, `prepare_redemption_swap` accepts a structured quote schema, `render_courtroom_trial` accepts a structured transcript schema, and courtroom rendering is marked as open-world because it re-inspects wallet evidence.
- Created an OpenAI Platform ChatGPT Apps draft named `Wallet Court`.
- Platform draft app ID: `asdk_app_6a2e9d63e1f88191981f118facaf04ee`.
- Platform draft version ID: `asdk_app_v_6a2e9d6441b88191bcb89583f1c58be6`.
- Platform draft URL: `https://platform.openai.com/apps-manage/edit/asdk_app_6a2e9d63e1f88191981f118facaf04ee/asdk_app_v_6a2e9d6441b88191bcb89583f1c58be6?section=Submit`.
- Completed App Info, MCP server configuration, tool justifications, positive and negative test cases, global settings, and release notes through the Submit screen.
- The Platform MCP scan discovered all six tools: `inspect_wallet_evidence`, `resolve_court_agents`, `query_agent_reputation`, `get_uniswap_redemption_quote`, `prepare_redemption_swap`, and `render_courtroom_trial`.
- API Playground raw MCP connection also discovered the tools, but model execution was blocked by the Platform usage/billing limit.
- The draft has not been submitted for review. Do not submit until the MCP URL is on stable production hosting rather than a Cloudflare quick tunnel.
- ChatGPT web still does not show Wallet Court in the composer/app picker for this account even though Developer Mode is enabled. That appears to be an account/UI entitlement issue, not an MCP-server issue, because Platform scanning succeeds.

### Vercel production pass

- Deployed Wallet Court to Vercel under `halldon-team/wallet-court`.
- Stable production URL: `https://wallet-court.vercel.app`.
- Production MCP URL: `https://wallet-court.vercel.app/mcp`.
- Upgraded `next` and `eslint-config-next` from `15.5.6` to `15.5.19` after Vercel blocked deployment on a vulnerable Next.js version.
- Added production Vercel env vars for app URL, chain/demo flags, Uniswap API, Ethereum RPC, Google credentials JSON, ENS agent names, and `DAMAGES_PAYMENT_ENS`.
- Updated the judge ENS default to `halldon.eth`.
- Added `payhalldon.eth` as the court-ordered damages ENS in case data, the sentence panel, the case receipt, `/agents`, MCP structured content, setup readiness, docs, and tests.
- Changed production Ethereum RPC from `https://eth.llamarpc.com` to `https://ethereum.publicnode.com` after the former returned Cloudflare challenge HTML to server requests.
- Production ENS/MCP check: `halldon.eth` resolves as judge to `0xCd3D98d28617B919aeF45a88ba33B97b76f43d16`, and `payhalldon.eth` resolves as damages recipient to `0x33bC83c0b453c8FC3009fd3c7a1825aB8bC28b69`.
- Production Uniswap check: `/api/uniswap/quote` returns `mode=real`, `status=quoted`, and a request ID for a valid Ethereum address.
- Production BigQuery check: credentials are present, but ERC-8004 registry addresses remain missing, so `/api/google/erc8004` honestly returns setup-required rows.
- Production visual smoke: `https://wallet-court.vercel.app/` hydrates, shows `halldon.eth`/`payhalldon.eth`, renders a nonblank WebGL canvas about 730x606, and has no horizontal overflow.
- Local build script now clears `.next` before building to avoid stale Next.js artifact races observed during repeated local builds.
- Playwright e2e now runs with two workers instead of fully parallel six-worker WebGL load, which keeps the 3D courtroom smoke stable.

### What changed

- Added Next.js App Router scaffold with TypeScript, Tailwind, Vitest, Playwright, and validation scripts.
- Added ChatGPT Apps/MCP `/mcp` endpoint with wallet evidence, ENS, BigQuery, Uniswap, and courtroom rendering tools.
- Added a React Three Fiber voxel courtroom inspired by the accepted concept image.
- Added sponsor modules for ENS, Uniswap API, Google BigQuery/ERC-8004, wallet evidence, trial validation, and case serialization.
- Added docs skeleton, scorecard script, MCP smoke script, and unit/e2e tests.
- Added explicit app icon metadata and configured e2e to build and smoke-test the production server.
- Restored `README.md` after local antivirus quarantine and added it to the scorecard-required file list.
- Pushed visual fidelity toward the supplied voxel courtroom screenshot.
- Added procedural Three.js pixel textures and typed the direct Three.js imports with `@types/three`.
- Added courtroom UX polish for formerly inert controls, keyboard evidence navigation, sponsor-safe swap feedback, and a clearer trial form.
- Added setup readiness, an exhibit-detail drawer, WebGL fallback, mobile court navigation, trial loading sequence, and receipt copy/share polish.
- Added real Uniswap quote plus native-ETH swap calldata preparation using the configured local Uniswap API key.
- Removed the standalone OpenAI API key fallback; ChatGPT Apps/MCP is now the only real LLM judgment path.
- Added a live HTTPS Cloudflare tunnel setup for ChatGPT Developer Mode testing.
- Added an MCP prompt/runbook so ChatGPT has a canonical trial flow to follow.
- Added OpenAI Platform app-review prep pages, demo video, domain verification, scan-compatible output schemas, and a completed-but-unsubmitted Platform draft.

### What works

- App routes exist for `/`, `/trial`, `/agents`, `/case/[id]`, `/widget/courtroom`, and `/mcp`.
- Sample defendant mode renders a visibly labeled demo/mock courtroom.
- Server refuses to fabricate LLM verdicts in standalone mode. The labeled sample fixture can still show a demo/mock transcript, while real roasts and verdicts are authored through ChatGPT Apps.
- Sponsor-critical modules return setup-required states instead of fake success when credentials are absent.
- ChatGPT-hosted flow is represented by a JSON-RPC MCP surface with discoverable tools and a widget resource; the OpenAI Platform dashboard can scan the tunneled MCP endpoint successfully.
- Three.js court renders as a nonblank canvas on desktop and mobile, with no console errors and no HTTP 4xx responses in the final browser smoke.

### Blocked

- ChatGPT web app-picker testing is blocked because this account currently does not expose Wallet Court/custom developer app selection in the composer menu, even after Developer Mode is enabled.
- OpenAI Platform app review submission is blocked until the existing draft is updated from the old Cloudflare tunnel to the stable Vercel MCP URL.
- API Playground model execution is blocked by the current OpenAI Platform usage/billing limit, although raw MCP tool discovery works.
- Non-Halldon placeholder ENS agent names require owned ENS names/text records if they should resolve.
- Real BigQuery/ERC-8004 results require sponsor registry addresses.
- Current local Node is `20.20.2`; package scripts are pinned to `pnpm@10.15.1` and currently validate on Node 20, while `.nvmrc` documents the preferred Node 22 path.

### Test results

- `pnpm validate`: passed.
- `pnpm test:e2e`: passed, 6/6 desktop and mobile smoke tests.
- `pnpm test:mcp`: passed against `http://127.0.0.1:3000/mcp`.
- `pnpm scorecard`: passed sponsor readiness file/env/sql checks.
- Latest UI pass: `pnpm validate`, `pnpm test:e2e`, `pnpm test:mcp`, and `pnpm scorecard` passed.
- Latest interaction pass: `pnpm validate`, `pnpm test:e2e` with 12/12 tests, `pnpm test:mcp`, and `pnpm scorecard` passed.
- Latest setup pass: `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm build`, `pnpm test:mcp`, and `pnpm scorecard` passed.
- Latest Google credentials pass: `pnpm validate`, `pnpm test:e2e` with 12/12 tests, `pnpm test:mcp`, and `pnpm scorecard` passed.
- Live BigQuery credential smoke passed with `.secrets/google-application-credentials.json`: `SELECT 1 AS ok`.
- Latest judge/jury polish pass: `pnpm validate`, `pnpm test:e2e` with 12/12 tests, `pnpm test:mcp`, and `pnpm scorecard` passed.
- Latest full-body/layout pass: `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm build`, `pnpm test:e2e` with 12/12 tests, `pnpm test:mcp`, `pnpm scorecard`, and `pnpm validate` passed.
- Browser plugin QA passed at 1280x720 with canvas 732x574, no framework overlay, no console warnings/errors, no horizontal overflow, and screenshot `/tmp/wallet-court-full-bodies-1280.png`.
- Browser plugin mobile QA passed at 390x844 with no horizontal overflow and screenshot `/tmp/wallet-court-full-bodies-mobile.png`.
- Latest cleaner reference pass: `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm build`, `pnpm test:e2e` with 12/12 tests, `pnpm test:mcp`, `pnpm scorecard`, and `pnpm validate` passed.
- Browser plugin QA passed at 1280x720 with canvas 732x578, `Add Evidence` visible, `The court has spoken` visible, no framework overlay, no console warnings/errors, no horizontal overflow, and screenshot `/tmp/wallet-court-cleaner-final-1280.png`.
- Browser plugin mobile QA passed at 390x844 with no horizontal overflow and screenshot `/tmp/wallet-court-cleaner-final-mobile.png`.
- Latest voxel texture pass: `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm build`, `pnpm test:e2e` with 12/12 tests, `pnpm test:mcp`, `pnpm scorecard`, and `pnpm validate` passed.
- Delayed Playwright QA passed at 1280x720 with canvas 732x578, `Add Evidence` visible, no page errors, no horizontal overflow, and screenshot `/tmp/wallet-court-voxel-textures-final-1280.png`.
- Delayed Playwright mobile QA passed at 390x844 with canvas 376x518, no page errors, no horizontal overflow, and screenshot `/tmp/wallet-court-voxel-textures-final-mobile.png`.
- Latest UX polish pass: `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm build`, `pnpm test:e2e` with 16/16 tests, `pnpm test:mcp`, `pnpm scorecard`, and `pnpm validate` passed.
- Playwright UX smoke passed at 1280x720: keyboard evidence navigation, sound toggle, demo-safe swap notice, Add Evidence `/trial` navigation, disabled empty trial submit, no page errors, and no horizontal overflow.
- Latest end-to-end polish pass: `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm build`, `pnpm test:e2e` with 26/26 tests, `pnpm test:mcp`, `pnpm scorecard`, and `pnpm validate` passed.
- Final visual QA opened the in-app browser at `http://127.0.0.1:3000/`; detailed Playwright screenshots then passed with no console/page errors, no desktop or mobile horizontal overflow, and a live 732x578 WebGL canvas.
- Latest Uniswap key pass: `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm build`, `pnpm test:e2e` with 26/26 tests, `pnpm test:mcp`, and `pnpm scorecard` passed.
- Live Uniswap smoke passed through local app routes: quote returned `mode=real/status=quoted/requestId=present`; execute returned `mode=real/status=prepared` with one wallet-signable transaction request.
- Latest ChatGPT OAuth-only LLM pass: `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm build`, `pnpm test:e2e` with 26/26 tests, `pnpm test:mcp`, `pnpm scorecard`, and `pnpm validate` passed.
- Latest public tunnel pass: `NEXT_PUBLIC_APP_URL=https://inn-sleeve-purchasing-magic.trycloudflare.com pnpm test:mcp` passed; manual public MCP resource/tool smoke and public widget visual QA passed.
- Latest MCP prompt pass: `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm build`, local `pnpm test:mcp`, tunneled `pnpm test:mcp`, and `pnpm scorecard` passed.
- Latest OpenAI Platform draft prep: `pnpm lint`, `pnpm typecheck`, `pnpm test`, clean `pnpm build`, `pnpm validate`, `pnpm test:e2e` with 26/26 tests, `pnpm scorecard`, local `pnpm test:mcp`, and tunneled `NEXT_PUBLIC_APP_URL=https://inn-sleeve-purchasing-magic.trycloudflare.com pnpm test:mcp` passed.
- One `pnpm build` attempt failed after a partial `.next` state reported missing modules for existing routes; clearing generated `.next` and rebuilding fixed it, and the subsequent clean build plus `pnpm validate` passed.
- Latest Vercel pass: `pnpm validate`, `pnpm test:e2e` with 26/26 tests using two workers, `pnpm scorecard`, production `NEXT_PUBLIC_APP_URL=https://wallet-court.vercel.app pnpm test:mcp`, live page curl checks, live Playwright visual smoke, live ENS check, and live Uniswap quote check passed. The final e2e run emitted only local `NO_COLOR`/`FORCE_COLOR` warnings from the Playwright web server.
- Previous local SWC native package warning is resolved after refreshing dependencies.
- Visual QA: passed desktop and mobile canvas smoke. Canvas sizes were 658x801 and 372x538, and `toDataURL` lengths were nonzero.
- README recovery check: `README.md` is present and now covered by `pnpm scorecard`.

### Next target

- Update the OpenAI Platform app draft to `https://wallet-court.vercel.app/mcp` and rerun Platform MCP scan/domain verification.
- Resolve the ChatGPT Developer Mode picker/account issue or use an account that exposes developer app selection.
- Record a final sponsor demo against the stable URL.
- Add real wallet transaction providers for richer swap/trade evidence.
- Configure ENS names/text records, Uniswap API key, and BigQuery ERC-8004 registry addresses for the prize demo.
