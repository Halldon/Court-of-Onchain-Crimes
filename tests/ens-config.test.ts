import { describe, expect, it } from "vitest";
import { getConfiguredAgents, getConfiguredDamagesRecipient } from "@/lib/ens/agents";

describe("ENS agent config", () => {
  it("creates five court agents from defaults", () => {
    const agents = getConfiguredAgents();
    expect(agents).toHaveLength(5);
    expect(agents.map((agent) => agent.role)).toEqual(["judge", "prosecutor", "defense", "witness", "bailiff"]);
    expect(agents.find((agent) => agent.role === "judge")?.ensName).toBe("halldon.eth");
  });

  it("uses payhalldon.eth as the damages recipient by default", () => {
    const damagesRecipient = getConfiguredDamagesRecipient();
    expect(damagesRecipient.ensName).toBe("payhalldon.eth");
  });
});
