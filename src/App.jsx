import CalculatorCard from './components/CalculatorCard.jsx';

export default function App() {
  return (
    <div className="min-h-screen bg-[#F1F5F9] px-2.5 py-2.5 md:px-6 md:py-4 lg:flex lg:flex-col lg:justify-center lg:py-5">
      <div className="mx-auto w-full max-w-5xl">
        <header className="mb-2.5 md:mb-5">
          <h1 className="text-xl font-bold tracking-tight text-slate-900 md:text-3xl">
            Loan EMI Calculator
          </h1>
          <p className="mt-0.5 text-xs text-slate-600 md:mt-1 md:text-sm">
            Monthly installment, interest breakdown &amp; schedule
          </p>
        </header>

        <main>
          <CalculatorCard />
        </main>

        <footer className="mt-2.5 text-center text-[11px] leading-tight text-slate-500 md:mt-4 md:text-xs">
          Calculations follow standard reducing-balance EMI math (0% interest supported) and are indicative.
        </footer>
      </div>
    </div>
  );
}
