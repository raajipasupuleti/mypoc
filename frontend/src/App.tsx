import { useCallback, useEffect, useState } from "react";
import Header from "./components/Header";
import RuleForm from "./components/RuleForm";
import ResultsPanel from "./components/ResultsPanel";
import {
  DEFAULT_RULE,
  PRELOADED_RULES,
  getRuleById,
  toRuleInput,
} from "./data/mockRules";
import { generateRuleArtifacts } from "./services/api";
import type { RuleArtifacts, RuleInput } from "./types/ruleTypes";

function App() {
  const [selectedRuleId, setSelectedRuleId] = useState(DEFAULT_RULE.ruleId);
  const [form, setForm] = useState<RuleInput>(toRuleInput(DEFAULT_RULE));
  const [artifacts, setArtifacts] = useState<RuleArtifacts | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [backendOnline, setBackendOnline] = useState<boolean | null>(null);

  useEffect(() => {
    fetch("http://localhost:4000/")
      .then((res) => setBackendOnline(res.ok))
      .catch(() => setBackendOnline(false));
  }, []);

  const handleRuleIdChange = useCallback((ruleId: string) => {
    const rule = getRuleById(ruleId);
    if (rule) {
      setSelectedRuleId(ruleId);
      setForm(toRuleInput(rule));
      setArtifacts(null);
      setError(null);
    }
  }, []);

  const handleSubmit = useCallback(async () => {
    setLoading(true);
    setError(null);
    setArtifacts(null);

    try {
      const result = await generateRuleArtifacts(form);
      setArtifacts(result);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "An unexpected error occurred"
      );
    } finally {
      setLoading(false);
    }
  }, [form]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-teal-50/30">
      <Header backendOnline={backendOnline} />

      <main className="max-w-7xl mx-auto px-6 py-8">
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-slate-900 tracking-tight">
            Convert Rules into Implementation Artifacts
          </h2>
          <p className="text-slate-500 mt-1 max-w-2xl">
            Select a preloaded Rule ID to auto-fill all fields, then generate
            structured outputs for Jira grooming, development, and QA.
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-6 items-start">
          <RuleForm
            form={form}
            rules={PRELOADED_RULES}
            selectedRuleId={selectedRuleId}
            loading={loading}
            onRuleIdChange={handleRuleIdChange}
            onSubmit={handleSubmit}
          />
          <ResultsPanel
            key={selectedRuleId + (artifacts ? "-done" : "-empty")}
            artifacts={artifacts}
            loading={loading}
            error={error}
          />
        </div>
      </main>

      <footer className="text-center py-6 text-xs text-slate-400">
        AI-Assisted Rule Onboarding POC — Demo environment. No real PHI/PII.
      </footer>
    </div>
  );
}

export default App;
