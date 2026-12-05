import { LOAN_LIMITS, TENURE_UNITS, VALIDATION_MESSAGES } from '../constants/loanLimits.js';
import { formatINR, formatPercentage } from './formatters.js';

/**
 * Formats a bound value according to the field type for clear user-facing error messages.
 * @param {'amount' | 'interestRate' | 'tenureYears' | 'tenureMonths'} limitKey
 * @param {number} boundValue
 * @returns {string}
 */
function formatLimitBound(limitKey, boundValue) {
  if (limitKey === 'amount') {
    return formatINR(boundValue);
  }
  if (limitKey === 'interestRate') {
    return formatPercentage(boundValue, 1);
  }
  if (limitKey === 'tenureMonths') {
    return `${boundValue} ${boundValue === 1 ? 'month' : 'months'}`;
  }
  return `${boundValue} ${boundValue === 1 ? 'year' : 'years'}`;
}

/**
 * Validates a single raw loan input string against numeric, sign, integer, and bound constraints.
 * @param {'amount' | 'interestRate' | 'tenureYears' | 'tenureMonths'} limitKey
 * @param {string | number} rawValue
 * @returns {{ isValid: boolean, value: number | null, error: string }}
 */
export function validateLoanField(limitKey, rawValue) {
  const config = LOAN_LIMITS[limitKey];
  if (!config) {
    throw new Error(`Unknown loan limit key: ${limitKey}`);
  }

  const trimmed = String(rawValue ?? '').trim();
  if (trimmed === '') {
    return {
      isValid: false,
      value: null,
      error: VALIDATION_MESSAGES.required(config.label),
    };
  }

  const numericValue = Number(trimmed);
  if (!Number.isFinite(numericValue)) {
    return {
      isValid: false,
      value: null,
      error: VALIDATION_MESSAGES.invalidNumber(config.label),
    };
  }

  if (numericValue < 0) {
    return {
      isValid: false,
      value: null,
      error: VALIDATION_MESSAGES.negative(config.label),
    };
  }

  if (config.integerOnly && !Number.isInteger(numericValue)) {
    return {
      isValid: false,
      value: null,
      error: VALIDATION_MESSAGES.integerOnly(config.label),
    };
  }

  if (numericValue < config.min) {
    return {
      isValid: false,
      value: null,
      error: VALIDATION_MESSAGES.belowMin(config.label, formatLimitBound(limitKey, config.min)),
    };
  }

  if (numericValue > config.max) {
    return {
      isValid: false,
      value: null,
      error: VALIDATION_MESSAGES.aboveMax(config.label, formatLimitBound(limitKey, config.max)),
    };
  }

  return {
    isValid: true,
    value: numericValue,
    error: '',
  };
}

/**
 * Validates all loan calculator inputs together and normalizes tenure to months.
 * @param {{ amount: string | number, interestRate: string | number, tenure: string | number, tenureUnit: string }} inputs
 * @returns {{
 *   isValid: boolean,
 *   errors: { amount: string, interestRate: string, tenure: string },
 *   parsedValues: { principal: number, annualRate: number, tenureMonths: number } | null
 * }}
 */
export function validateAllLoanInputs(inputs) {
  const tenureLimitKey =
    inputs.tenureUnit === TENURE_UNITS.MONTHS ? 'tenureMonths' : 'tenureYears';

  const amountResult = validateLoanField('amount', inputs.amount);
  const rateResult = validateLoanField('interestRate', inputs.interestRate);
  const tenureResult = validateLoanField(tenureLimitKey, inputs.tenure);

  const errors = {
    amount: amountResult.error,
    interestRate: rateResult.error,
    tenure: tenureResult.error,
  };

  const isValid = amountResult.isValid && rateResult.isValid && tenureResult.isValid;

  if (!isValid) {
    return {
      isValid: false,
      errors,
      parsedValues: null,
    };
  }

  const tenureMonths =
    inputs.tenureUnit === TENURE_UNITS.MONTHS ? tenureResult.value : tenureResult.value * 12;

  return {
    isValid: true,
    errors,
    parsedValues: {
      principal: amountResult.value,
      annualRate: rateResult.value,
      tenureMonths,
    },
  };
}
