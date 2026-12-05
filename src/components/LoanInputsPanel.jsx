import { useLayoutEffect, useRef } from 'react';
import { LOAN_LIMITS, QUICK_AMOUNT_PRESETS, TENURE_UNITS } from '../constants/loanLimits.js';
import { formatCompactINR, formatIndianNumber, parseAmountInput } from '../utils/formatters.js';

function getSliderProgress(rawValue, min, max) {
  const num = Number(rawValue);
  if (!Number.isFinite(num) || max <= min) return 0;
  return ((Math.min(max, Math.max(min, num)) - min) / (max - min)) * 100;
}

function SliderInputField({
  id, label, value, min, max, step, error, prefix, suffix, headerAction,
  minLabel, maxLabel, helperText, formatDisplay, parseInput, inputMode = 'decimal', onChange, children,
}) {
  const inputRef = useRef(null);
  const caretOffsetRef = useRef(null);
  const errorId = `${id}-error`;
  const parsed = Number(value);
  const sliderValue = Number.isFinite(parsed) && value !== '' ? Math.min(max, Math.max(min, parsed)) : min;
  const displayValue = formatDisplay ? formatDisplay(value) : value;

  useLayoutEffect(() => {
    if (caretOffsetRef.current === null || !inputRef.current) return;
    if (document.activeElement !== inputRef.current) {
      caretOffsetRef.current = null;
      return;
    }
    const targetCount = caretOffsetRef.current;
    caretOffsetRef.current = null;
    let pos = 0;
    let seen = 0;
    while (pos < displayValue.length && seen < targetCount) {
      if (displayValue[pos] !== ',') seen += 1;
      pos += 1;
    }
    inputRef.current.setSelectionRange(pos, pos);
  }, [displayValue]);

  const handleTextChange = (e) => {
    if (!parseInput) return onChange(e.target.value);
    const raw = e.target.value;
    const caret = e.target.selectionStart ?? raw.length;
    // Preserve logical cursor offset across Indian comma insertions/removals
    caretOffsetRef.current = raw.slice(0, caret).replace(/,/g, '').length;
    return onChange(parseInput(raw));
  };

  const boxBorder = error
    ? 'border-rose-500 focus-within:border-rose-600 focus-within:ring-2 focus-within:ring-rose-500/15'
    : 'border-slate-300 hover:border-slate-400 focus-within:border-teal-700 focus-within:ring-2 focus-within:ring-teal-700/15';

  return (
    <div className="space-y-1.5 md:space-y-2">
      <div className="flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-1.5 md:gap-2.5">
          <label htmlFor={id} className="truncate text-xs font-semibold text-slate-800 md:text-sm">{label}</label>
          {headerAction}
        </div>
        <div className={`flex shrink-0 items-center rounded-lg border bg-white px-2.5 py-1 shadow-2xs transition-colors md:px-3 md:py-1.5 ${boxBorder}`}>
          {prefix && <span className="mr-1 text-xs font-semibold text-slate-500 select-none md:mr-1.5 md:text-sm">{prefix}</span>}
          <input
            ref={inputRef}
            id={id}
            type={formatDisplay ? 'text' : 'number'}
            inputMode={inputMode}
            min={formatDisplay ? undefined : min}
            max={formatDisplay ? undefined : max}
            step={formatDisplay ? undefined : step}
            value={displayValue}
            onChange={handleTextChange}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? errorId : undefined}
            className="w-24 bg-transparent text-right text-xs font-semibold text-slate-900 tabular-nums focus:outline-none md:w-32 md:text-sm"
          />
          {suffix && <span className="ml-1 text-[11px] font-semibold text-slate-500 select-none md:ml-1.5 md:text-xs">{suffix}</span>}
        </div>
      </div>

      <input
        type="range" min={min} max={max} step={step} value={sliderValue}
        onChange={(e) => onChange(e.target.value)}
        aria-label={`${label} slider`}
        style={{ '--range-progress': `${getSliderProgress(value, min, max)}%` }}
        className="emi-range"
      />

      <div className="flex items-center justify-between gap-2 text-[11px] text-slate-500 md:grid md:grid-cols-3 md:text-xs">
        <span className="text-left font-medium">{minLabel}</span>
        <span className="whitespace-nowrap text-center font-medium text-slate-700">{helperText || ''}</span>
        <span className="text-right font-medium">{maxLabel}</span>
      </div>

      {children}
      {error && <p id={errorId} role="alert" className="text-[11px] font-medium text-rose-600 md:text-xs">{error}</p>}
    </div>
  );
}

