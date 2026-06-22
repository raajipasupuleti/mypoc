import OpenAI from "openai";
import { RuleArtifacts, RuleInput } from "../types/ruleTypes";

const MODEL = "gpt-4.1-mini";

const SYSTEM_INSTRUCTIONS = `You are a Senior Business Systems Analyst and Technical Product Owner working on healthcare rule validation.

Your task is to convert raw healthcare rule inputs into structured BA, Dev, and QA artifacts.

Output rules:
- Keep the output BA-friendly and easy to understand for non-technical stakeholders.
- Do not invent unavailable APIs or data sources.
- Clearly identify API and data gaps in possibleApiDataGaps.
- The jiraUserStory.story must follow: "As a [user], I want [goal], so that [benefit]."
- Acceptance criteria must use Given / When / Then format as strings in the acceptanceCriteria array.
- Each acceptanceCriteria item must be a single string like: "Given [context], When [action], Then [outcome]".
- Test scenarios must include positive, negative, missing data, and edge case scenarios as strings in the testScenarios array.
- Each testScenarios item must be a single descriptive string including scenario name, inputs, and expected outcome.
- Implementation notes must be an array of plain text strings in implementationNotes.
- Return valid JSON only with no markdown, code fences, or extra commentary.`;

function buildUserPrompt(input: RuleInput): string {
  return `Convert the following healthcare rule into structured artifacts.

Rule ID: ${input.ruleId}
Rule Title: ${input.ruleTitle}
Raw Description: ${input.rawDescription}
Trigger Condition: ${input.triggerCondition}
Required Data Fields: ${input.requiredDataFields || "Not provided"}
Corrective Action: ${input.correctiveAction || "Not provided"}
Known Gaps: ${input.knownGaps || "Not provided"}

Return JSON with exactly this structure:
{
  "plainEnglishSummary": "",
  "requiredDataElements": [],
  "possibleApiDataGaps": [],
  "jiraUserStory": {
    "title": "",
    "story": "",
    "businessValue": ""
  },
  "acceptanceCriteria": [],
  "testScenarios": [],
  "implementationNotes": []
}`;
}

function getOpenAIClient(): OpenAI {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    throw new Error("OPENAI_API_KEY is not configured");
  }
  return new OpenAI({ apiKey });
}

function toStringArray(items: unknown[]): string[] {
  return items.map((item) => {
    if (typeof item === "string") return item;
    if (item && typeof item === "object") {
      const obj = item as Record<string, unknown>;
      if ("given" in obj || "when" in obj || "then" in obj) {
        const given = String(obj.given ?? "");
        const when = String(obj.when ?? "");
        const then = String(obj.then ?? "");
        return `Given ${given}, When ${when}, Then ${then}`;
      }
      if ("scenario" in obj || "expectedOutcome" in obj) {
        const parts: string[] = [];
        if (obj.scenario) parts.push(String(obj.scenario));
        if (obj.input && typeof obj.input === "object") {
          const inputStr = Object.entries(obj.input as Record<string, unknown>)
            .map(([k, v]) => `${k}=${v ?? "null"}`)
            .join(", ");
          parts.push(`Input: ${inputStr}`);
        }
        if (obj.expectedOutcome) parts.push(`Expected: ${obj.expectedOutcome}`);
        return parts.join(" | ");
      }
      return Object.entries(obj)
        .map(([k, v]) => `${k}: ${v}`)
        .join(" | ");
    }
    return String(item);
  });
}

function parseArtifactsJson(rawText: string): RuleArtifacts {
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    throw new Error("OpenAI returned invalid JSON");
  }

  if (!parsed || typeof parsed !== "object") {
    throw new Error("OpenAI returned invalid JSON structure");
  }

  const raw = parsed as Record<string, unknown>;
  const jira = raw.jiraUserStory as Record<string, string> | undefined;

  if (
    typeof raw.plainEnglishSummary !== "string" ||
    !Array.isArray(raw.requiredDataElements) ||
    !Array.isArray(raw.possibleApiDataGaps) ||
    !jira ||
    typeof jira.title !== "string" ||
    typeof jira.story !== "string" ||
    typeof jira.businessValue !== "string" ||
    !Array.isArray(raw.acceptanceCriteria) ||
    !Array.isArray(raw.testScenarios) ||
    !Array.isArray(raw.implementationNotes)
  ) {
    throw new Error("OpenAI returned JSON with missing or invalid fields");
  }

  return {
    plainEnglishSummary: raw.plainEnglishSummary,
    requiredDataElements: toStringArray(raw.requiredDataElements),
    possibleApiDataGaps: toStringArray(raw.possibleApiDataGaps),
    jiraUserStory: {
      title: jira.title,
      story: jira.story,
      businessValue: jira.businessValue,
    },
    acceptanceCriteria: toStringArray(raw.acceptanceCriteria),
    testScenarios: toStringArray(raw.testScenarios),
    implementationNotes: toStringArray(raw.implementationNotes),
  };
}

export async function generateRuleArtifacts(
  input: RuleInput
): Promise<RuleArtifacts> {
  const client = getOpenAIClient();

  try {
    const response = await client.responses.create({
      model: MODEL,
      instructions: SYSTEM_INSTRUCTIONS,
      input: buildUserPrompt(input),
      text: {
        format: { type: "json_object" },
      },
    });

    const outputText = response.output_text?.trim();
    if (!outputText) {
      throw new Error("OpenAI returned an empty response");
    }

    return parseArtifactsJson(outputText);
  } catch (error) {
    if (error instanceof Error) {
      if (
        error.message.startsWith("OpenAI returned") ||
        error.message === "OPENAI_API_KEY is not configured"
      ) {
        throw error;
      }
    }
    throw new Error("OpenAI API call failed");
  }
}
