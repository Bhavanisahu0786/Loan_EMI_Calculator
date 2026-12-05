import { useMemo, useState } from 'react';
import {
  DEFAULT_LOAN_INPUTS,
  LOAN_LIMITS,
  TENURE_UNITS,
} from '../constants/loanLimits.js';
import { calculateEmi } from '../utils/emiCalculator.js';
import { validateAllLoanInputs } from '../utils/validators.js';
import AmortizationModal from './AmortizationModal.jsx';
import EmiResultsPanel from './EmiResultsPanel.jsx';
import LoanInputsPanel from './LoanInputsPanel.jsx';

export default function CalculatorCard() {
  const [inputs, setInputs] = useState(DEFAULT_LOAN_INPUTS);
  const [isScheduleOpen, setIsScheduleOpen] = useState(false);

  const validation = useMemo(() => validateAllLoanInputs(inputs), [inputs]);

  const emiResult = useMemo(() => {
    if (!validation.isValid || !validation.parsedValues) {
      return null;
    }
    return calculateEmi(validation.parsedValues);
  }, [validation]);

  const handleFieldChange = (field, value) => {
    setInputs((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleTenureUnitChange = (nextUnit) => {
    setInputs((prev) => {
      if (prev.tenureUnit === nextUnit) {
        return prev;
      }

      const currentTenure = Number(prev.tenure);
      if (!Number.isFinite(currentTenure) || currentTenure <= 0) {
        const defaultLimit =
          nextUnit === TENURE_UNITS.MONTHS ? LOAN_LIMITS.tenureMonths : LOAN_LIMITS.tenureYears;
        return {
          ...prev,
          tenureUnit: nextUnit,
          tenure: String(defaultLimit.defaultValue),
        };
      }

      if (nextUnit === TENURE_UNITS.MONTHS) {
        const months = Math.min(
          LOAN_LIMITS.tenureMonths.max,
          Math.max(LOAN_LIMITS.tenureMonths.min, Math.round(currentTenure * 12))
        );
        return {
          ...prev,
          tenureUnit: nextUnit,
          tenure: String(months),
        };
      }

      const years = Math.min(
        LOAN_LIMITS.tenureYears.max,
        Math.max(LOAN_LIMITS.tenureYears.min, Math.round(currentTenure / 12))
      );
      return {
        ...prev,
        tenureUnit: nextUnit,
        tenure: String(years),
      };
    });
  };

  const handleReset = () => {
    setInputs(DEFAULT_LOAN_INPUTS);
  };

  return (
    <>
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-md shadow-slate-300/40 md:rounded-2xl">
        <div className="grid grid-cols-1 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <LoanInputsPanel
              inputs={inputs}
              errors={validation.errors}
              onFieldChange={handleFieldChange}
              onTenureUnitChange={handleTenureUnitChange}
              onReset={handleReset}
            />
          </div>

          <div className="lg:col-span-5">
            <EmiResultsPanel
              isValid={validation.isValid}
              result={emiResult}
              onOpenSchedule={() => setIsScheduleOpen(true)}
            />
          </div>
        </div>
      </div>

      <AmortizationModal
        isOpen={isScheduleOpen && validation.isValid}
        onClose={() => setIsScheduleOpen(false)}
        loanParams={validation.parsedValues}
        monthlyEmi={emiResult?.monthlyEmi ?? 0}
      />
    </>
  );
}
