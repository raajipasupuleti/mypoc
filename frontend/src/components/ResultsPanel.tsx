import { useState } from "react";
import type { RuleArtifacts } from "../types/ruleTypes";

interface ResultsPanelProps {
  artifacts: RuleArtifacts | null;
  loading: boolean;
  error: string | null;
}

type TabId =
  | "overview"
  | "jira"
  | "acceptance"
  | "tests"
  | "implementation";

const TABS: { id: TabId; label: string; icon: string }[] = [
  { id: "overview", label: "Overview", icon: "📋" },
  { id: "jira", label: "Jira Story", icon: "📝" },
  { id: "acceptance", label: "Acceptance Criteria", icon: "✅" },
  { id: "tests", label: "Test Scenarios", icon: "🧪" },
  { id: "implementation", label: "Implementation", icon: "⚙️" },
];

function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center h-full min-h-[420px] text-center px-8">
      <div className="w-16 h-16 rounded-2xl bg-slate-100 flex items-center justify-center mb-4">
        <svg
          className="w-8 h-8 text-slate-400"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={1.5}
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"
          />
        </svg>
      </div>
      <h3 className="text-base font-semibold text-slate-700">
        No artifacts generated yet
      </h3>
      <p className="text-sm text-slate-500 mt-1 max-w-sm">
        Select a Rule ID from the dropdown, then click Generate to see BA, Dev,
        and QA artifacts for that rule.
      </p>
    </div>
  );
}

function LoadingState() {
  return (
    <div className="flex flex-col items-center justify-center h-full min-h-[420px] text-center px-8">
      <div className="relative w-16 h-16 mb-5">
        <div className="absolute inset-0 rounded-2xl bg-teal-100 animate-pulse" />
        <div className="absolute inset-0 flex items-center justify-center">
          <svg
            className="animate-spin h-8 w-8 text-teal-600"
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
        </div>
      </div>
      <h3 className="text-base font-semibold text-slate-700">
        AI is analyzing your rule...
      </h3>
      <p className="text-sm text-slate-500 mt-1">
        Generating user stories, acceptance criteria, and test scenarios
      </p>
    </div>
  );
}

