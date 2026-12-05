/**
 * Pure EMI math utilities supporting standard reducing-balance EMI
 * as well as 0% interest loans, plus monthly/yearly amortization schedules.
 */

/**
 * Computes monthly EMI, total interest, total payment, and percentage breakdown.
 * @param {{ principal: number, annualRate: number, tenureMonths: number }} params
 * @returns {{
 *   monthlyEmi: number,
 *   totalPrincipal: number,
 *   totalInterest: number,
 *   totalPayment: number,
 *   principalPercentage: number,
 *   interestPercentage: number,
 *   tenureMonths: number
 * }}
 */
export function calculateEmi({ principal, annualRate, tenureMonths }) {
  if (!Number.isFinite(principal) || principal <= 0 || !Number.isInteger(tenureMonths) || tenureMonths <= 0) {
    return {
      monthlyEmi: 0,
      totalPrincipal: 0,
      totalInterest: 0,
      totalPayment: 0,
      principalPercentage: 100,
      interestPercentage: 0,
      tenureMonths: 0,
    };
  }

  const safeAnnualRate = Number.isFinite(annualRate) && annualRate >= 0 ? annualRate : 0;
  const monthlyRate = safeAnnualRate / 12 / 100;

  let monthlyEmi;
  if (monthlyRate === 0) {
    // 0% interest loan: equal principal division without 0/0 indeterminacy
    monthlyEmi = principal / tenureMonths;
  } else {
    const compoundFactor = Math.pow(1 + monthlyRate, tenureMonths);
    monthlyEmi = (principal * monthlyRate * compoundFactor) / (compoundFactor - 1);
  }

  const totalPayment = monthlyEmi * tenureMonths;
  const totalInterest = Math.max(0, totalPayment - principal);
  const principalPercentage = totalPayment > 0 ? (principal / totalPayment) * 100 : 100;
  const interestPercentage = totalPayment > 0 ? (totalInterest / totalPayment) * 100 : 0;

  return {
    monthlyEmi,
    totalPrincipal: principal,
    totalInterest,
    totalPayment,
    principalPercentage,
    interestPercentage,
    tenureMonths,
  };
}

/**
 * Generates a full month-by-month amortization schedule.
 * @param {{ principal: number, annualRate: number, tenureMonths: number }} params
 * @returns {Array<{
 *   month: number,
 *   emi: number,
 *   principalPaid: number,
 *   interestPaid: number,
 *   remainingBalance: number
 * }>}
 */
export function generateAmortizationSchedule({ principal, annualRate, tenureMonths }) {
  const { monthlyEmi } = calculateEmi({ principal, annualRate, tenureMonths });
  if (monthlyEmi <= 0 || tenureMonths <= 0) {
    return [];
  }

  const monthlyRate = annualRate > 0 ? annualRate / 12 / 100 : 0;
  const schedule = [];
  let balance = principal;

  for (let month = 1; month <= tenureMonths; month += 1) {
    const interestPaid = monthlyRate === 0 ? 0 : balance * monthlyRate;
    const isFinalMonth = month === tenureMonths;
    const principalPaid = isFinalMonth ? balance : Math.min(balance, monthlyEmi - interestPaid);
    const emiForMonth = isFinalMonth ? principalPaid + interestPaid : monthlyEmi;
    balance = isFinalMonth ? 0 : Math.max(0, balance - principalPaid);

    schedule.push({
      month,
      emi: emiForMonth,
      principalPaid,
      interestPaid,
      remainingBalance: balance,
    });
  }

  return schedule;
}

/**
 * Aggregates a monthly amortization schedule into yearly rows.
 * @param {ReturnType<typeof generateAmortizationSchedule>} monthlySchedule
 * @returns {Array<{
 *   year: number,
 *   monthsCount: number,
 *   totalPaid: number,
 *   principalPaid: number,
 *   interestPaid: number,
 *   endingBalance: number
 * }>}
 */
export function groupScheduleByYear(monthlySchedule) {
  const years = [];

  for (let i = 0; i < monthlySchedule.length; i += 12) {
    const chunk = monthlySchedule.slice(i, i + 12);
    const yearNumber = Math.floor(i / 12) + 1;

    const totals = chunk.reduce(
      (acc, row) => ({
        totalPaid: acc.totalPaid + row.emi,
        principalPaid: acc.principalPaid + row.principalPaid,
        interestPaid: acc.interestPaid + row.interestPaid,
      }),
      { totalPaid: 0, principalPaid: 0, interestPaid: 0 }
    );

    years.push({
      year: yearNumber,
      monthsCount: chunk.length,
      totalPaid: totals.totalPaid,
      principalPaid: totals.principalPaid,
      interestPaid: totals.interestPaid,
      endingBalance: chunk[chunk.length - 1].remainingBalance,
    });
  }

  return years;
}