export default function LoanInputsPanel({ inputs, errors, onFieldChange, onTenureUnitChange, onReset }) {
  const isMonths = inputs.tenureUnit === TENURE_UNITS.MONTHS;
  const tenureConfig = isMonths ? LOAN_LIMITS.tenureMonths : LOAN_LIMITS.tenureYears;
  const tenureValue = Number(inputs.tenure);
  const tenureHelperText =
    Number.isInteger(tenureValue) && tenureValue > 0 && !errors.tenure
      ? isMonths
        ? `≈ ${(tenureValue / 12).toFixed(1).replace(/\.0$/, '')} ${tenureValue === 12 ? 'year' : 'years'}`
        : `${tenureValue * 12} months`
      : '';

  return (
    <section aria-label="Loan parameters" className="flex h-full flex-col p-3.5 md:p-6 lg:p-7">
      <div className="flex items-center justify-between border-b border-slate-200 pb-2.5 md:pb-3.5">
        <div>
          <h2 className="text-sm font-semibold text-slate-900 md:text-lg">Loan Details</h2>
          <p className="text-[11px] text-slate-600 md:text-xs">Adjust sliders or type values directly</p>
        </div>
        <button
          type="button" onClick={onReset}
          className="group inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 shadow-2xs transition-all duration-150 hover:border-teal-600 hover:bg-teal-50/70 hover:text-teal-800 hover:shadow-xs active:scale-[0.98] md:gap-1.5 md:px-3 md:py-1.5 md:text-xs"
        >
          <svg
            className="h-3 w-3 text-slate-500 transition-transform duration-300 group-hover:rotate-180 group-hover:text-teal-700 md:h-3.5 md:w-3.5"
            viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 9.5a5.5 5.5 0 0 1 9.4-3.9L15.5 7M15.5 4v3h-3" />
            <path strokeLinecap="round" strokeLinejoin="round" d="M15.5 10.5a5.5 5.5 0 0 1-9.4 3.9L4.5 13M4.5 16v-3h3" />
          </svg>
          Reset
        </button>
      </div>

      <div className="flex flex-1 flex-col justify-between gap-3.5 pt-3 md:gap-5 md:pt-5">
        <SliderInputField
          id="loan-amount" label={LOAN_LIMITS.amount.label} value={inputs.amount}
          min={LOAN_LIMITS.amount.min} max={LOAN_LIMITS.amount.max} step={LOAN_LIMITS.amount.step}
          error={errors.amount} prefix="₹" inputMode="numeric"
          formatDisplay={formatIndianNumber} parseInput={parseAmountInput}
          minLabel={formatCompactINR(LOAN_LIMITS.amount.min)} maxLabel={formatCompactINR(LOAN_LIMITS.amount.max)}
          onChange={(val) => onFieldChange('amount', val)}
        >
          <div className="grid grid-cols-5 gap-1.5 pt-0.5 md:flex md:flex-wrap md:gap-2">
            {QUICK_AMOUNT_PRESETS.map((preset) => (
              <button
                key={preset.value} type="button" onClick={() => onFieldChange('amount', String(preset.value))}
                className={`cursor-pointer rounded-md border px-1.5 py-1 text-center text-[11px] font-semibold transition-colors md:px-2.5 md:py-1 md:text-xs ${
                  Number(inputs.amount) === preset.value
                    ? 'border-teal-700 bg-teal-700 text-white shadow-xs'
                    : 'border-slate-300 bg-white text-slate-700 shadow-2xs hover:border-slate-400 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                {preset.label}
              </button>
            ))}
          </div>
        </SliderInputField>

        <SliderInputField
          id="interest-rate" label={LOAN_LIMITS.interestRate.label} value={inputs.interestRate}
          min={LOAN_LIMITS.interestRate.min} max={LOAN_LIMITS.interestRate.max} step={LOAN_LIMITS.interestRate.step}
          error={errors.interestRate} suffix="%"
          minLabel={`${LOAN_LIMITS.interestRate.min}%`} maxLabel={`${LOAN_LIMITS.interestRate.max}%`}
          helperText={Number(inputs.interestRate) === 0 && !errors.interestRate ? '0% Interest-free' : ''}
          onChange={(val) => onFieldChange('interestRate', val)}
        />

        <SliderInputField
          id="loan-tenure" label={tenureConfig.label} value={inputs.tenure}
          min={tenureConfig.min} max={tenureConfig.max} step={tenureConfig.step}
          error={errors.tenure} suffix={isMonths ? 'Mo' : 'Yr'}
          minLabel={`${tenureConfig.min} ${isMonths ? 'mo' : 'yr'}`}
          maxLabel={`${tenureConfig.max} ${isMonths ? 'mo' : 'yrs'}`}
          helperText={tenureHelperText}
          headerAction={
            <div role="group" aria-label="Tenure unit" className="inline-flex shrink-0 rounded-md border border-slate-300 bg-slate-100 p-0.5 text-[11px] md:rounded-lg md:text-xs">
              {[{ key: TENURE_UNITS.YEARS, label: 'Yr' }, { key: TENURE_UNITS.MONTHS, label: 'Mo' }].map((option) => (
                <button
                  key={option.key} type="button" onClick={() => onTenureUnitChange(option.key)}
                  aria-pressed={inputs.tenureUnit === option.key}
                  className={`cursor-pointer rounded-sm px-1.5 py-0.5 font-semibold transition-colors md:rounded-md md:px-2 ${
                    inputs.tenureUnit === option.key
                      ? 'bg-white text-teal-800 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {option.label}
                </button>
              ))}
            </div>
          }
          onChange={(val) => onFieldChange('tenure', val)}
        />
      </div>
    </section>
  );
}
