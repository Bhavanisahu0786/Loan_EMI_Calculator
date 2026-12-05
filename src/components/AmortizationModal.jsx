import { useEffect, useMemo, useState } from 'react';
import { generateAmortizationSchedule, groupScheduleByYear } from '../utils/emiCalculator.js';
import { formatINR, formatPercentage } from '../utils/formatters.js';

const VIEW_MODES = {
  YEARLY: 'yearly',
  MONTHLY: 'monthly',
};

export default function AmortizationModal({ isOpen, onClose, loanParams, monthlyEmi }) {
  const [viewMode, setViewMode] = useState(VIEW_MODES.YEARLY);

  const monthlySchedule = useMemo(() => {
    if (!isOpen || !loanParams) return [];
    return generateAmortizationSchedule(loanParams);
  }, [isOpen, loanParams]);

  const yearlySchedule = useMemo(() => groupScheduleByYear(monthlySchedule), [monthlySchedule]);

  useEffect(() => {
    if (!isOpen) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onClose();
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen || !loanParams) return null;

  const isYearly = viewMode === VIEW_MODES.YEARLY;
  const rows = isYearly ? yearlySchedule : monthlySchedule;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="amortization-modal-title"
    >
      <div
        className="flex max-h-[88vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 px-6 py-4">
          <div>
            <h2 id="amortization-modal-title" className="text-lg font-bold text-slate-900">
              Repayment Amortization Schedule
            </h2>
            <p className="text-xs text-slate-500">
              Principal {formatINR(loanParams.principal)} • {formatPercentage(loanParams.annualRate, 1)} p.a. •{' '}
              {loanParams.tenureMonths} months • EMI {formatINR(monthlyEmi)}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5 text-xs">
              {[
                { key: VIEW_MODES.YEARLY, label: 'Yearly' },
                { key: VIEW_MODES.MONTHLY, label: 'Monthly' },
              ].map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setViewMode(tab.key)}
                  className={`rounded-md px-3 py-1 font-semibold transition-colors ${
                    viewMode === tab.key
                      ? 'bg-white text-teal-800 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close schedule modal"
              className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
            >
              <svg className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                <path d="M6.28 5.22a.75.75 0 00-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 101.06 1.06L10 11.06l3.72 3.72a.75.75 0 101.06-1.06L11.06 10l3.72-3.72a.75.75 0 00-1.06-1.06L10 8.94 6.28 5.22z" />
              </svg>
            </button>
          </div>
        </div>

        <div className="overflow-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead className="sticky top-0 z-10 bg-slate-50 text-xs font-semibold tracking-wider text-slate-600 uppercase shadow-2xs">
              <tr>
                <th className="px-6 py-3">{isYearly ? 'Year' : 'Month'}</th>
                <th className="px-4 py-3 text-right">Principal</th>
                <th className="px-4 py-3 text-right">Interest</th>
                <th className="px-4 py-3 text-right">Total Payment</th>
                <th className="px-6 py-3 text-right">Ending Balance</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 tabular-nums">
              {rows.map((row) => (
                <tr key={isYearly ? row.year : row.month} className="hover:bg-teal-50/40">
                  <td className="px-6 py-3 font-medium text-slate-900">
                    {isYearly ? `Year ${row.year}` : `Month ${row.month}`}
                  </td>
                  <td className="px-4 py-3 text-right text-teal-800">{formatINR(row.principalPaid)}</td>
                  <td className="px-4 py-3 text-right text-amber-700">{formatINR(row.interestPaid)}</td>
                  <td className="px-4 py-3 text-right font-medium text-slate-900">
                    {formatINR(isYearly ? row.totalPaid : row.emi)}
                  </td>
                  <td className="px-6 py-3 text-right text-slate-600">
                    {formatINR(isYearly ? row.endingBalance : row.remainingBalance)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
