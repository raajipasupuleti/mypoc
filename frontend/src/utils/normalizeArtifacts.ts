import type {
  RuleArtifacts,
  AcceptanceCriterion,
  TestScenario,
} from "../types/ruleTypes";

function formatAcceptanceCriterion(item: AcceptanceCriterion): string {
  if (typeof item === "string") return item;
  const given = item.given ?? "";
  const when = item.when ?? "";
  const then = item.then ?? "";
  if (given || when || then) {
    return `Given ${given}, When ${when}, Then ${then}`;
  }
  return JSON.stringify(item);
}

function formatTestScenario(item: TestScenario): string {
  if (typeof item === "string") return item;
  const parts: string[] = [];
  if (item.scenario) parts.push(item.scenario);
  if (item.input && Object.keys(item.input).length > 0) {
    parts.push(
      `Input: ${Object.entries(item.input)
        .map(([k, v]) => `${k}=${v ?? "null"}`)
        .join(", ")}`
    );
  }
  if (item.expectedOutcome) parts.push(`Expected: ${item.expectedOutcome}`);
  return parts.length > 0 ? parts.join(" | ") : JSON.stringify(item);
}

function toStringArray(items: unknown[]): string[] {
  return items.map((item) => {
    if (typeof item === "string") return item;
    if (item && typeof item === "object") {
      const obj = item as Record<string, unknown>;
      if ("given" in obj || "when" in obj || "then" in obj) {
        return formatAcceptanceCriterion(obj as AcceptanceCriterion);
      }
      if ("scenario" in obj || "expectedOutcome" in obj) {
        return formatTestScenario(obj as TestScenario);
      }
      return Object.entries(obj)
        .map(([k, v]) => `${k}: ${v}`)
        .join(" | ");
    }
    return String(item);
  });
}

export function normalizeArtifacts(raw: Record<string, unknown>): RuleArtifacts {
  const jira = raw.jiraUserStory as Record<string, string> | undefined;

  return {
    plainEnglishSummary: String(raw.plainEnglishSummary ?? ""),
    requiredDataElements: toStringArray(
      Array.isArray(raw.requiredDataElements) ? raw.requiredDataElements : []
    ),
    possibleApiDataGaps: toStringArray(
      Array.isArray(raw.possibleApiDataGaps) ? raw.possibleApiDataGaps : []
    ),
    jiraUserStory: {
      title: String(jira?.title ?? ""),
      story: String(jira?.story ?? ""),
      businessValue: String(jira?.businessValue ?? ""),
    },
    acceptanceCriteria: toStringArray(
      Array.isArray(raw.acceptanceCriteria) ? raw.acceptanceCriteria : []
    ),
    testScenarios: toStringArray(
      Array.isArray(raw.testScenarios) ? raw.testScenarios : []
    ),
    implementationNotes: toStringArray(
      Array.isArray(raw.implementationNotes) ? raw.implementationNotes : []
    ),
  };
}
