import { useState } from 'react';
import type { CalculatorState } from './types/riemann';
import { Header, type TabType } from './components/Header';
import { InputPanel } from './components/InputPanel';
import { IndefiniteTab } from './components/IndefiniteTab';
import { HelpTab } from './components/HelpTab';

const DEFAULT_STATE: CalculatorState = {
  functionStr: 'x^2 + 2x',
  a: 0,
  b: 4,
  n: 10,
  method: 'left',
  showGrid: true,
  showRectangles: true,
  showCurve: true,
};

export default function App() {
  const [activeTab, setActiveTab] = useState<TabType>('riemann');
  const [state, setState] = useState<CalculatorState>(DEFAULT_STATE);

  const handleCalculate = () => {
    console.log('Calculando suma de Riemann:', state);
  };

  const handleReset = () => {
    setState(DEFAULT_STATE);
  };

  return (
    <div className="min-h-screen bg-[#0e0e10] text-zinc-100 flex flex-col font-sans selection:bg-zinc-700 selection:text-white relative overflow-x-hidden">
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[900px] h-[340px] bg-gradient-to-b from-white/[0.04] via-white/[0.01] to-transparent blur-3xl pointer-events-none" />

      <Header activeTab={activeTab} setActiveTab={setActiveTab} />

      <main className="flex-1 w-full px-4 sm:px-6 lg:px-8 py-8 sm:py-12 flex flex-col items-center justify-start relative z-10">
        <div
          key={activeTab}
          className={`w-full animate-view-transition ${
            activeTab === 'help' ? 'max-w-4xl' : 'max-w-xl'
          } mx-auto`}
        >
          {activeTab === 'riemann' && (
            <InputPanel
              state={state}
              setState={setState}
              onCalculate={handleCalculate}
              onReset={handleReset}
            />
          )}

          {activeTab === 'indefinite' && <IndefiniteTab />}

          {activeTab === 'help' && <HelpTab />}
        </div>
      </main>
    </div>
  );
}
