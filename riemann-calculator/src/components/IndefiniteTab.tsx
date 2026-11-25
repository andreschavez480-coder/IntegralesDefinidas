import React, { useState } from 'react';

export const IndefiniteTab: React.FC = () => {
  const [polynomial, setPolynomial] = useState('3x^2 + 2x - 5');
  const [variable, setVariable] = useState('x');

  const handleReset = () => {
    setPolynomial('3x^2 + 2x - 5');
    setVariable('x');
  };

  const handleIntegrate = () => {
    console.log('Integrando:', polynomial, 'con respecto a:', variable);
  };

  return (
    <div className="bg-zinc-900/60 backdrop-blur-xl border border-white/[0.08] rounded-2xl p-6 sm:p-7 shadow-[0_8px_32px_rgba(0,0,0,0.4),inset_0_1px_0_0_rgba(255,255,255,0.08)] space-y-6">
      <div className="flex items-center justify-between border-b border-white/[0.06] pb-4">
        <h2 className="text-white font-semibold text-base tracking-tight">
          Integral Indefinida (Polinomios)
        </h2>
        <span className="text-xs font-mono text-zinc-300 bg-white/[0.04] px-2.5 py-1 rounded-lg border border-white/[0.08]">
          Cálculo de Antiderivadas
        </span>
      </div>

      <div className="space-y-2">
        <label className="block text-xs font-medium text-zinc-300 uppercase tracking-wider">
          Expresión Polinómica <span className="font-mono text-white font-semibold">P({variable})</span>
        </label>
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-zinc-400 font-mono text-sm font-medium">
            ∫
          </div>
          <input
            type="text"
            value={polynomial}
            onChange={(e) => setPolynomial(e.target.value)}
            placeholder="ej. 4x^3 - 3x^2 + 6x - 7"
            className="w-full pl-9 pr-14 py-2.5 bg-black/40 border border-white/[0.1] rounded-xl text-white font-mono text-sm focus:outline-none focus:border-white/40 focus:ring-2 focus:ring-white/10 shadow-[inset_0_2px_4px_rgba(0,0,0,0.5)] transition-all placeholder:text-zinc-600"
          />
          <div className="absolute inset-y-0 right-0 pr-3.5 flex items-center pointer-events-none text-zinc-300 font-mono text-sm font-semibold">
            d{variable}
          </div>
        </div>
      </div>

      <div className="space-y-1.5">
        <label className="block text-xs font-medium text-zinc-300">
          Variable de Integración
        </label>
        <input
          type="text"
          maxLength={2}
          value={variable}
          onChange={(e) => setVariable(e.target.value.trim() || 'x')}
          className="w-24 px-3.5 py-2 bg-black/40 border border-white/[0.1] rounded-xl text-white font-mono text-sm focus:outline-none focus:border-white/40 focus:ring-2 focus:ring-white/10 shadow-[inset_0_2px_4px_rgba(0,0,0,0.5)] transition-all text-center"
        />
      </div>

      <div className="pt-2 flex items-center gap-3">
        <button
          type="button"
          onClick={handleIntegrate}
          className="flex-1 py-3 px-4 rounded-xl bg-white hover:bg-zinc-100 text-black font-semibold text-sm shadow-[0_0_20px_rgba(255,255,255,0.14),0_1px_2px_rgba(0,0,0,0.5)] hover:shadow-[0_0_25px_rgba(255,255,255,0.22)] transition-all transform active:scale-[0.99] cursor-pointer"
        >
          Calcular Integral Indefinida
        </button>
        <button
          type="button"
          onClick={handleReset}
          className="py-3 px-5 rounded-xl bg-zinc-800/80 hover:bg-zinc-800 text-zinc-200 hover:text-white border border-white/[0.08] shadow-[0_1px_2px_rgba(0,0,0,0.3),inset_0_1px_0_0_rgba(255,255,255,0.06)] font-medium text-sm transition-all cursor-pointer"
        >
          Restablecer
        </button>
      </div>
    </div>
  );
};
