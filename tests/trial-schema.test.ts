import { describe, expect, it } from "vitest";
import { sampleEvidence, sampleTranscript } from "@/lib/sample-data";
import { validateTrialTranscript } from "@/lib/trial/schema";

describe("trial schema", () => {
  it("accepts evidence-bound sample transcript", () => {
    expect(validateTrialTranscript(sampleTranscript, sampleEvidence).verdict).toBe("guilty");
  });

  it("rejects invented evidence ids", () => {
    expect(() =>
      validateTrialTranscript(
        {
          ...sampleTranscript,
          evidenceIds: ["fake-evidence"],
        },
        sampleEvidence,
      ),
    ).toThrow(/nonexistent evidence/);
  });
});
