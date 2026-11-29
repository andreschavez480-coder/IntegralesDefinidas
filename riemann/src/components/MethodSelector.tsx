import React from 'react';
import type { RiemannMethod, MethodConfig } from '../types/riemann';
import { MathView } from './MathView';

interface MethodSelectorProps {
  method: RiemannMethod;
  onChange: (method: RiemannMethod) => void;
}

const METHODS: MethodConfig[] = [
  {
    id: 'left',
    name: 'Izquierda',
    symbol: 'L_n',
    formula: 'x_i^* = a + (i - 1)\\Delta x',
    description: 'Extremo izquierdo',
  },
  {
    id: 'right',
    name: 'Derecha',
    symbol: 'R_n',
    formula: 'x_i^* = a + i\\Delta x',
    description: 'Extremo derecho',
  },
  {
    id: 'midpoint',
    name: 'Punto Medio',
    symbol: 'M_n',
    formula: 'x_i^* = a + \\left(i - \\tfrac{1}{2}\\right)\\Delta x',
    description: 'Centro del subintervalo',
  },
];

export const MethodSelector: React.FC<MethodSelectorProps> = ({
  method,
  onChange,
}) => {
  return (
    <div className="space-y-2">
      <label className="block text-xs font-medium text-zinc-300 uppercase tracking-wider">
        Criterio de evaluación (Variante de Riemann)
      </label>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
        {METHODS.map((m) => {
          const isSelected = method === m.id;
          return (
            <button
              key={m.id}
              type="button"
              onClick={() => onChange(m.id)}
              className={`p-3 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between gap-1.5 ${
                isSelected
                  ? 'border-white/40 bg-white/[0.08] text-white shadow-[0_0_15px_rgba(255,255,255,0.06),inset_0_1px_0_0_rgba(255,255,255,0.12)] ring-1 ring-white/20'
                  : 'border-white/[0.06] bg-black/30 text-zinc-300 hover:border-white/[0.12] hover:text-white hover:bg-white/[0.03]'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-xs tracking-tight text-white">
                  {m.name}
                </span>
                <span
                  className={`text-[11px] px-1.5 py-0.5 rounded shrink-0 ${
                    isSelected
                      ? 'bg-white/15 text-white border border-white/20'
                      : 'bg-white/[0.05] text-zinc-400 border border-white/[0.04]'
                  }`}
                >
                  <MathView math={m.symbol} />
                </span>
              </div>
              <p className="text-[11px] text-zinc-400">{m.description}</p>
              <div className="text-[11px] text-zinc-200 overflow-x-auto scrollbar-none pt-0.5 border-t border-white/[0.05]">
                <MathView math={m.formula} />
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
