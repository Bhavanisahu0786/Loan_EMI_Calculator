/**
 * Min/max limits, step increments, default values, and validation messages
 * for the Loan EMI Calculator.
 */

export const TENURE_UNITS = {
  YEARS: 'years',
  MONTHS: 'months',
};

export const LOAN_LIMITS = {
  amount: {
    label: 'Loan Amount',
    min: 10000,
    max: 50000000,
    step: 10000,
    defaultValue: 1000000, 
  },
  interestRate: {
    label: 'Interest Rate (p.a.)',
    min: 0, 
    max: 36,
    step: 0.1,
    defaultValue: 8.5,
  },
  tenureYears: {
    label: 'Loan Tenure',
    min: 1,
    max: 30,
    step: 1,
    defaultValue: 10,
    integerOnly: true,
  },
  tenureMonths: {
    label: 'Loan Tenure',
    min: 1,
    max: 360,
    step: 1,
    defaultValue: 120,
    integerOnly: true,
  },
};

export const DEFAULT_LOAN_INPUTS = {
  amount: String(LOAN_LIMITS.amount.defaultValue),
  interestRate: String(LOAN_LIMITS.interestRate.defaultValue),
  tenure: String(LOAN_LIMITS.tenureYears.defaultValue),
  tenureUnit: TENURE_UNITS.YEARS,
};

export const QUICK_AMOUNT_PRESETS = [
  { label: '₹5L', value: 500000 },
  { label: '₹10L', value: 1000000 },
  { label: '₹25L', value: 2500000 },
  { label: '₹50L', value: 5000000 },
  { label: '₹1Cr', value: 10000000 },
];

export const VALIDATION_MESSAGES = {
  required: (label) => `${label} is required.`,
  invalidNumber: (label) => `Enter a valid numeric value for ${label.toLowerCase()}.`,
  negative: (label) => `${label} cannot be negative.`,
  integerOnly: (label) => `${label} must be a whole number.`,
  belowMin: (label, formattedMin) => `${label} must be at least ${formattedMin}.`,
  aboveMax: (label, formattedMax) => `${label} cannot exceed ${formattedMax}.`,
};
