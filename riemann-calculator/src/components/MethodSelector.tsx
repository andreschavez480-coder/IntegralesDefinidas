import React from 'react';
import type { RiemannMethod, MethodConfig } from '../types/riemann';

interface MethodSelectorProps {
  method: RiemannMethod;
  onChange: (method: RiemannMethod) => void;
}

const METHODS: MethodConfig[] = [
  {
    id: 'left',
    name: 'Suma Izquierda',
    symbol: 'L_n',
    formula: 'x_i^* = x_{i-1}',
    description: 'Extremos izquierdos',
    tag: 'Estándar',
  },
  {
    id: 'right',
    name: 'Suma Derecha',
    symbol: 'R_n',
    formula: 'x_i^* = x_i',
    description: 'Extremos derechos',
    tag: 'Estándar',
  },
  {
    id: 'midpoint',
    name: 'Punto Medio',
    symbol: 'M_n',
    formula: 'x_i^* = (x_{i-1} + x_i) / 2',
    description: 'Centros de subintervalo',
    tag: 'Preciso',
  },
  {
    id: 'trapezoid',
    name: 'Regla Trapezoidal',
    symbol: 'T_n',
    formula: '(L_n + R_n) / 2',
    description: 'Interpolación trapezoidal',
    tag: 'Orden 2',
  },
  {
    id: 'simpson',
    name: 'Regla de Simpson',
    symbol: 'S_n',
    formula: '(2M_n + T_n) / 3',
    description: 'Aproximación parabólica',
    tag: 'Orden 4',
  },
];

export const MethodSelector: React.FC<MethodSelectorProps> = ({
  method,
  onChange,
}) => {
  return (
    <div className="space-y-2">
      <label className="block text-xs font-medium text-zinc-300 uppercase tracking-wider">
        Método de Aproximación
      </label>
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
        {METHODS.map((m) => {
          const isSelected = method === m.id;
          return (
            <button
              key={m.id}
              type="button"
              onClick={() => onChange(m.id)}
              className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                isSelected
                  ? 'border-white/40 bg-white/[0.08] text-white shadow-[0_0_15px_rgba(255,255,255,0.06),inset_0_1px_0_0_rgba(255,255,255,0.12)] ring-1 ring-white/20'
                  : 'border-white/[0.06] bg-black/30 text-zinc-300 hover:border-white/[0.12] hover:text-white hover:bg-white/[0.03]'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="font-semibold text-xs tracking-tight text-white">
                  {m.name}
                </span>
                <span
                  className={`text-[10px] font-mono px-1.5 py-0.5 rounded ${
                    isSelected
                      ? 'bg-white/15 text-white font-bold border border-white/20'
                      : 'bg-white/[0.05] text-zinc-400 border border-white/[0.04]'
                  }`}
                >
                  {m.symbol}
                </span>
              </div>
              <p className="text-[11px] text-zinc-400 mt-1 truncate">
                {m.description}
              </p>
            </button>
          );
        })}
      </div>
    </div>
  );
};
