import React, { useState } from 'react';
import type { CalculatorState, RiemannMethod } from '../types/riemann';
import { MethodSelector } from './MethodSelector';
import { MathView } from './MathView';
import { formatExpressionToLatex } from '../utils/mathUtils';
import { hasDifferential } from '../utils/calculator';
import { AlertCircle } from 'lucide-react';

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
  const numA = Number(state.a);
  const numB = Number(state.b);
  const numN = Number(state.n);

  const hasValidBounds =
    state.a.trim() !== '' &&
    state.b.trim() !== '' &&
    Number.isFinite(numA) &&
    Number.isFinite(numB);

  const hasValidN =
    state.n.trim() !== '' && Number.isInteger(numN) && numN >= 1;

  const isInverted = hasValidBounds && numA > numB;
  const dxValue =
    hasValidBounds && hasValidN && numA !== numB
      ? Math.abs(numB - numA) / numN
      : null;

  const sliderVal = hasValidN ? numN : 1;
  const sliderMax = Math.max(200, Math.ceil(sliderVal / 50) * 50);

  const isDifferentialPresent = hasDifferential(state.functionStr);
  const [submitAttemptedWithDiff, setSubmitAttemptedWithDiff] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isDifferentialPresent) {
      setSubmitAttemptedWithDiff(true);
      return; // Bloquea el envío si se ingresó dx o diferencial
    }
    onCalculate();
  };

  const handleReset = () => {
    setSubmitAttemptedWithDiff(false);
    onReset();
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-zinc-900/60 backdrop-blur-xl border border-white/[0.08] rounded-2xl p-6 sm:p-7 shadow-[0_8px_32px_rgba(0,0,0,0.4),inset_0_1px_0_0_rgba(255,255,255,0.08)] space-y-6"
    >
      <div className="flex items-center justify-between gap-3 border-b border-white/[0.06] pb-4">
        <div>
          <h2 className="text-white font-semibold text-base tracking-tight">
            Parámetros de Entrada
          </h2>
          <p className="text-xs text-zinc-400 mt-0.5">
            Aproximación numérica y tabular de integrales definidas
          </p>
        </div>
        <span className="text-xs font-mono text-zinc-300 bg-white/[0.04] px-2.5 py-1 rounded-lg border border-white/[0.08] shrink-0">
          Sumas de Riemann
        </span>
      </div>

      {/* Función f(x) a evaluar */}
      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <label
            htmlFor="function-input"
            className="block text-xs font-medium text-zinc-300 uppercase tracking-wider"
          >
            Función <MathView math="f(x)" className="text-white font-semibold" /> a evaluar
          </label>
          <span className="text-[11px] text-zinc-400">
            Variable <MathView math="x" className="text-white" /> (radianes)
          </span>
        </div>

        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-zinc-400 font-mono text-sm font-medium">
            f(x) =
          </div>
          <input
            id="function-input"
            type="text"
            value={state.functionStr}
            onChange={(e) => {
              if (submitAttemptedWithDiff) {
                setSubmitAttemptedWithDiff(false);
              }
              setState((prev) => ({ ...prev, functionStr: e.target.value }));
            }}
            placeholder="ej. x^2 + 5x + 6"
            autoComplete="off"
            spellCheck={false}
            aria-invalid={isDifferentialPresent}
            className={`w-full pl-16 pr-4 py-2.5 bg-black/40 border rounded-xl font-mono text-sm shadow-[inset_0_2px_4px_rgba(0,0,0,0.5)] transition-all placeholder:text-zinc-600 ${
              isDifferentialPresent
                ? 'border-red-500/70 text-red-100 focus:outline-none focus:border-red-500 focus:ring-2 focus:ring-red-500/20'
                : 'border-white/[0.1] text-white focus:outline-none focus:border-white/40 focus:ring-2 focus:ring-white/10'
            }`}
          />
        </div>

        {/* Mensaje de validación cuando se detecta dx */}
        {isDifferentialPresent && (
          <div
            role="alert"
            className="flex items-start gap-2.5 p-3.5 rounded-xl bg-red-500/10 border border-red-500/30 text-red-200 text-xs shadow-inner animate-in fade-in"
          >
            <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <p className="font-semibold text-red-300">
                No incluyas la diferencial (<code className="font-mono text-red-100 bg-red-950/60 px-1 py-0.5 rounded">dx</code>) en la entrada
              </p>
              <p className="text-zinc-300 leading-relaxed">
                Solo debes ingresar la expresión de <strong className="text-white">f(x)</strong> sin incluir <code className="font-mono text-red-200">dx</code>, ya que el sistema lo agrega automáticamente al calcular la integral.
              </p>
              <p className="text-[11px] text-zinc-400">
                Ejemplo: <code className="font-mono text-emerald-300 bg-white/[0.06] px-1.5 py-0.5 rounded">x^2 + 5x + 6</code>
              </p>
            </div>
          </div>
        )}

        {/* Vista matemática en tiempo real */}
        <div className="flex items-center justify-between px-3.5 py-2 bg-black/30 border border-white/[0.06] rounded-xl text-xs gap-3">
          <span className="text-zinc-400 text-[11px] font-medium shrink-0">
            Vista matemática:
          </span>
          <div className="text-white font-medium overflow-x-auto py-0.5 scrollbar-none text-right">
            <MathView
              math={`f(x) = ${formatExpressionToLatex(state.functionStr) || '\\dots'}`}
            />
          </div>
        </div>

        {/* Guía rápida de sintaxis */}
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-zinc-400 px-1">
          <span>Sintaxis rápida:</span>
          <code className="text-zinc-200 bg-white/[0.05] px-1.5 py-0.5 rounded font-mono">x^2</code>
          <code className="text-zinc-200 bg-white/[0.05] px-1.5 py-0.5 rounded font-mono">sin(x)</code>
          <code className="text-zinc-200 bg-white/[0.05] px-1.5 py-0.5 rounded font-mono">cos(x)</code>
          <code className="text-zinc-200 bg-white/[0.05] px-1.5 py-0.5 rounded font-mono">exp(x)</code>
          <code className="text-zinc-200 bg-white/[0.05] px-1.5 py-0.5 rounded font-mono">ln(x)</code>
          <code className="text-zinc-200 bg-white/[0.05] px-1.5 py-0.5 rounded font-mono">sqrt(x)</code>
          <code className="text-zinc-200 bg-white/[0.05] px-1.5 py-0.5 rounded font-mono">pi</code>
        </div>
      </div>

      {/* Límites de integración [a, b] */}
      <div className="space-y-1.5">
        <span className="block text-xs font-medium text-zinc-300 uppercase tracking-wider">
          Límites de integración <MathView math="[a, b]" className="text-white font-semibold" />
        </span>
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1">
            <label htmlFor="limit-a" className="block text-[11px] text-zinc-400">
              Límite inferior (<MathView math="a" className="text-zinc-200" />)
            </label>
            <input
              id="limit-a"
              type="number"
              step="any"
              value={state.a}
              onChange={(e) =>
                setState((prev) => ({ ...prev, a: e.target.value }))
              }
              placeholder="ej. 0"
              className="w-full px-3.5 py-2 bg-black/40 border border-white/[0.1] rounded-xl text-white font-mono text-sm focus:outline-none focus:border-white/40 focus:ring-2 focus:ring-white/10 shadow-[inset_0_2px_4px_rgba(0,0,0,0.5)] transition-all placeholder:text-zinc-600"
            />
          </div>

          <div className="space-y-1">
            <label htmlFor="limit-b" className="block text-[11px] text-zinc-400">
              Límite superior (<MathView math="b" className="text-zinc-200" />)
            </label>
            <input
              id="limit-b"
              type="number"
              step="any"
              value={state.b}
              onChange={(e) =>
                setState((prev) => ({ ...prev, b: e.target.value }))
              }
              placeholder="ej. 4"
              className="w-full px-3.5 py-2 bg-black/40 border border-white/[0.1] rounded-xl text-white font-mono text-sm focus:outline-none focus:border-white/40 focus:ring-2 focus:ring-white/10 shadow-[inset_0_2px_4px_rgba(0,0,0,0.5)] transition-all placeholder:text-zinc-600"
            />
          </div>
        </div>
        {isInverted && (
          <p className="text-[11px] text-amber-300/90 pt-1 leading-relaxed">
            Como <MathView math="a > b" />, se aplicará la propiedad{' '}
            <MathView math="\int_a^b f(x)\,dx = -\int_b^a f(x)\,dx" />.
          </p>
        )}
      </div>

      {/* Número de subintervalos o particiones (n) */}
      <div className="space-y-2.5 bg-black/20 p-4 rounded-xl border border-white/[0.05]">
        <div className="flex items-center justify-between gap-3">
          <div>
            <label
              htmlFor="subintervalos-input"
              className="block text-xs font-medium text-zinc-200"
            >
              Subintervalos o particiones{' '}
              <MathView math="(n \ge 1)" className="text-white font-semibold" />
            </label>
            <span className="text-[11px] text-zinc-400">
              Escribe cualquier entero positivo o usa el deslizador
            </span>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <span className="text-xs text-zinc-400">
              <MathView math="n =" />
            </span>
            <input
              id="subintervalos-input"
              type="number"
              min="1"
              step="1"
              inputMode="numeric"
              value={state.n}
              onChange={(e) =>
                setState((prev) => ({ ...prev, n: e.target.value }))
              }
              placeholder="10"
              className="w-24 px-3 py-1 bg-black/60 border border-white/[0.15] rounded-xl text-white font-mono text-right text-sm font-semibold focus:outline-none focus:border-white/50 focus:ring-1 focus:ring-white/20 shadow-[inset_0_2px_4px_rgba(0,0,0,0.5)] transition-all"
            />
          </div>
        </div>

        <input
          type="range"
          min="1"
          max={sliderMax}
          value={sliderVal}
          onChange={(e) =>
            setState((prev) => ({ ...prev, n: e.target.value }))
          }
          aria-label="Deslizador de subintervalos"
          className="w-full accent-white h-2 bg-zinc-800 rounded-lg cursor-pointer"
        />

        <div className="flex items-center justify-between text-[11px] text-zinc-400 pt-0.5">
          <span>
            Ancho constante:{' '}
            {dxValue !== null ? (
              <MathView
                math={`\\Delta x = ${dxValue.toFixed(state.decimals)}`}
                className="text-zinc-200"
              />
            ) : (
              <MathView math="\Delta x = \frac{b - a}{n}" className="text-zinc-300" />
            )}
          </span>
          <span className="font-mono text-zinc-500">
            {hasValidN ? `n = ${numN}` : 'n inválido'}
          </span>
        </div>
      </div>

      {/* Criterio de evaluación (variante de Riemann) */}
      <MethodSelector
        method={state.method}
        onChange={(method: RiemannMethod) =>
          setState((prev) => ({ ...prev, method }))
        }
      />

      {/* Cifras decimales y valor analítico de referencia para Er% */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
        <div className="space-y-1.5">
          <label htmlFor="decimals-select" className="block text-xs font-medium text-zinc-300">
            Cifras decimales
          </label>
          <select
            id="decimals-select"
            value={state.decimals}
            onChange={(e) =>
              setState((prev) => ({
                ...prev,
                decimals: parseInt(e.target.value, 10),
              }))
            }
            className="w-full px-3 py-2 bg-black/40 border border-white/[0.1] rounded-xl text-white font-mono text-xs focus:outline-none focus:border-white/40 cursor-pointer"
          >
            <option value={4} className="bg-zinc-900 text-white">4 decimales</option>
            <option value={5} className="bg-zinc-900 text-white">5 decimales</option>
            <option value={6} className="bg-zinc-900 text-white">6 decimales (Recomendado)</option>
          </select>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="analytical-input" className="block text-xs font-medium text-zinc-300">
            Valor analítico de referencia{' '}
            <span className="text-zinc-500 font-normal">(opcional, para <MathView math="Er\%" />)</span>
          </label>
          <input
            id="analytical-input"
            type="number"
            step="any"
            placeholder="ej. 37.333333"
            value={state.analyticalValue}
            onChange={(e) =>
              setState((prev) => ({ ...prev, analyticalValue: e.target.value }))
            }
            className="w-full px-3.5 py-2 bg-black/40 border border-white/[0.1] rounded-xl text-white font-mono text-xs focus:outline-none focus:border-white/40 focus:ring-1 focus:ring-white/20 shadow-[inset_0_2px_4px_rgba(0,0,0,0.5)] placeholder:text-zinc-600 transition-all"
          />
        </div>
      </div>

      {/* Acciones */}
      <div className="pt-2 flex items-center gap-3">
        <button
          type="submit"
          disabled={isDifferentialPresent}
          title={
            isDifferentialPresent
              ? 'Elimina la diferencial "dx" para poder calcular'
              : undefined
          }
          className={`flex-1 py-3 px-4 rounded-xl font-semibold text-sm transition-all transform active:scale-[0.99] ${
            isDifferentialPresent
              ? 'bg-zinc-800 text-zinc-500 border border-white/[0.05] cursor-not-allowed shadow-none'
              : 'bg-white hover:bg-zinc-100 text-black shadow-[0_0_20px_rgba(255,255,255,0.14),0_1px_2px_rgba(0,0,0,0.5)] hover:shadow-[0_0_25px_rgba(255,255,255,0.22)] cursor-pointer'
          }`}
        >
          Calcular Suma de Riemann
        </button>
        <button
          type="button"
          onClick={handleReset}
          className="py-3 px-5 rounded-xl bg-zinc-800/80 hover:bg-zinc-800 text-zinc-200 hover:text-white border border-white/[0.08] shadow-[0_1px_2px_rgba(0,0,0,0.3),inset_0_1px_0_0_rgba(255,255,255,0.06)] font-medium text-sm transition-all cursor-pointer"
        >
          Restablecer
        </button>
      </div>
    </form>
  );
};
