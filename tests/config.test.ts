import { describe, expect, it } from "vitest";
import { getConfig } from "@/lib/config";

describe("environment config", () => {
  it("treats blank env values as unset defaults", () => {
    const previous = {
      NEXT_PUBLIC_APP_URL: process.env.NEXT_PUBLIC_APP_URL,
      NEXT_PUBLIC_DEMO_MODE_ALLOWED: process.env.NEXT_PUBLIC_DEMO_MODE_ALLOWED,
      ETHEREUM_RPC_URL: process.env.ETHEREUM_RPC_URL,
      UNISWAP_API_KEY: process.env.UNISWAP_API_KEY,
    };

    try {
      process.env.NEXT_PUBLIC_APP_URL = "";
      process.env.NEXT_PUBLIC_DEMO_MODE_ALLOWED = "";
      process.env.ETHEREUM_RPC_URL = "";
      process.env.UNISWAP_API_KEY = "";

      const config = getConfig();

      expect(config.NEXT_PUBLIC_APP_URL).toBe("http://localhost:3000");
      expect(config.NEXT_PUBLIC_DEMO_MODE_ALLOWED).toBe(true);
      expect(config.ETHEREUM_RPC_URL).toBeUndefined();
      expect(config.UNISWAP_API_KEY).toBeUndefined();
    } finally {
      for (const [key, value] of Object.entries(previous)) {
        if (value === undefined) {
          delete process.env[key];
        } else {
          process.env[key] = value;
        }
      }
    }
  });
});
