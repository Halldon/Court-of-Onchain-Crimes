import { beforeEach, describe, expect, it, vi } from "vitest";

const getEnsAddress = vi.hoisted(() => vi.fn());

vi.mock("viem", async (importOriginal) => {
  const actual = await importOriginal<typeof import("viem")>();
  return {
    ...actual,
    createPublicClient: vi.fn(() => ({
      getEnsAddress,
    })),
  };
});

import { resolveWalletIdentifier } from "@/lib/wallet-evidence";

describe("wallet identifier resolution", () => {
  beforeEach(() => {
    process.env.ETHEREUM_RPC_URL = "https://rpc.example";
    getEnsAddress.mockReset();
  });

  it("accepts and normalizes a non-checksummed address", async () => {
    const resolved = await resolveWalletIdentifier("0xBEEF00000000000000000000000000000000CAFE");

    expect(resolved.kind).toBe("address");
    expect(resolved.address).toBe("0xbeef00000000000000000000000000000000cafe");
  });

  it("resolves an ENS name through the configured RPC path", async () => {
    getEnsAddress.mockResolvedValue("0x0000000000000000000000000000000000000001");

    const resolved = await resolveWalletIdentifier("halldon.eth");

    expect(resolved.kind).toBe("ens");
    expect(resolved.ensName).toBe("halldon.eth");
    expect(resolved.address).toBe("0x0000000000000000000000000000000000000001");
  });
});
