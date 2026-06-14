import { expect, test, type Page } from "@playwright/test";

const courtHydrationTimeout = 15_000;
const sampleWallet = "0xBEEF00000000000000000000000000000000CAFE";

async function expectCourtHydrated(page: Page) {
  await expect(page.locator('[data-court-hydrated="true"]')).toBeVisible({ timeout: courtHydrationTimeout });
}

test("landing page and courtroom render", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Wallet Court" })).toBeVisible();
  const walletInput = page.getByLabel("ENS name or wallet address");
  await expect(walletInput).toBeVisible();
  await expect(walletInput).toHaveValue("");
  await expect(walletInput).toHaveAttribute("placeholder", "halldon.eth or 0x...");
  await expect(page.getByRole("button", { name: "Put on trial" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Sample" })).toHaveCount(0);
  await expect(page.getByText("Evidence Exhibits")).toBeVisible();
  await expect(page.getByText("COURT RECESS")).toHaveCount(0);
  await expect(page.getByText("Share Court")).toHaveCount(0);
  await expect(page.getByText(/Courtroom #/i)).toHaveCount(0);
  await expectCourtHydrated(page);
  await expect(page.locator("canvas")).toBeVisible({ timeout: courtHydrationTimeout });
});

test("evidence exhibits are read-only case files", async ({ page }) => {
  await page.goto("/");
  await expectCourtHydrated(page);
  await expect(page.getByText("Bad Token Purchase")).toBeVisible();
  await expect(page.locator("button", { hasText: "Bad Token Purchase" })).toHaveCount(0);
  await expect(page.getByText("Exhibit in focus: Failed Trade")).toBeVisible();
  await expect(page.getByText("Witness: Bought high, sold low.")).toBeVisible();
});

test("primary wallet submission and subtle audio control respond", async ({ page }) => {
  await page.goto("/");
  await expectCourtHydrated(page);

  await page.getByLabel("ENS name or wallet address").fill(sampleWallet);
  await page.getByRole("button", { name: "Put on trial" }).click();
  await expect(page.getByText("Wallet docket updated.")).toBeVisible({ timeout: courtHydrationTimeout });

  const soundButton = page.getByRole("button", { name: "Mute ambient court audio" });
  await soundButton.click();
  await expect(page.getByRole("button", { name: "Unmute ambient court audio" })).toBeVisible();

  await expect(page.getByText("Execute Redemption Swap")).toHaveCount(0);
  await expect(page.locator("#verdict-panel").getByText("payhalldon.eth", { exact: true }).last()).toBeVisible();
});

test("secondary courtroom actions stay removed from the home screen", async ({ page }) => {
  await page.goto("/");
  await expectCourtHydrated(page);

  await expect(page.getByText("Exhibit File")).toHaveCount(0);
  await expect(page.getByText("Add Evidence")).toHaveCount(0);
  await expect(page.getByText("Share Court")).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Execute Redemption Swap" })).toHaveCount(0);
  await expect(page.getByRole("link", { name: /payhalldon\.eth/i })).toHaveCount(0);
});

test("mobile courtroom keeps the wallet form without extra nav controls", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await expect(page.getByLabel("ENS name or wallet address")).toBeVisible();
  await expect(page.getByRole("button", { name: "Put on trial" })).toBeVisible();
  await expect(page.getByRole("navigation")).toHaveCount(0);
  await expect(page.getByText("Next exhibit")).toHaveCount(0);
  await expectCourtHydrated(page);
  const mobileOrder = await page.evaluate(() => {
    const stage = document.querySelector("#courtroom-stage")?.getBoundingClientRect();
    const evidence = document.querySelector("#evidence-panel")?.getBoundingClientRect();
    return {
      stageTop: stage?.top ?? Number.POSITIVE_INFINITY,
      evidenceTop: evidence?.top ?? Number.POSITIVE_INFINITY,
    };
  });
  expect(mobileOrder.stageTop).toBeLessThan(mobileOrder.evidenceTop);
});

test("courtroom has a WebGL fallback", async ({ page }) => {
  await page.addInitScript(() => {
    const getContext = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function patchedGetContext(
      this: HTMLCanvasElement,
      contextId: string,
      options?: CanvasRenderingContext2DSettings | WebGLContextAttributes | ImageBitmapRenderingContextSettings,
    ) {
      if (contextId === "webgl" || contextId === "webgl2" || contextId === "experimental-webgl") return null;
      return getContext.call(this, contextId, options);
    } as HTMLCanvasElement["getContext"];
  });
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "3D courtroom unavailable" })).toBeVisible({ timeout: courtHydrationTimeout });
  await expect(page.getByText("Focused exhibit")).toBeVisible();
});

test("trial route keeps the full wallet trial flow", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByText("Add Evidence")).toHaveCount(0);
  await page.goto("/trial");
  await expect(page.getByRole("heading", { name: "Put a wallet on trial" })).toBeVisible({ timeout: courtHydrationTimeout });
  await expect(page.getByRole("button", { name: /Sample defendant/i })).toBeVisible();
});

test("trial page sample defendant loads", async ({ page }) => {
  await page.goto("/trial");
  await expect(page.getByRole("heading", { name: "Put a wallet on trial" })).toBeVisible({ timeout: courtHydrationTimeout });
  await page.getByRole("button", { name: /Sample defendant/i }).click();
  await expect(page.getByText("Sample Verdict Transcript")).toBeVisible();
  await expect(page.getByText("Sample court has spoken")).toBeVisible();
});

test("agents page shows setup-aware ENS agents", async ({ page }) => {
  await page.goto("/agents");
  await expect(page.getByRole("heading", { name: /ENS Court Agents/i })).toBeVisible();
  await expect(page.getByText("halldon.eth", { exact: true })).toBeVisible();
  await expect(page.getByText("payhalldon.eth", { exact: true })).toBeVisible();
});

test("case receipt shows verdict and sponsor proof", async ({ page }) => {
  await page.goto("/case/sample-defendant");
  await expect(page.getByRole("heading", { name: "Case Receipt" })).toBeVisible();
  await expect(page.getByText("Court Record")).toBeVisible();
  await expect(page.getByText("Charges Sustained")).toBeVisible();
  await expect(page.getByRole("link", { name: "payhalldon.eth" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Sponsor Proof" })).toBeVisible();
});

test("case receipt can prepare a share link", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-write"], { origin: "http://127.0.0.1:3000" });
  await page.goto("/case/sample-defendant");
  await page.getByRole("button", { name: "Copy Link" }).click();
  await expect(page.getByText(/Receipt link (copied|ready)/)).toBeVisible();
});

test("home screen no longer exposes share court", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByText("Share Court")).toHaveCount(0);
  await expect(page.locator('a[href="/case/sample-defendant"]')).toHaveCount(0);
});

test("setup page shows demo readiness", async ({ page }) => {
  await page.goto("/setup");
  await expect(page.getByRole("heading", { name: "Wallet Court Demo Setup" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Demo Readiness" })).toBeVisible();
  await expect(page.getByText("Uniswap redemption")).toBeVisible();
  await expect(page.getByText("Google BigQuery ERC-8004")).toBeVisible();
});
