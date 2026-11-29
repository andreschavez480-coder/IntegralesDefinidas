import React, { useState, useEffect } from 'react';
import type { CalculationResult } from '../utils/calculator';
import { MathView } from './MathView';
import { formatExpressionToLatex } from '../utils/mathUtils';

interface ResultsPanelProps { 
  result: CalculationResult | null;
  error?: string | null;
}

export const ResultsPanel: React.FC<ResultsPanelProps> = ({ result, error }) => {
  const [currentPage, setCurrentPage] = useState(1);
  const rowsPerPage = 50;

  useEffect(() => {
    setCurrentPage(1);
  }, [result]);

  if (error) {
    return (
      <div className="bg-red-500/10 border border-red-500/20 rounded-2xl p-5 text-red-300 text-xs shadow-lg space-y-1.5">
        <div className="font-semibold text-red-200 text-sm">
          Error de validación o cálculo
        </div>
        <p className="leading-relaxed">{error}</p>
      </div>
    );
  }

  if (!result) return null; // si no hay resultado, no renderizar nada

  const d = result.decimals;
  const latexFunc = formatExpressionToLatex(result.functionStr);
  const integralLatex = `\\int_{${result.a}}^{${result.b}} \\left(${latexFunc}\\right)\\,dx \\approx ${result.approximation.toFixed(d)}`;

  const aOrd = result.inverted ? result.b : result.a;
  const bOrd = result.inverted ? result.a : result.b;
  const aFormatted = aOrd < 0 ? `(${aOrd})` : `${aOrd}`;
  const dxLatex = `\\Delta x = \\frac{${bOrd} - ${aFormatted}}{${result.n}} = ${result.dx.toFixed(d)}`;

  const totalPages = Math.ceil(result.rows.length / rowsPerPage);
  const startIndex = (currentPage - 1) * rowsPerPage;
  const displayedRows = result.rows.slice(startIndex, startIndex + rowsPerPage);

  const methodInfo =
    result.method === 'left'
      ? { label: 'Suma por la izquierda', symbol: 'L_n' }
      : result.method === 'right'
      ? { label: 'Suma por la derecha', symbol: 'R_n' }
      : { label: 'Suma por punto medio', symbol: 'M_n' };

  return (
    <div className="bg-zinc-900/60 backdrop-blur-xl border border-white/[0.08] rounded-2xl p-6 sm:p-7 shadow-[0_8px_32px_rgba(0,0,0,0.4),inset_0_1px_0_0_rgba(255,255,255,0.08)] space-y-6">
      {/* Encabezado */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.06] pb-4">
        <div>
          <h3 className="text-white font-semibold text-base tracking-tight">
            Resultados de la Suma de Riemann
          </h3>
          <p className="text-xs text-zinc-400 mt-0.5">
            Criterio seleccionado:{' '}
            <span className="text-white font-medium">
              {methodInfo.label} (<MathView math={methodInfo.symbol} />)
            </span>
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs">
          <span className="text-zinc-300 bg-white/[0.04] px-2.5 py-1 rounded-lg border border-white/[0.08]">
            <MathView math={`n = ${result.n}`} />
          </span>
          <span className="font-mono text-zinc-300 bg-white/[0.04] px-2.5 py-1 rounded-lg border border-white/[0.08]">
            {d} dec.
          </span>
        </div>
      </div>

      {/* Nota si a > b */}
      {result.inverted && (
        <div className="bg-amber-500/10 border border-amber-500/20 rounded-xl p-3.5 text-xs text-amber-200/90 leading-relaxed">
          <strong>Límites invertidos:</strong> Como <MathView math="a > b" /> ({result.a} &gt; {result.b}), se calculó en el intervalo ordenado{' '}
          <MathView math={`[${aOrd}, ${bOrd}]`} /> y se aplicó la propiedad{' '}
          <MathView math="\int_a^b f(x)\,dx = -\int_b^a f(x)\,dx" />.
        </div>
      )}

      {/* Resultados principales: Integral aproximada y Δx */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="bg-black/50 border border-white/[0.1] rounded-xl p-4 flex flex-col justify-between shadow-inner">
          <span className="text-[11px] uppercase tracking-wider text-zinc-400 font-medium">
            Valor aproximado de la integral definida
          </span>
          <div className="overflow-x-auto py-2.5 scrollbar-none text-white font-semibold text-base sm:text-lg">
            <MathView math={integralLatex} />
          </div>
          <span className="text-[11px] text-zinc-400">
            Resultado final con {d} cifras decimales
          </span>
        </div>

        <div className="bg-black/50 border border-white/[0.1] rounded-xl p-4 flex flex-col justify-between shadow-inner">
          <span className="text-[11px] uppercase tracking-wider text-zinc-400 font-medium">
            Valor de <MathView math="\Delta x" className="text-zinc-200" />
          </span>
          <div className="overflow-x-auto py-2.5 scrollbar-none text-white font-semibold text-base sm:text-lg">
            <MathView math={dxLatex} />
          </div>
          <span className="text-[11px] text-zinc-400">
            Ancho constante de cada subintervalo
          </span>
        </div>
      </div>

      {/* Margen de error estimado y contraste entre variantes */}
      <div className="space-y-3 bg-black/30 p-4 sm:p-5 rounded-xl border border-white/[0.06]">
        <div className="border-b border-white/[0.06] pb-2 flex items-center justify-between gap-2">
          <h4 className="text-xs font-semibold text-white uppercase tracking-wider">
            Margen de Error Estimado
          </h4>
          {result.analyticalValue !== null && (
            <span className="text-[11px] px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 font-medium">
              Con referencia (<MathView math="Er\%" />)
            </span>
          )}
        </div>

        {result.analyticalValue !== null ? (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
            <div className="bg-black/40 p-3 rounded-lg border border-white/[0.06]">
              <span className="text-[11px] text-zinc-400 block mb-0.5">
                Valor analítico de referencia
              </span>
              <span className="font-mono text-white text-sm font-semibold">
                {result.analyticalValue.toFixed(d)}
              </span>
            </div>

            <div className="bg-black/40 p-3 rounded-lg border border-white/[0.06]">
              <span className="text-[11px] text-zinc-400 block mb-0.5">
                Error absoluto (<MathView math="|\text{Ref} - \text{Aprox}|" />)
              </span>
              <span className="font-mono text-white text-sm font-semibold">
                {result.errorAbsoluto?.toFixed(d)}
              </span>
            </div>

            <div className="bg-emerald-500/10 p-3 rounded-lg border border-emerald-500/25">
              <span className="text-[11px] text-emerald-300/90 block mb-0.5 font-medium">
                Error porcentual (<MathView math="Er\%" />)
              </span>
              <span className="font-mono text-emerald-400 text-sm font-bold">
                {result.errorPorcentual !== null
                  ? `${result.errorPorcentual.toFixed(4)} %`
                  : 'No definido (Ref = 0)'}
              </span>
            </div>
          </div>
        ) : (
          <p className="text-xs text-zinc-400 leading-relaxed">
            Comparación numérica entre las variantes de Riemann para estimar la variación entre aproximaciones por extremo izquierdo, derecho y punto medio. Si conoces el valor exacto, ingrésalo arriba para calcular <MathView math="Er\%" />.
          </p>
        )}

        {/* Comparativa entre las tres variantes */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-2 text-xs">
          <div
            className={`p-2.5 rounded-lg border text-center ${
              result.method === 'left'
                ? 'bg-white/[0.08] border-white/30 text-white font-semibold'
                : 'bg-black/30 border-white/[0.05] text-zinc-300'
            }`}
          >
            <span className="block text-[11px] text-zinc-400 mb-0.5">
              Izquierda (<MathView math="L_n" />)
            </span>
            <span className="font-mono text-xs">
              {result.leftSum !== null ? result.leftSum.toFixed(d) : 'No definida'}
            </span>
          </div>

          <div
            className={`p-2.5 rounded-lg border text-center ${
              result.method === 'right'
                ? 'bg-white/[0.08] border-white/30 text-white font-semibold'
                : 'bg-black/30 border-white/[0.05] text-zinc-300'
            }`}
          >
            <span className="block text-[11px] text-zinc-400 mb-0.5">
              Derecha (<MathView math="R_n" />)
            </span>
            <span className="font-mono text-xs">
              {result.rightSum !== null ? result.rightSum.toFixed(d) : 'No definida'}
            </span>
          </div>

          <div
            className={`p-2.5 rounded-lg border text-center ${
              result.method === 'midpoint'
                ? 'bg-white/[0.08] border-white/30 text-white font-semibold'
                : 'bg-black/30 border-white/[0.05] text-zinc-300'
            }`}
          >
            <span className="block text-[11px] text-zinc-400 mb-0.5">
              Punto Medio (<MathView math="M_n" />)
            </span>
            <span className="font-mono text-xs">
              {result.midpointSum !== null ? result.midpointSum.toFixed(d) : 'No definida'}
            </span>
          </div>
        </div>

        {result.dispersion !== null && (
          <div className="text-[11px] text-zinc-400 font-mono pt-1 text-right">
            Dispersión entre variantes (máx − mín):{' '}
            <span className="text-white font-semibold">
              {result.dispersion.toFixed(d)}
            </span>
          </div>
        )}
      </div>

      {/* Tabla de iteraciones paso a paso */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.06] pb-2">
          <div>
            <h4 className="text-xs font-semibold text-white uppercase tracking-wider">
              Tabla de Iteraciones Paso a Paso
            </h4>
            <p className="text-[11px] text-zinc-400">
              Desglose por subintervalo para verificar cada cálculo manual
            </p>
          </div>
          <span className="text-[11px] font-mono text-zinc-400 bg-black/40 px-2.5 py-0.5 rounded border border-white/[0.06]">
            {result.totalRowsCount} {result.totalRowsCount === 1 ? 'partición' : 'particiones'}
          </span>
        </div>

        {result.totalRowsCount > result.rows.length && (
          <p className="text-[11px] text-amber-300/90 leading-relaxed">
            Mostrando las primeras {result.rows.length} filas de {result.totalRowsCount} para mantener fluidez en pantalla. El resultado final incluye todas las {result.totalRowsCount} particiones.
          </p>
        )}

        <div className="w-full overflow-x-auto rounded-xl border border-white/[0.08] max-h-96 scrollbar-none shadow-inner">
          <table className="w-full text-left text-xs min-w-[560px]">
            <thead className="bg-black/80 text-zinc-300 text-[11px] sticky top-0 border-b border-white/[0.08] backdrop-blur-sm">
              <tr>
                <th className="py-2.5 px-3 w-12 text-center font-medium">
                  <MathView math="i" />
                </th>
                <th className="py-2.5 px-3 font-medium">
                  Subintervalo <MathView math="[x_{i-1}, x_i]" />
                </th>
                <th className="py-2.5 px-3 font-medium">
                  Punto <MathView math="x_i^*" />
                </th>
                <th className="py-2.5 px-3 font-medium">
                  Valor <MathView math="f(x_i^*)" />
                </th>
                <th className="py-2.5 px-3 text-right font-medium">
                  Área parcial <MathView math="f(x_i^*)\Delta x" />
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.04] text-zinc-300 font-mono text-[11px]">
              {displayedRows.map((row) => (
                <tr key={row.index} className="hover:bg-white/[0.02]">
                  <td className="py-2 px-3 text-center text-zinc-400">{row.index}</td>
                  <td className="py-2 px-3 text-zinc-200">{row.intervalStr}</td>
                  <td className="py-2 px-3 text-white">{row.xStar.toFixed(d)}</td>
                  <td className="py-2 px-3 text-white">{row.fxStar.toFixed(d)}</td>
                  <td className="py-2 px-3 text-right text-emerald-400 font-medium">
                    {row.subArea.toFixed(d)}
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot className="bg-black/80 font-mono text-xs border-t border-white/[0.1] text-white">
              {result.inverted ? (
                <>
                  <tr>
                    <td colSpan={4} className="py-2 px-3 font-sans text-right text-zinc-400 text-[11px]">
                      Sumatoria en <MathView math={`[${aOrd}, ${bOrd}]`} /> (<MathView math="\sum f(x_i^*)\Delta x" />):
                    </td>
                    <td className="py-2 px-3 text-right text-zinc-200">
                      {result.rawSum.toFixed(d)}
                    </td>
                  </tr>
                  <tr className="border-t border-white/[0.06]">
                    <td colSpan={4} className="py-2.5 px-3 font-sans font-semibold text-right text-zinc-200">
                      Resultado final con signo invertido (<MathView math="-\sum f(x_i^*)\Delta x" />):
                    </td>
                    <td className="py-2.5 px-3 text-right font-bold text-emerald-300">
                      {result.approximation.toFixed(d)}
                    </td>
                  </tr>
                </>
              ) : (
                <tr>
                  <td colSpan={4} className="py-2.5 px-3 font-sans font-semibold text-right text-zinc-300">
                    Sumatoria total (<MathView math="\sum_{i=1}^{n} f(x_i^*)\Delta x" />):
                  </td>
                  <td className="py-2.5 px-3 text-right font-bold text-emerald-300">
                    {result.approximation.toFixed(d)}
                  </td>
                </tr>
              )}
            </tfoot>
          </table>
        </div>

        {/* Paginación */}
        {totalPages > 1 && (
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-zinc-400 pt-1 font-mono">
            <span>
              Filas {startIndex + 1}–{Math.min(startIndex + rowsPerPage, result.rows.length)} de {result.rows.length}
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={currentPage === 1}
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                className="px-2.5 py-1 rounded bg-black/40 hover:bg-black/70 disabled:opacity-30 border border-white/[0.08] text-white cursor-pointer"
              >
                Anterior
              </button>
              <span className="px-2">
                Pág. {currentPage} / {totalPages}
              </span>
              <button
                type="button"
                disabled={currentPage === totalPages}
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                className="px-2.5 py-1 rounded bg-black/40 hover:bg-black/70 disabled:opacity-30 border border-white/[0.08] text-white cursor-pointer"
              >
                Siguiente
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
