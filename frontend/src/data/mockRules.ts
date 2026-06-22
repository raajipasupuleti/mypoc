import type { RuleInput } from "../types/ruleTypes";

export interface PreloadedRule extends RuleInput {
  category: string;
}

export const PRELOADED_RULES: PreloadedRule[] = [
  {
    ruleId: "RULE-PA-001",
    ruleTitle: "Missing Prior Authorization for Imaging",
    category: "Authorization",
    rawDescription:
      "Flag claims when a high-cost imaging service (MRI, CT, PET) is billed without a valid prior authorization on file. The rule should apply to outpatient facility and professional claims.",
    triggerCondition:
      "CPT code is in the MRI/CT/PET imaging set AND prior authorization status is missing, expired, or denied",
    requiredDataFields:
      "CPT/HCPCS code, service date, prior auth number, prior auth status, place of service, rendering NPI",
    correctiveAction:
      "Hold claim for manual review and route to authorization work queue",
    knownGaps:
      "Prior auth API may not return denial reason; auth status may lag 24–48 hours behind payer systems",
  },
  {
    ruleId: "RULE-DUP-002",
    ruleTitle: "Duplicate Claim Submission",
    category: "Claims Integrity",
    rawDescription:
      "Identify potential duplicate claims submitted for the same member, provider, date of service, and procedure code within a 30-day lookback window.",
    triggerCondition:
      "A new claim matches an existing claim on member ID, DOS, CPT code, and rendering provider within 30 days",
    requiredDataFields:
      "Member ID, claim ID, date of service, CPT code, rendering NPI, claim status, submission timestamp",
    correctiveAction:
      "Reject duplicate claim and notify billing team with reference to original claim ID",
    knownGaps:
      "Historical claim search API has 90-day retention limit; corrected claims may not be distinguishable from originals",
  },
  {
    ruleId: "RULE-TF-003",
    ruleTitle: "Timely Filing Deadline Exceeded",
    category: "Compliance",
    rawDescription:
      "Deny or flag claims submitted beyond the payer-specific timely filing limit. Limits vary by line of business and state mandate.",
    triggerCondition:
      "Days between date of service and claim submission date exceeds payer timely filing threshold",
    requiredDataFields:
      "Date of service, claim submission date, payer ID, line of business, state, payer filing limit config",
    correctiveAction:
      "Auto-deny claim with reason code TF-001 and include filing limit reference in remittance advice",
    knownGaps:
      "Payer filing limit configuration is maintained manually in spreadsheet; no centralized config API available",
  },
  {
    ruleId: "RULE-OON-004",
    ruleTitle: "Out-of-Network Service Without Referral",
    category: "Network",
    rawDescription:
      "Validate that specialist services rendered out-of-network include a valid referral from the member's primary care provider when required by the benefit plan.",
    triggerCondition:
      "Provider is out-of-network AND specialty visit AND no valid referral on file for the service period",
    requiredDataFields:
      "Member plan ID, provider network status, specialty type, referral ID, referral effective dates, PCP NPI",
    correctiveAction:
      "Pend claim for referral verification and request documentation from provider",
    knownGaps:
      "Referral data may exist only in legacy system; network status API does not include retroactive updates",
  },
  {
    ruleId: "RULE-COB-005",
    ruleTitle: "Coordination of Benefits Not Verified",
    category: "Eligibility",
    rawDescription:
      "Flag claims for members with secondary coverage when coordination of benefits (COB) has not been verified before claim adjudication.",
    triggerCondition:
      "Member has secondary insurance on file AND COB verification status is unverified or stale (>90 days)",
    requiredDataFields:
      "Member ID, primary payer, secondary payer, COB verification status, COB last verified date, claim type",
    correctiveAction:
      "Pend claim and route to COB verification team before payment",
    knownGaps:
      "Secondary coverage data sourced from eligibility feed updated weekly; real-time COB status API not available",
  },
  {
    ruleId: "RULE-MOD-006",
    ruleTitle: "Modifier Missing for Bilateral Procedure",
    category: "Coding",
    rawDescription:
      "Detect professional claims for bilateral procedures where the required modifier (50, LT, or RT) is missing from the billed line item.",
    triggerCondition:
      "CPT code is on bilateral procedure list AND claim line has quantity > 1 AND no valid bilateral modifier present",
    requiredDataFields:
      "CPT code, modifier codes, line item quantity, place of service, rendering NPI",
    correctiveAction:
      "Reject claim line with edit code MOD-50 and return to provider for correction",
    knownGaps:
      "Bilateral procedure code list maintained manually; modifier validation does not cross-check operative report",
  },
  {
    ruleId: "RULE-AGE-007",
    ruleTitle: "Age-Inappropriate Procedure Code",
    category: "Medical Necessity",
    rawDescription:
      "Flag claims where the billed procedure code is not appropriate for the member's age based on published age-band guidelines (e.g., screening colonoscopy before age 45).",
    triggerCondition:
      "Member age at date of service is outside the allowed age range for the billed CPT code",
    requiredDataFields:
      "Member date of birth, date of service, CPT code, age-band configuration, gender",
    correctiveAction:
      "Pend claim for medical necessity review and request clinical documentation",
    knownGaps:
      "Age-band rules stored in flat file; member DOB may be missing on supplemental claims",
  },
  {
    ruleId: "RULE-DME-008",
    ruleTitle: "DME Without Certificate of Medical Necessity",
    category: "DME / Supplies",
    rawDescription:
      "Validate that durable medical equipment (DME) claims include a valid Certificate of Medical Necessity (CMN) on file before adjudication.",
    triggerCondition:
      "Claim contains DME HCPCS code AND CMN status is missing, expired, or not linked to ordering physician",
    requiredDataFields:
      "HCPCS code, CMN number, CMN effective dates, ordering physician NPI, supplier NPI, rental vs purchase indicator",
    correctiveAction:
      "Deny claim with reason code DME-CMN and notify supplier to obtain updated CMN",
    knownGaps:
      "CMN documents stored in document management system with no structured API; manual lookup required for some suppliers",
  },
];

export const DEFAULT_RULE = PRELOADED_RULES[0];

export function getRuleById(ruleId: string): PreloadedRule | undefined {
  return PRELOADED_RULES.find((r) => r.ruleId === ruleId);
}

export function toRuleInput(rule: PreloadedRule): RuleInput {
  return {
    ruleId: rule.ruleId,
    ruleTitle: rule.ruleTitle,
    rawDescription: rule.rawDescription,
    triggerCondition: rule.triggerCondition,
    requiredDataFields: rule.requiredDataFields,
    correctiveAction: rule.correctiveAction,
    knownGaps: rule.knownGaps,
  };
}
