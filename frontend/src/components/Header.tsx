interface HeaderProps {
  backendOnline: boolean | null;
}

export default function Header({ backendOnline }: HeaderProps) {
  return (
    <header className="border-b border-slate-200/80 bg-white/80 backdrop-blur-md sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-teal-600 to-cyan-700 flex items-center justify-center shadow-lg shadow-teal-600/20">
            <svg
              className="w-5 h-5 text-white"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
              />
            </svg>
          </div>
          <div>
            <h1 className="text-lg font-semibold text-slate-900 tracking-tight">
              AI-Assisted Rule Onboarding
            </h1>
            <p className="text-xs text-slate-500">
              Healthcare rule validation POC
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <span className="hidden sm:inline text-xs text-slate-400 font-medium uppercase tracking-wider">
            POC Demo
          </span>
          <div
            className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium ${
              backendOnline === null
                ? "bg-slate-100 text-slate-500"
                : backendOnline
                  ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200"
                  : "bg-red-50 text-red-700 ring-1 ring-red-200"
            }`}
          >
            <span
              className={`w-2 h-2 rounded-full ${
                backendOnline === null
                  ? "bg-slate-400 animate-pulse"
                  : backendOnline
                    ? "bg-emerald-500"
                    : "bg-red-500"
              }`}
            />
            {backendOnline === null
              ? "Checking..."
              : backendOnline
                ? "Backend Online"
                : "Backend Offline"}
          </div>
        </div>
      </div>
    </header>
  );
}
