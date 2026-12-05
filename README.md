# Loan EMI Calculator (Credit Samadhaan)

A responsive React + Tailwind CSS Loan EMI Calculator built with clean modular architecture, Indian Rupee (`en-IN`) formatting, real-time input validation, interactive sliders, a Principal vs. Interest donut breakdown, and a yearly/monthly amortization schedule modal.

## Preview

![Loan EMI Calculator Preview](./image.png)

## Folder Structure

```text
loan-emi-calculator/
├── public/
│   └── favicon.svg
├── src/
│   ├── components/
│   │   ├── CalculatorCard.jsx       # Main 2-column container (Inputs + Results)
│   │   ├── LoanInputsPanel.jsx      # Amount, Interest Rate, Tenure inputs + sliders + validation errors
│   │   ├── EmiResultsPanel.jsx      # Monthly EMI card, Donut chart, breakdown rows + schedule trigger
│   │   └── AmortizationModal.jsx    # Yearly & monthly repayment schedule modal
│   ├── constants/
│   │   └── loanLimits.js            # Min/max limits, steps, default values & error messages
│   ├── utils/
│   │   ├── emiCalculator.js         # Pure EMI formula (0% interest safe), principal/interest & schedule math
│   │   ├── validators.js            # Input validation logic (empty, NaN, negative, bounds, integer tenure)
│   │   └── formatters.js            # INR (en-IN) currency & percentage formatting helpers
│   ├── App.jsx                      # Clean entry wrapper rendering CalculatorCard
│   ├── main.jsx                     # React root & Tailwind CSS import
│   └── index.css                    # @import "tailwindcss" + custom range/donut polish
├── .gitignore
├── index.html
├── package.json
├── vite.config.js
└── README.md
```

## Key Features & Edge Cases

- **Standard & 0% Interest EMI Formula**: Computes `EMI = [P × r × (1 + r)^n] / [(1 + r)^n - 1]`, and safely falls back to `P / n` when annual interest rate is `0%`.
- **Robust Input Validation**: Handles empty fields, non-numeric (`NaN`) input, negative numbers, min/max bounds, and enforces integer loan tenure (in both Years and Months modes).
- **Indian Numbering (`en-IN`)**: Uses `Intl.NumberFormat('en-IN')` for accurate ₹ lakh/crore comma formatting.
- **Amortization Schedule**: Modal dialog with Yearly summary and Monthly breakdown tabs, Escape/backdrop dismissal, and zeroed final balance.

## Getting Started

```bash
npm install
npm run dev
```

To create a production build:

```bash
npm run build
npm run preview
```