function ListCard({
  title,
  items,
  variant = "default",
}: {
  title: string;
  items: string[];
  variant?: "default" | "warning";
}) {
  return (
    <div
      className={`rounded-xl border p-4 ${
        variant === "warning"
          ? "border-amber-200 bg-amber-50/50"
          : "border-slate-200 bg-slate-50/50"
      }`}
    >
      <h4
        className={`text-sm font-semibold mb-3 ${
          variant === "warning" ? "text-amber-800" : "text-slate-800"
        }`}
      >
        {title}
      </h4>
      <ul className="space-y-2">
        {items.map((item, i) => (
          <li
            key={i}
            className="flex gap-2.5 text-sm text-slate-700 leading-relaxed"
          >
            <span
              className={`mt-1.5 w-1.5 h-1.5 rounded-full shrink-0 ${
                variant === "warning" ? "bg-amber-500" : "bg-teal-500"
              }`}
            />
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}

function NumberedList({
  items,
  accent,
  emptyMessage,
}: {
  items: string[];
  accent: string;
  emptyMessage: string;
}) {
  if (items.length === 0) {
    return (
      <p className="text-sm text-slate-500 italic text-center py-8">
        {emptyMessage}
      </p>
    );
  }

  return (
    <ol className="space-y-3">
      {items.map((item, i) => (
        <li
          key={i}
          className="flex gap-3 text-sm text-slate-700 leading-relaxed rounded-lg border border-slate-100 bg-slate-50/50 p-3"
        >
          <span
            className={`shrink-0 w-6 h-6 rounded-lg ${accent} flex items-center justify-center text-xs font-bold`}
          >
            {i + 1}
          </span>
          <span className="pt-0.5">{item}</span>
        </li>
      ))}
    </ol>
  );
}

export default function ResultsPanel({
  artifacts,
  loading,
  error,
}: ResultsPanelProps) {
  const [activeTab, setActiveTab] = useState<TabId>("overview");

  const tabCounts: Record<TabId, number> = {
    overview: 0,
    jira: artifacts ? 1 : 0,
    acceptance: artifacts?.acceptanceCriteria.length ?? 0,
    tests: artifacts?.testScenarios.length ?? 0,
    implementation: artifacts?.implementationNotes.length ?? 0,
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col min-h-[600px]">
      <div className="px-6 py-5 border-b border-slate-100 bg-gradient-to-r from-slate-50 to-white">
        <h2 className="text-base font-semibold text-slate-900">
          Generated Artifacts
        </h2>
        <p className="text-sm text-slate-500 mt-0.5">
          Structured BA, Dev, and QA outputs
        </p>
      </div>

      {artifacts && !loading && (
        <div className="flex gap-1 px-4 pt-3 pb-0 overflow-x-auto border-b border-slate-100">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-t-lg whitespace-nowrap transition ${
                activeTab === tab.id
                  ? "bg-white text-teal-700 border border-b-0 border-slate-200 -mb-px relative z-10"
                  : "text-slate-500 hover:text-slate-700 hover:bg-slate-50"
              }`}
            >
              <span>{tab.icon}</span>
              {tab.label}
              {tabCounts[tab.id] > 0 && tab.id !== "overview" && (
                <span className="ml-1 px-1.5 py-0.5 rounded-full bg-slate-100 text-slate-600 text-[10px] font-semibold">
                  {tabCounts[tab.id]}
                </span>
              )}
            </button>
          ))}
        </div>
      )}

      <div className="flex-1 p-6 overflow-y-auto">
        {error && (
          <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            <strong className="font-semibold">Error: </strong>
            {error}
          </div>
        )}

        {loading && <LoadingState />}

        {!loading && !artifacts && !error && <EmptyState />}

        {!loading && artifacts && (
          <div className="animate-fade-in">
            {activeTab === "overview" && (
              <div className="space-y-5">
                <div className="rounded-xl border border-teal-200 bg-gradient-to-br from-teal-50 to-cyan-50/50 p-5">
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-teal-700 mb-2">
                    Plain English Summary
                  </h4>
                  <p className="text-sm text-slate-800 leading-relaxed">
                    {artifacts.plainEnglishSummary}
                  </p>
                </div>
                <ListCard
                  title="Required Data Elements"
                  items={artifacts.requiredDataElements}
                />
                <ListCard
                  title="Possible API / Data Gaps"
                  items={artifacts.possibleApiDataGaps}
                  variant="warning"
                />
              </div>
            )}

            {activeTab === "jira" && (
              <div className="rounded-xl border border-blue-200 bg-gradient-to-br from-blue-50 to-indigo-50/50 p-5 space-y-4">
                <div>
                  <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-blue-100 text-blue-700 mb-2">
                    Jira User Story
                  </span>
                  <h4 className="text-lg font-semibold text-slate-900">
                    {artifacts.jiraUserStory.title}
                  </h4>
                </div>
                <div className="rounded-lg bg-white/80 border border-blue-100 p-4">
                  <p className="text-sm text-slate-800 leading-relaxed italic">
                    {artifacts.jiraUserStory.story}
                  </p>
                </div>
                <div>
                  <h5 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                    Business Value
                  </h5>
                  <p className="text-sm text-slate-700 leading-relaxed">
                    {artifacts.jiraUserStory.businessValue}
                  </p>
                </div>
              </div>
            )}

            {activeTab === "acceptance" && (
              <div>
                <h4 className="text-xs font-semibold uppercase tracking-wider text-emerald-700 mb-4">
                  Acceptance Criteria (Given / When / Then)
                </h4>
                <NumberedList
                  items={artifacts.acceptanceCriteria}
                  accent="bg-emerald-100 text-emerald-700"
                  emptyMessage="No acceptance criteria were generated."
                />
              </div>
            )}

            {activeTab === "tests" && (
              <div>
                <h4 className="text-xs font-semibold uppercase tracking-wider text-violet-700 mb-4">
                  QA Test Scenarios
                </h4>
                <NumberedList
                  items={artifacts.testScenarios}
                  accent="bg-violet-100 text-violet-700"
                  emptyMessage="No test scenarios were generated."
                />
              </div>
            )}

            {activeTab === "implementation" && (
              <div>
                <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-600 mb-4">
                  Developer Implementation Notes
                </h4>
                <NumberedList
                  items={artifacts.implementationNotes}
                  accent="bg-slate-200 text-slate-700"
                  emptyMessage="No implementation notes were generated."
                />
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
