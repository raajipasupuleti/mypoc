export interface RuleInput {
  ruleId: string;
  ruleTitle: string;
  rawDescription: string;
  triggerCondition: string;
  requiredDataFields?: string;
  correctiveAction?: string;
  knownGaps?: string;
}

export interface JiraUserStory {
  title: string;
  story: string;
  businessValue: string;
}

export interface RuleArtifacts {
  plainEnglishSummary: string;
  requiredDataElements: string[];
  possibleApiDataGaps: string[];
  jiraUserStory: JiraUserStory;
  acceptanceCriteria: string[];
  testScenarios: string[];
  implementationNotes: string[];
}

export const REQUIRED_RULE_FIELDS: (keyof RuleInput)[] = [
  "ruleId",
  "ruleTitle",
  "rawDescription",
  "triggerCondition",
];
