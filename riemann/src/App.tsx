import { useState, useEffect } from 'react';
import type { CalculatorState } from './types/riemann';
import { Header, type TabType } from './components/Header';
import { InputPanel } from './components/InputPanel';
import { ResultsPanel } from './components/ResultsPanel';
import { HelpTab } from './components/HelpTab';
import { computeRiemannSum, type CalculationResult } from './utils/calculator';

const DEFAULT_STATE: CalculatorState = {
  functionStr: 'x^2 + 2x',
  a: '0',
  b: '4',
  n: '10',
  method: 'left',
  decimals: 6,
  analyticalValue: '',
};

export default function App() {
  const [activeTab, setActiveTab] = useState<TabType>('riemann');
  const [state, setState] = useState<CalculatorState>(DEFAULT_STATE);
  const [result, setResult] = useState<CalculationResult | null>(null);
  const [calcError, setCalcError] = useState<string | null>(null);

  const calculate = (currentState: CalculatorState) => {
    try {
      setCalcError(null);
      const res = computeRiemannSum(
        currentState.functionStr,
        currentState.a,
        currentState.b,
        currentState.n,
        currentState.method,
        currentState.decimals,
        currentState.analyticalValue
      );
      setResult(res);
    } catch (err: unknown) {
      setResult(null);
      setCalcError(
        (err as Error).message || 'Error desconocido al calcular la suma.'
      );
    }
  };

  useEffect(() => {
    calculate(DEFAULT_STATE);
  }, []);

  const handleCalculate = () => {
    calculate(state);
  };

  const handleReset = () => {
    setState(DEFAULT_STATE);
    calculate(DEFAULT_STATE);
  };

  return (
    <div className="min-h-screen bg-[#0e0e10] text-zinc-100 flex flex-col font-sans selection:bg-zinc-700 selection:text-white relative overflow-x-hidden">
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[900px] h-[340px] bg-gradient-to-b from-white/[0.04] via-white/[0.01] to-transparent blur-3xl pointer-events-none" />

      <Header activeTab={activeTab} setActiveTab={setActiveTab} />

      <main className="flex-1 w-full px-4 sm:px-6 lg:px-8 py-8 sm:py-12 flex flex-col items-center justify-start relative z-10">
        <div
          key={activeTab}
          className={`w-full animate-view-transition ${
            activeTab === 'help' ? 'max-w-4xl' : 'max-w-2xl'
          } mx-auto`}
        >
          {activeTab === 'riemann' && (
            <div className="space-y-6">
              <InputPanel
                state={state}
                setState={setState}
                onCalculate={handleCalculate}
                onReset={handleReset}
              />
              <ResultsPanel result={result} error={calcError} />
            </div>
          )}

          {activeTab === 'help' && <HelpTab />}
        </div>
      </main>
    </div>
  );
}
