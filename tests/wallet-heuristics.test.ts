import { describe, expect, it } from "vitest";
import { sampleEvidence } from "@/lib/sample-data";
import { scoreWalletCrimes } from "@/lib/wallet-evidence/heuristics";

describe("wallet crime heuristics", () => {
  it("scores sample defendant with dead bags and gas crimes", () => {
    const crimes = scoreWalletCrimes(sampleEvidence);
    expect(crimes.map((crime) => crime.id)).toContain("bagholder_first_degree");
    expect(crimes.map((crime) => crime.id)).toContain("gas_fee_victim");
  });
});
