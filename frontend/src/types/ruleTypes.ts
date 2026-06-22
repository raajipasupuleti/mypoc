export interface RuleInput {
  ruleId: string;
  ruleTitle: string;
  rawDescription: string;
  triggerCondition: string;
  requiredDataFields: string;
  correctiveAction: string;
  knownGaps: string;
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

export interface AcceptanceCriterionObject {
  given?: string;
  when?: string;
  then?: string;
}

export interface TestScenarioObject {
  scenario?: string;
  input?: Record<string, unknown>;
  expectedOutcome?: string;
}

export type AcceptanceCriterion = string | AcceptanceCriterionObject;
export type TestScenario = string | TestScenarioObject;
