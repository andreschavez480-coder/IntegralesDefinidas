import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import type { CalculatorState, RiemannMethod } from '../types/riemann';
import { MethodSelector } from './MethodSelector';
import { MathView } from './MathView';
import { NumberStepperInput } from './NumberStepperInput';
import { formatExpressionToLatex } from '../utils/mathUtils';
import { hasDifferential } from '../utils/calculator';
import { AlertCircle, Maximize2, Minimize2, Eye, X } from 'lucide-react';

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

  const isDifferentialPresent = hasDifferential(state.functionStr);
  const [submitAttemptedWithDiff, setSubmitAttemptedWithDiff] = useState(false);
  type VisualMode = 'complete' | 'integral' | 'sum';
  const [visualMode, setVisualMode] = useState<VisualMode>('integral');
  const [isModalMounted, setIsModalMounted] = useState(false);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const closeTimeoutRef = useRef<number | null>(null);

  const handleOpenModal = () => {
    if (closeTimeoutRef.current !== null) {
      window.clearTimeout(closeTimeoutRef.current);
      closeTimeoutRef.current = null;
    }
    setIsModalMounted(true);
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        setIsModalVisible(true);
      });
    });
  };

  const handleCloseModal = () => {
    setIsModalVisible(false);
    if (closeTimeoutRef.current !== null) {
      window.clearTimeout(closeTimeoutRef.current);
    }
    closeTimeoutRef.current = window.setTimeout(() => {
      setIsModalMounted(false);
      closeTimeoutRef.current = null;
    }, 240);
  };

  useEffect(() => {
    return () => {
      if (closeTimeoutRef.current !== null) {
        window.clearTimeout(closeTimeoutRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!isModalMounted) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        handleCloseModal();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = originalOverflow;
    };
  }, [isModalMounted]);

  // Valores de texto para los límites, particiones y función formateada
  const aText = state.a.trim() !== '' ? state.a.trim() : 'a';
  const bText = state.b.trim() !== '' ? state.b.trim() : 'b';
  const nText = state.n.trim() !== '' ? state.n.trim() : 'n';
  const rawFunc = state.functionStr.trim();
  const latexFunc = formatExpressionToLatex(rawFunc) || 'f(x)';

  // Si la función tiene múltiples términos (+, -, espacios), envolver en paréntesis para notación matemática limpia
  const needsParens =
    rawFunc.includes('+') ||
    rawFunc.includes('-') ||
    rawFunc.includes(' ') ||
    /[a-zA-Z0-9]\s*[+\-*/]/.test(rawFunc);
  const integrandLatex = rawFunc ? (needsParens ? `\\left(${latexFunc}\\right)` : latexFunc) : 'f(x)';

  // Formato para el valor numérico de dx
  const dxFormatted =
    dxValue !== null
      ? (Number.isInteger(dxValue)
          ? dxValue.toString()
          : parseFloat(dxValue.toFixed(Math.min(state.decimals, 6))).toString())
      : null;

  // Información del método de Riemann seleccionado
  const methodSymbol =
    state.method === 'left' ? 'L' : state.method === 'right' ? 'R' : 'M';

  const methodLabel =
    state.method === 'left'
      ? 'Izquierda'
      : state.method === 'right'
      ? 'Derecha'
      : 'Punto Medio';

  const samplePointLatex =
    state.method === 'left'
      ? 'x_{i-1}'
      : state.method === 'right'
      ? 'x_i'
      : 'x_i^*';

  // Desglose de subintervalos [x_{i-1}, x_i] calculados en tiempo real
  const subintervalSamples = React.useMemo(() => {
    if (!hasValidBounds || !hasValidN || numA === numB) return null;
    const minVal = Math.min(numA, numB);
    const maxVal = Math.max(numA, numB);
    const dx = (maxVal - minVal) / numN;
    const d = Math.min(state.decimals, 4);

    const fmt = (x: number) => {
      const s = x.toFixed(d);
      return parseFloat(s).toString();
    };

    if (numN <= 4) {
      const list: string[] = [];
      for (let i = 0; i < numN; i++) {
        const left = minVal + i * dx;
        const right = minVal + (i + 1) * dx;
        list.push(`[${fmt(left)},\\, ${fmt(right)}]`);
      }
      return list.join(',\\; ');
    } else {
      const x0 = minVal;
      const x1 = minVal + dx;
      const x2 = minVal + 2 * dx;
      const xLastPrev = maxVal - dx;
      const xLast = maxVal;
      return `[${fmt(x0)},\\, ${fmt(x1)}],\\; [${fmt(x1)},\\, ${fmt(x2)}],\\; \\dots,\\; [${fmt(xLastPrev)},\\, ${fmt(xLast)}]`;
    }
  }, [hasValidBounds, hasValidN, numA, numB, numN, state.decimals]);

  // Expresiones LaTeX según el modo de visualización
  const integralLatexOnly = `\\int_{${aText}}^{${bText}} ${integrandLatex}\\,dx`;
  const sumLatexOnly =
    dxFormatted !== null
      ? `${methodSymbol}_{${nText}} = \\sum_{i=1}^{${nText}} f(${samplePointLatex})\\cdot (${dxFormatted})`
      : `${methodSymbol}_{${nText}} = \\sum_{i=1}^{${nText}} f(${samplePointLatex})\\,\\Delta x`;

  const completeRiemannLatex =
    dxFormatted !== null
      ? `\\int_{${aText}}^{${bText}} ${integrandLatex}\\,dx \\approx ${methodSymbol}_{${nText}} = \\sum_{i=1}^{${nText}} f(${samplePointLatex})\\cdot (${dxFormatted})`
      : `\\int_{${aText}}^{${bText}} ${integrandLatex}\\,dx \\approx ${methodSymbol}_{${nText}} = \\sum_{i=1}^{${nText}} f(${samplePointLatex})\\,\\Delta x`;

  const activeLatex =
    visualMode === 'integral'
      ? integralLatexOnly
      : visualMode === 'sum'
      ? sumLatexOnly
      : completeRiemannLatex;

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

        {/* Referencia de la función matemática en tiempo real */}
        <div className="p-3.5 sm:p-4 bg-black/40 border border-white/[0.08] rounded-xl shadow-[inset_0_1px_3px_rgba(0,0,0,0.4)] text-center space-y-1.5 transition-all">
          <div className="text-zinc-400 text-[11px] font-semibold uppercase tracking-wider">
            Referencia
          </div>
          <div className="text-white font-semibold text-base sm:text-lg overflow-x-auto py-1 px-2 scrollbar-subtle flex justify-center items-center min-h-[38px]">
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
            <NumberStepperInput
              id="limit-a"
              value={state.a}
              onChange={(a) => setState((prev) => ({ ...prev, a }))}
              placeholder="ej. 0"
              step={1}
              fastStep={5}
              ariaLabel="Límite inferior a"
            />
          </div>

          <div className="space-y-1">
            <label htmlFor="limit-b" className="block text-[11px] text-zinc-400">
              Límite superior (<MathView math="b" className="text-zinc-200" />)
            </label>
            <NumberStepperInput
              id="limit-b"
              value={state.b}
              onChange={(b) => setState((prev) => ({ ...prev, b }))}
              placeholder="ej. 4"
              step={1}
              fastStep={5}
              ariaLabel="Límite superior b"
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
      <div className="space-y-3 bg-black/20 p-4 sm:p-5 rounded-xl border border-white/[0.05]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <label
              htmlFor="subintervalos-input"
              className="block text-xs font-medium text-zinc-200"
            >
              Subintervalos o particiones{' '}
              <MathView math="(n \ge 1)" className="text-white font-semibold" />
            </label>
            <span className="text-[11px] text-zinc-400">
              Escribe cualquier entero positivo o ajusta con los selectores
            </span>
          </div>

          <div className="flex items-center gap-2 self-start sm:self-auto shrink-0">
            <span className="text-xs text-zinc-400 font-mono">
              <MathView math="n =" />
            </span>
            <NumberStepperInput
              id="subintervalos-input"
              value={state.n}
              onChange={(n) => setState((prev) => ({ ...prev, n }))}
              placeholder="10"
              min={1}
              step={1}
              fastStep={10}
              integerOnly
              className="w-28 sm:w-32"
              inputClassName="text-right font-semibold"
              ariaLabel="Subintervalos n"
            />
          </div>
        </div>

        {/* Particiones rápidas sugeridas */}
        <div className="flex flex-wrap items-center gap-1.5 pt-1">
          <span className="text-[11px] text-zinc-400 mr-1">Particiones comunes:</span>
          {[4, 10, 20, 50, 100, 500].map((presetN) => (
            <button
              key={presetN}
              type="button"
              onClick={() => setState((prev) => ({ ...prev, n: String(presetN) }))}
              className={`px-2.5 py-0.5 text-xs font-mono rounded-lg transition-all border cursor-pointer ${
                state.n === String(presetN)
                  ? 'bg-white/20 text-white border-white/40 shadow-sm font-semibold'
                  : 'bg-white/[0.03] text-zinc-400 border-white/[0.06] hover:bg-white/[0.08] hover:text-zinc-200'
              }`}
            >
              {presetN}
            </button>
          ))}
        </div>

        <div className="flex items-center justify-between text-[11px] text-zinc-400 pt-1 border-t border-white/[0.04]">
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
          <span className="font-mono text-zinc-400">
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
          <NumberStepperInput
            id="analytical-input"
            value={state.analyticalValue}
            onChange={(analyticalValue) =>
              setState((prev) => ({ ...prev, analyticalValue }))
            }
            placeholder="ej. 37.333333"
            step={1}
            fastStep={5}
            ariaLabel="Valor analítico de referencia"
            inputClassName="text-xs"
          />
        </div>
      </div>

      {/* Acceso compacto y opcional a la Visualización de Riemann */}
      <button
        type="button"
        onClick={handleOpenModal}
        className="w-full group flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl bg-black/30 hover:bg-black/45 border border-white/[0.07] hover:border-white/[0.16] transition-all duration-200 cursor-pointer text-left shadow-inner active:scale-[0.995]"
        title="Abrir visualización de la función de Riemann e intervalos"
        aria-label="Abrir visualización de la función de Riemann e intervalos"
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="w-7 h-7 rounded-lg bg-white/[0.05] group-hover:bg-white/[0.1] border border-white/[0.08] flex items-center justify-center text-emerald-400 shrink-0 transition-colors">
            <Eye className="w-3.5 h-3.5" />
          </span>
          <div className="min-w-0 flex flex-wrap items-center gap-x-2 gap-y-0.5">
            <span className="text-xs font-medium text-zinc-200 group-hover:text-white transition-colors truncate">
              Visualización de la función e intervalos
            </span>
            <span className="text-[10px] font-mono text-zinc-400 bg-white/[0.04] px-1.5 py-0.5 rounded border border-white/[0.06] shrink-0">
              [{aText}, {bText}] · n={nText}
            </span>
          </div>
        </div>

        <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/[0.06] group-hover:bg-white/[0.13] text-[11px] font-medium text-zinc-300 group-hover:text-white border border-white/[0.08] transition-all shrink-0">
          <span className="hidden sm:inline">Expandir</span>
          <Maximize2 className="w-3.5 h-3.5 transition-transform duration-200 group-hover:scale-110" />
        </span>
      </button>

      {/* Modal flotante montado en document.body mediante Portal para evitar clipping */}
      {isModalMounted &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="modal-riemann-title"
            className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6"
          >
            {/* Backdrop con transición fluida */}
            <div
              onClick={handleCloseModal}
              className={`fixed inset-0 bg-black/75 backdrop-blur-md transition-opacity duration-250 ease-out ${
                isModalVisible ? 'opacity-100' : 'opacity-0'
              }`}
            />

            {/* Tarjeta del Modal centrada en el viewport */}
            <div
              onClick={(e) => e.stopPropagation()}
              className={`relative z-10 w-full max-w-2xl bg-[#121215]/95 backdrop-blur-2xl border border-white/[0.12] rounded-2xl shadow-[0_24px_80px_rgba(0,0,0,0.85),inset_0_1px_0_0_rgba(255,255,255,0.1)] p-5 sm:p-6 space-y-4 max-h-[88vh] overflow-y-auto scrollbar-subtle transition-all duration-250 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                isModalVisible
                  ? 'opacity-100 scale-100 translate-y-0'
                  : 'opacity-0 scale-95 translate-y-3'
              }`}
            >
              {/* Encabezado del Modal */}
              <div className="flex items-start justify-between gap-3 border-b border-white/[0.08] pb-3.5">
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 shrink-0 shadow-[0_0_8px_rgba(52,211,153,0.6)]" />
                  <div className="min-w-0">
                    <h3
                      id="modal-riemann-title"
                      className="text-sm sm:text-base font-semibold text-white tracking-tight"
                    >
                      Visualización de la Función de Riemann
                    </h3>
                    <p className="text-[11px] text-zinc-400 mt-0.5">
                      Expresión matemática en tiempo real con tus valores e intervalos
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleCloseModal}
                  className="p-1.5 rounded-xl bg-white/[0.05] hover:bg-white/[0.12] text-zinc-400 hover:text-white border border-white/[0.08] transition-all cursor-pointer shrink-0 active:scale-95"
                  title="Cerrar visualización (Esc)"
                  aria-label="Cerrar visualización de Riemann"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Selector de vista (Integral por defecto, Completa, Sumatoria) */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                <div className="inline-flex items-center gap-1 bg-black/50 p-1 rounded-xl border border-white/[0.08] self-start">
                  <button
                    type="button"
                    onClick={() => setVisualMode('integral')}
                    className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-all cursor-pointer ${
                      visualMode === 'integral'
                        ? 'bg-white text-black font-semibold shadow-sm'
                        : 'text-zinc-400 hover:text-white'
                    }`}
                  >
                    Integral
                  </button>
                  <button
                    type="button"
                    onClick={() => setVisualMode('complete')}
                    className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-all cursor-pointer ${
                      visualMode === 'complete'
                        ? 'bg-white text-black font-semibold shadow-sm'
                        : 'text-zinc-400 hover:text-white'
                    }`}
                  >
                    Completa
                  </button>
                  <button
                    type="button"
                    onClick={() => setVisualMode('sum')}
                    className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-all cursor-pointer ${
                      visualMode === 'sum'
                        ? 'bg-white text-black font-semibold shadow-sm'
                        : 'text-zinc-400 hover:text-white'
                    }`}
                  >
                    Sumatoria
                  </button>
                </div>

                <span className="text-[11px] text-zinc-400">
                  Criterio:{' '}
                  <strong className="text-zinc-200 font-medium">
                    {methodLabel} (<MathView math={`${methodSymbol}_n`} className="text-white" />)
                  </strong>
                </span>
              </div>

              {/* Contenedor adaptado de la expresión matemática */}
              <div className="w-full bg-black/60 border border-white/[0.08] rounded-xl px-4 py-5 sm:px-6 sm:py-6 shadow-[inset_0_2px_6px_rgba(0,0,0,0.65)] overflow-x-auto scrollbar-subtle">
                <div
                  key={visualMode}
                  className="min-w-max mx-auto flex items-center justify-center text-center animate-view-transition"
                >
                  <div className="text-white font-medium text-base sm:text-lg lg:text-xl py-1">
                    <MathView math={activeLatex} block />
                  </div>
                </div>
              </div>

              {/* Parámetros activos en píldoras */}
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="bg-white/[0.04] border border-white/[0.08] px-2.5 py-1 rounded-lg text-zinc-300">
                  Intervalo:{' '}
                  <strong className="text-white font-mono">[{aText}, {bText}]</strong>
                </span>
                <span className="bg-white/[0.04] border border-white/[0.08] px-2.5 py-1 rounded-lg text-zinc-300">
                  Particiones:{' '}
                  <strong className="text-white font-mono">n = {nText}</strong>
                </span>
                {dxValue !== null && (
                  <span className="bg-white/[0.04] border border-white/[0.08] px-2.5 py-1 rounded-lg text-zinc-300">
                    Ancho:{' '}
                    <MathView math={`\\Delta x = ${dxFormatted}`} className="text-white font-medium" />
                  </span>
                )}
              </div>

              {/* Desglose visual de subintervalos calculados */}
              {subintervalSamples && (
                <div className="bg-black/35 border border-white/[0.06] rounded-xl p-3 sm:p-3.5 space-y-1.5 text-xs">
                  <div className="flex items-center justify-between text-zinc-400 text-[11px]">
                    <span className="font-medium text-zinc-300">
                      Partición de subintervalos <MathView math="[x_{i-1}, x_i]" />:
                    </span>
                    <span className="font-mono text-zinc-400">
                      {numN} partición{numN > 1 ? 'es' : ''}
                    </span>
                  </div>
                  <div className="text-zinc-200 overflow-x-auto py-1 scrollbar-subtle">
                    <MathView math={subintervalSamples} />
                  </div>
                </div>
              )}

              {/* Pie del modal */}
              <div className="pt-2 flex items-center justify-between border-t border-white/[0.06] text-xs text-zinc-400">
                <span className="text-[11px] hidden sm:inline">
                  Pulsa <kbd className="px-1.5 py-0.5 rounded bg-white/[0.06] border border-white/[0.08] font-mono text-[10px] text-zinc-300">Esc</kbd> o haz clic fuera para cerrar
                </span>
                <button
                  type="button"
                  onClick={handleCloseModal}
                  className="ml-auto flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-white/[0.08] hover:bg-white/[0.14] text-zinc-200 hover:text-white border border-white/[0.1] font-medium text-xs transition-all cursor-pointer shadow-sm active:scale-95"
                >
                  <Minimize2 className="w-3.5 h-3.5" />
                  <span>Minimizar</span>
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}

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
