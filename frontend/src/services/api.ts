import { normalizeArtifacts } from "../utils/normalizeArtifacts";
import type { RuleArtifacts, RuleInput } from "../types/ruleTypes";

export async function generateRuleArtifacts(
  input: RuleInput
): Promise<RuleArtifacts> {
  const response = await fetch("/api/generate-rule-artifacts", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || "Failed to generate rule artifacts");
  }

  return normalizeArtifacts(data as Record<string, unknown>);
}
