import { Router, Request, Response } from "express";
import { generateRuleArtifacts } from "../services/aiService";
import { REQUIRED_RULE_FIELDS, RuleInput } from "../types/ruleTypes";

const router = Router();

function getMissingRequiredFields(body: Record<string, unknown>): string[] {
  return REQUIRED_RULE_FIELDS.filter((field) => {
    const value = body[field];
    return typeof value !== "string" || value.trim() === "";
  });
}

router.post("/generate-rule-artifacts", async (req: Request, res: Response) => {
  const missingFields = getMissingRequiredFields(req.body);

  if (missingFields.length > 0) {
    return res.status(400).json({
      error: "Missing required input fields",
      missingFields,
    });
  }

  if (!process.env.OPENAI_API_KEY) {
    return res.status(500).json({
      error: "OPENAI_API_KEY is not configured",
    });
  }

  const input: RuleInput = {
    ruleId: req.body.ruleId.trim(),
    ruleTitle: req.body.ruleTitle.trim(),
    rawDescription: req.body.rawDescription.trim(),
    triggerCondition: req.body.triggerCondition.trim(),
    requiredDataFields: req.body.requiredDataFields?.trim() || "",
    correctiveAction: req.body.correctiveAction?.trim() || "",
    knownGaps: req.body.knownGaps?.trim() || "",
  };

  try {
    const artifacts = await generateRuleArtifacts(input);
    return res.json(artifacts);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unknown error occurred";

    if (message === "OPENAI_API_KEY is not configured") {
      return res.status(500).json({ error: message });
    }

    if (
      message.startsWith("OpenAI returned") ||
      message === "OpenAI API call failed"
    ) {
      return res.status(502).json({ error: message });
    }

    return res.status(500).json({ error: "Failed to generate rule artifacts" });
  }
});

export default router;
