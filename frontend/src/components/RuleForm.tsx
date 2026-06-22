import type { RuleInput } from "../types/ruleTypes";
import type { PreloadedRule } from "../data/mockRules";

interface RuleFormProps {
  form: RuleInput;
  rules: PreloadedRule[];
  selectedRuleId: string;
  loading: boolean;
  onRuleIdChange: (ruleId: string) => void;
  onSubmit: () => void;
}

const READONLY_FIELDS: {
  key: keyof RuleInput;
  label: string;
  required?: boolean;
  rows?: number;
}[] = [
  { key: "ruleTitle", label: "Rule Title", required: true },
  { key: "rawDescription", label: "Raw Rule Description", required: true, rows: 3 },
  { key: "triggerCondition", label: "Trigger Condition", required: true, rows: 2 },
  { key: "requiredDataFields", label: "Required Data Fields", rows: 2 },
  { key: "correctiveAction", label: "Corrective Action", rows: 2 },
  { key: "knownGaps", label: "Known API / Data Gaps", rows: 2 },
];

export default function RuleForm({
  form,
  rules,
  selectedRuleId,
  loading,
  onRuleIdChange,
  onSubmit,
}: RuleFormProps) {
  const selectedRule = rules.find((r) => r.ruleId === selectedRuleId);

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
      <div className="px-6 py-5 border-b border-slate-100 bg-gradient-to-r from-slate-50 to-white">
        <h2 className="text-base font-semibold text-slate-900">Rule Input</h2>
        <p className="text-sm text-slate-500 mt-0.5">
          Select a Rule ID — all fields preload automatically
        </p>
      </div>

      <div className="p-6 space-y-5">
        <div>
          <label
            htmlFor="ruleId"
            className="block text-sm font-medium text-slate-700 mb-1.5"
          >
            Rule ID <span className="text-red-500">*</span>
          </label>
          <select
            id="ruleId"
            value={selectedRuleId}
            onChange={(e) => onRuleIdChange(e.target.value)}
            disabled={loading}
            className="w-full rounded-lg border border-teal-200 bg-teal-50/30 px-3.5 py-2.5 text-sm font-medium text-slate-900 shadow-sm focus:outline-none focus:ring-2 focus:ring-teal-500/30 focus:border-teal-500 disabled:opacity-60 transition"
          >
            {rules.map((r) => (
              <option key={r.ruleId} value={r.ruleId}>
                {r.ruleId} — {r.ruleTitle}
              </option>
            ))}
          </select>
          {selectedRule && (
            <div className="flex items-center gap-2 mt-2">
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-teal-50 text-teal-700 ring-1 ring-teal-200">
                {selectedRule.category}
              </span>
              <span className="text-xs text-slate-400">
                {rules.length} preloaded rules available
              </span>
            </div>
          )}
        </div>

        <div className="grid gap-4">
          {READONLY_FIELDS.map((field) => (
            <div key={field.key}>
              <label
                htmlFor={field.key}
                className="block text-sm font-medium text-slate-700 mb-1.5"
              >
                {field.label}
                {field.required && (
                  <span className="text-red-500 ml-0.5">*</span>
                )}
              </label>
              {field.rows ? (
                <textarea
                  id={field.key}
                  rows={field.rows}
                  value={form[field.key]}
                  readOnly
                  className="w-full rounded-lg border border-slate-100 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-700 shadow-sm cursor-default resize-none"
                />
              ) : (
                <input
                  id={field.key}
                  type="text"
                  value={form[field.key]}
                  readOnly
                  className="w-full rounded-lg border border-slate-100 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-700 shadow-sm cursor-default"
                />
              )}
            </div>
          ))}
        </div>

        <button
          type="button"
          onClick={onSubmit}
          disabled={loading}
          className="w-full flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-teal-600 to-cyan-700 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-teal-600/25 hover:from-teal-700 hover:to-cyan-800 focus:outline-none focus:ring-2 focus:ring-teal-500/50 disabled:opacity-60 disabled:cursor-not-allowed transition-all active:scale-[0.98]"
        >
          {loading ? (
            <>
              <svg
                className="animate-spin h-4 w-4"
                viewBox="0 0 24 24"
                fill="none"
              >
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                />
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                />
              </svg>
              Generating Artifacts for {selectedRuleId}...
            </>
          ) : (
            <>
              <svg
                className="w-4 h-4"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M13 10V3L4 14h7v7l9-11h-7z"
                />
              </svg>
              Generate Artifacts for {selectedRuleId}
            </>
          )}
        </button>
      </div>
    </div>
  );
}
