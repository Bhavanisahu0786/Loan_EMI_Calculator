import { formatINR, formatPercentage } from '../utils/formatters.js';

const DONUT_RADIUS = 54;
const DONUT_CIRCUMFERENCE = 2 * Math.PI * DONUT_RADIUS;

function BreakdownRow({ label, value, dotColorClass, emphasized = false }) {
  return (
    <div
      className={`flex items-center justify-between py-2 md:py-2.5 ${
        emphasized ? 'border-t border-slate-200 font-semibold text-slate-900' : 'text-slate-700'
      }`}
    >
      <span className="flex items-center gap-2 text-xs md:text-sm">
        {dotColorClass && <span className={`h-2 w-2 rounded-full md:h-2.5 md:w-2.5 ${dotColorClass}`} aria-hidden="true" />}
        <span>{label}</span>
      </span>
      <span className="text-xs font-semibold text-slate-900 tabular-nums md:text-sm">{value}</span>
    </div>
  );
}

export default function EmiResultsPanel({ isValid, result, onOpenSchedule }) {
  const principalRatio = isValid && result ? Math.min(100, Math.max(0, result.principalPercentage)) : 100;
  const principalDash = (principalRatio / 100) * DONUT_CIRCUMFERENCE;
  const interestDash = DONUT_CIRCUMFERENCE - principalDash;

  return (
    <section
      aria-label="EMI calculation results"
      className="flex h-full flex-col justify-between rounded-b-xl border-t border-slate-200 bg-slate-50 p-3.5 md:rounded-b-2xl md:p-6 lg:rounded-r-2xl lg:rounded-bl-none lg:border-t-0 lg:border-l lg:border-slate-200 lg:p-7"
    >
      <div className="space-y-2.5 md:space-y-4">
        <div className="rounded-xl bg-gradient-to-br from-teal-800 via-teal-800 to-emerald-900 px-4 py-3 text-white shadow-sm md:px-5 md:py-4">
          <div className="flex items-baseline justify-between gap-2">
            <p className="text-[11px] font-semibold tracking-wider text-emerald-200 uppercase md:text-xs">Monthly EMI</p>
            {isValid && result && (
              <p className="text-[11px] font-medium text-emerald-100/90 md:text-xs">{result.tenureMonths} installments</p>
            )}
          </div>
          {isValid && result ? (
            <p className="mt-1 text-2xl font-bold tracking-tight text-white tabular-nums md:mt-1.5 md:text-4xl">
              {formatINR(result.monthlyEmi)}
            </p>
          ) : (
            <p className="mt-1 text-xl font-bold tracking-tight text-emerald-100 md:mt-1.5 md:text-2xl">
              -- <span className="text-xs font-normal">Fix highlighted inputs</span>
            </p>
          )}
        </div>

        <div className="flex flex-row items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-3 shadow-2xs md:gap-5 md:p-4">
          <div className="relative flex h-24 w-24 shrink-0 items-center justify-center md:h-32 md:w-32">
            <svg viewBox="0 0 140 140" className="h-full w-full -rotate-90" role="img" aria-label="Principal vs Interest chart">
              <circle cx="70" cy="70" r={DONUT_RADIUS} fill="transparent" stroke="#e2e8f0" strokeWidth="14" />
              {isValid && result && result.interestPercentage > 0 && (
                <circle
                  cx="70"
                  cy="70"
                  r={DONUT_RADIUS}
                  fill="transparent"
                  stroke="#f59e0b"
                  strokeWidth="14"
                  strokeDasharray={`${interestDash} ${DONUT_CIRCUMFERENCE}`}
                  strokeDashoffset={-principalDash}
                  className="donut-segment"
                />
              )}
              <circle
                cx="70"
                cy="70"
                r={DONUT_RADIUS}
                fill="transparent"
                stroke={isValid ? '#0f766e' : '#cbd5e1'}
                strokeWidth="14"
                strokeDasharray={`${principalDash} ${DONUT_CIRCUMFERENCE}`}
                strokeLinecap="butt"
                className="donut-segment"
              />
            </svg>

            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
              <span className="text-[10px] font-medium text-slate-600 md:text-[11px]">Principal</span>
              <span className="text-xs font-bold text-slate-900 tabular-nums md:text-sm">
                {isValid && result ? formatPercentage(result.principalPercentage, 1) : '--'}
              </span>
            </div>
          </div>

          <div className="w-full space-y-1.5 text-xs md:space-y-2.5">
            <div className="flex items-center justify-between rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 md:px-3 md:py-2">
              <span className="flex items-center gap-2 font-semibold text-slate-700">
                <span className="h-2 w-2 rounded-full bg-teal-700 md:h-2.5 md:w-2.5" aria-hidden="true" />
                Principal
              </span>
              <span className="font-bold text-slate-900 tabular-nums">
                {isValid && result ? formatPercentage(result.principalPercentage, 1) : '--'}
              </span>
            </div>
            <div className="flex items-center justify-between rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 md:px-3 md:py-2">
              <span className="flex items-center gap-2 font-semibold text-slate-700">
                <span className="h-2 w-2 rounded-full bg-amber-500 md:h-2.5 md:w-2.5" aria-hidden="true" />
                Interest
              </span>
              <span className="font-bold text-slate-900 tabular-nums">
                {isValid && result ? formatPercentage(result.interestPercentage, 1) : '--'}
              </span>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white px-3.5 py-0.5 shadow-2xs md:px-5 md:py-1.5">
          <BreakdownRow
            label="Principal Amount"
            value={isValid && result ? formatINR(result.totalPrincipal) : '--'}
            dotColorClass="bg-teal-700"
          />
          <BreakdownRow
            label="Total Interest"
            value={isValid && result ? formatINR(result.totalInterest) : '--'}
            dotColorClass="bg-amber-500"
          />
          <BreakdownRow
            label="Total Payment"
            value={isValid && result ? formatINR(result.totalPayment) : '--'}
            emphasized
          />
        </div>
      </div>

      <div className="mt-2.5 md:mt-4">
        <button
          type="button"
          onClick={onOpenSchedule}
          disabled={!isValid}
          className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-teal-700 bg-white px-4 py-2.5 text-xs font-semibold text-teal-800 shadow-2xs transition-colors hover:bg-teal-700 hover:text-white disabled:cursor-not-allowed disabled:border-slate-300 disabled:bg-slate-100 disabled:text-slate-400 md:py-3 md:text-sm"
        >
          <svg className="h-3.5 w-3.5 md:h-4 md:w-4" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
            <path
              fillRule="evenodd"
              d="M5.75 2a.75.75 0 01.75.75V4h7V2.75a.75.75 0 011.5 0V4h.25A2.75 2.75 0 0118 6.75v8.5A2.75 2.75 0 0115.25 18H4.75A2.75 2.75 0 012 15.25v-8.5A2.75 2.75 0 014.75 4H5V2.75A.75.75 0 015.75 2zm-1 5.5c-.69 0-1.25.56-1.25 1.25v6.5c0 .69.56 1.25 1.25 1.25h10.5c.69 0 1.25-.56 1.25-1.25v-6.5c0-.69-.56-1.25-1.25-1.25H4.75z"
              clipRule="evenodd"
            />
          </svg>
          View Amortization Schedule
        </button>
      </div>
    </section>
  );
}
