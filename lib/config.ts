import { z } from "zod";

const blankToUndefined = (value: unknown) => (value === "" ? undefined : value);

const envString = z.preprocess(blankToUndefined, z.string().optional());
const envUrl = z.preprocess(blankToUndefined, z.string().url().optional());

const envSchema = z.object({
  NEXT_PUBLIC_APP_URL: z.preprocess(blankToUndefined, z.string().url().default("http://localhost:3000")),
  NEXT_PUBLIC_CHAIN_ID: z.coerce.number().int().positive().default(1),
  NEXT_PUBLIC_DEMO_MODE_ALLOWED: z.preprocess(
    blankToUndefined,
    z
      .enum(["true", "false"])
      .default("true")
      .transform((value) => value === "true"),
  ),
  UNISWAP_API_KEY: envString,
  ALCHEMY_API_KEY: envString,
  ETHEREUM_RPC_URL: envUrl,
  GOOGLE_CLOUD_PROJECT_ID: envString,
  GOOGLE_APPLICATION_CREDENTIALS: envString,
  GOOGLE_APPLICATION_CREDENTIALS_JSON: envString,
  BIGQUERY_DATASET: z.preprocess(blankToUndefined, z.string().default("bigquery-public-data.crypto_ethereum")),
  ERC8004_IDENTITY_REGISTRY_ADDRESS: envString,
  ERC8004_REPUTATION_REGISTRY_ADDRESS: envString,
  ERC8004_VALIDATION_REGISTRY_ADDRESS: envString,
  AGENT_JUDGE_ENS: z.preprocess(blankToUndefined, z.string().default("halldon.eth")),
  AGENT_PROSECUTOR_ENS: z.preprocess(blankToUndefined, z.string().default("prosecutor.walletcourt.eth")),
  AGENT_DEFENSE_ENS: z.preprocess(blankToUndefined, z.string().default("defense.walletcourt.eth")),
  AGENT_WITNESS_ENS: z.preprocess(blankToUndefined, z.string().default("witness.walletcourt.eth")),
  AGENT_BAILIFF_ENS: z.preprocess(blankToUndefined, z.string().default("bailiff.walletcourt.eth")),
  DAMAGES_PAYMENT_ENS: z.preprocess(blankToUndefined, z.string().default("payhalldon.eth")),
});

export type AppConfig = z.infer<typeof envSchema>;

export function getConfig(): AppConfig {
  return envSchema.parse(process.env);
}

export function isDemoModeAllowed(): boolean {
  return getConfig().NEXT_PUBLIC_DEMO_MODE_ALLOWED;
}
