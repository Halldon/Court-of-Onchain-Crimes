import { existsSync, readFileSync } from "node:fs";

const requiredFiles = [
  "README.md",
  "docs/ens.md",
  "docs/uniswap.md",
  "docs/google-cloud.md",
  "docs/architecture.md",
  "docs/demo-script.md",
  "docs/sponsor-scorecard.md",
  "docs/sql/erc8004-agent-reputation.sql",
  ".env.example",
];

const requiredEnv = [
  "UNISWAP_API_KEY",
  "ETHEREUM_RPC_URL",
  "GOOGLE_CLOUD_PROJECT_ID",
  "GOOGLE_APPLICATION_CREDENTIALS_JSON",
  "ERC8004_IDENTITY_REGISTRY_ADDRESS",
  "AGENT_JUDGE_ENS",
  "DAMAGES_PAYMENT_ENS",
];

function main() {
  const missingFiles = requiredFiles.filter((file) => !existsSync(file));
  const envExample = existsSync(".env.example") ? readFileSync(".env.example", "utf8") : "";
  const missingEnv = requiredEnv.filter((name) => !envExample.includes(name));

  if (missingFiles.length || missingEnv.length) {
    console.error("Sponsor scorecard failed.");
    if (missingFiles.length) console.error("Missing files:", missingFiles.join(", "));
    if (missingEnv.length) console.error("Missing env vars:", missingEnv.join(", "));
    process.exit(1);
  }

  console.log("Sponsor readiness checks passed: ENS, Uniswap, Google docs/env/sql are present.");
}

main();
