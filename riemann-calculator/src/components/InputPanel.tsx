import React from 'react';
import type { CalculatorState, RiemannMethod } from '../types/riemann';
import { MethodSelector } from './MethodSelector';

interface InputPanelProps {
  state: CalculatorState;
  setState: React.Dispatch<React.SetStateAction<CalculatorState>>;
  onCalculate: () => void;
  onReset: () => void;
}

export const InputPanel: React.FC<InputPanelProps> = ({
  state,
  setState,
  onCalculate,
  onReset,
}) => {
  return (
    <div className="bg-zinc-900/60 backdrop-blur-xl border border-white/[0.08] rounded-2xl p-6 sm:p-7 shadow-[0_8px_32px_rgba(0,0,0,0.4),inset_0_1px_0_0_rgba(255,255,255,0.08)] space-y-6">
      <div className="flex items-center justify-between border-b border-white/[0.06] pb-4">
        <h2 className="text-white font-semibold text-base tracking-tight">
          Parámetros de Sumas de Riemann
        </h2>
        <span className="text-xs font-mono text-zinc-300 bg-white/[0.04] px-2.5 py-1 rounded-lg border border-white/[0.08]">
          Integración Definida
        </span>
      </div>

      <div className="space-y-2">
        <label className="block text-xs font-medium text-zinc-300 uppercase tracking-wider">
          Función <span className="font-mono text-white font-semibold">f(x)</span>
        </label>
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-zinc-400 font-mono text-sm font-medium">
            f(x) =
          </div>
          <input
            type="text"
            value={state.functionStr}
            onChange={(e) =>
              setState((prev) => ({ ...prev, functionStr: e.target.value }))
            }
            placeholder="ej. x^2 + 2x"
            className="w-full pl-16 pr-4 py-2.5 bg-black/40 border border-white/[0.1] rounded-xl text-white font-mono text-sm focus:outline-none focus:border-white/40 focus:ring-2 focus:ring-white/10 shadow-[inset_0_2px_4px_rgba(0,0,0,0.5)] transition-all placeholder:text-zinc-600"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <label className="block text-xs font-medium text-zinc-300">
            Límite inferior <span className="font-mono text-white font-semibold">(a)</span>
          </label>
          <input
            type="number"
            step="any"
            value={state.a}
            onChange={(e) =>
              setState((prev) => ({ ...prev, a: parseFloat(e.target.value) || 0 }))
            }
            className="w-full px-3.5 py-2.5 bg-black/40 border border-white/[0.1] rounded-xl text-white font-mono text-sm focus:outline-none focus:border-white/40 focus:ring-2 focus:ring-white/10 shadow-[inset_0_2px_4px_rgba(0,0,0,0.5)] transition-all"
          />
        </div>

        <div className="space-y-1.5">
          <label className="block text-xs font-medium text-zinc-300">
            Límite superior <span className="font-mono text-white font-semibold">(b)</span>
          </label>
          <input
            type="number"
            step="any"
            value={state.b}
            onChange={(e) =>
              setState((prev) => ({ ...prev, b: parseFloat(e.target.value) || 0 }))
            }
            className="w-full px-3.5 py-2.5 bg-black/40 border border-white/[0.1] rounded-xl text-white font-mono text-sm focus:outline-none focus:border-white/40 focus:ring-2 focus:ring-white/10 shadow-[inset_0_2px_4px_rgba(0,0,0,0.5)] transition-all"
          />
        </div>
      </div>

      <div className="space-y-2.5">
        <div className="flex items-center justify-between text-xs font-medium">
          <span className="text-zinc-300">
            Subintervalos <span className="font-mono text-white font-semibold">(n)</span>
          </span>
          <span className="font-mono text-white bg-white/[0.06] px-2.5 py-0.5 rounded-md border border-white/[0.1] font-semibold text-xs">
            n = {state.n}
          </span>
        </div>
        <input
          type="range"
          min="1"
          max="200"
          value={state.n}
          onChange={(e) =>
            setState((prev) => ({ ...prev, n: parseInt(e.target.value) || 1 }))
          }
          className="w-full accent-white h-2 bg-zinc-800 rounded-lg cursor-pointer"
        />
        <div className="flex justify-between text-[11px] text-zinc-500 font-mono">
          <span>1</span>
          <span>50</span>
          <span>100</span>
          <span>200</span>
        </div>
      </div>

      <MethodSelector
        method={state.method}
        onChange={(method: RiemannMethod) =>
          setState((prev) => ({ ...prev, method }))
        }
      />

      <div className="pt-2 flex items-center gap-3">
        <button
          type="button"
          onClick={onCalculate}
          className="flex-1 py-3 px-4 rounded-xl bg-white hover:bg-zinc-100 text-black font-semibold text-sm shadow-[0_0_20px_rgba(255,255,255,0.14),0_1px_2px_rgba(0,0,0,0.5)] hover:shadow-[0_0_25px_rgba(255,255,255,0.22)] transition-all transform active:scale-[0.99] cursor-pointer"
        >
          Calcular Suma de Riemann
        </button>
        <button
          type="button"
          onClick={onReset}
          className="py-3 px-5 rounded-xl bg-zinc-800/80 hover:bg-zinc-800 text-zinc-200 hover:text-white border border-white/[0.08] shadow-[0_1px_2px_rgba(0,0,0,0.3),inset_0_1px_0_0_rgba(255,255,255,0.06)] font-medium text-sm transition-all cursor-pointer"
        >
          Restablecer
        </button>
      </div>
    </div>
  );
};
