import React, { useState } from 'react';
import { MathView } from './MathView';

type HelpSection = 'all' | 'tutorial' | 'methods' | 'system';

interface MethodGuide {
  id: string;
  name: string;
  symbol: string;
  order: string;
  samplePoint: string;
  formula: string;
  summary: React.ReactNode;
  behavior: React.ReactNode;
  whenToUse: React.ReactNode[];
}

const METHODS_GUIDE: MethodGuide[] = [
  {
    id: 'left',
    name: 'Suma por la Izquierda',
    symbol: 'L_n',
    order: '\\mathcal{O}(1/n)',
    samplePoint: 'x_i^* = a + (i - 1)\\Delta x',
    formula: 'L_n = \\sum_{i=1}^{n} f(x_{i-1})\\Delta x',
    summary: (
      <>
        Toma la altura de cada rectángulo usando el extremo izquierdo del subintervalo{' '}
        <MathView math="[x_{i-1}, x_i]" />. El primer punto siempre empieza en{' '}
        <MathView math="x_1^* = a" /> y el último termina antes de llegar a{' '}
        <MathView math="b" />.
      </>
    ),
    behavior: (
      <>
        En funciones crecientes (<MathView math="f'(x) > 0" />) da una aproximación por{' '}
        <strong className="text-white">defecto</strong> (subestima el área real). En funciones decrecientes (
        <MathView math="f'(x) < 0" />) da una aproximación por{' '}
        <strong className="text-white">exceso</strong> (sobreestima).
      </>
    ),
    whenToUse: [
      <>Cuando quieres encontrar una cota inferior en funciones que siempre crecen.</>,
      <>Cuando los datos solo se miden al inicio de cada intervalo de tiempo.</>,
      <>
        Junto con la suma derecha (<MathView math="R_n" />) para encerrar el valor exacto dentro de un rango seguro.
      </>,
      <>Como primer método para aprender a armar tablas de Riemann a mano.</>,
    ],
  },
  {
    id: 'right',
    name: 'Suma por la Derecha',
    symbol: 'R_n',
    order: '\\mathcal{O}(1/n)',
    samplePoint: 'x_i^* = a + i\\Delta x',
    formula: 'R_n = \\sum_{i=1}^{n} f(x_i)\\Delta x',
    summary: (
      <>
        Toma la altura de cada rectángulo en el extremo derecho del subintervalo{' '}
        <MathView math="[x_{i-1}, x_i]" />. El primer punto se evalúa en{' '}
        <MathView math="x_1^* = a + \Delta x" /> y el último coincide exactamente con{' '}
        <MathView math="x_n^* = b" />.
      </>
    ),
    behavior: (
      <>
        En funciones crecientes (<MathView math="f'(x) > 0" />) da una aproximación por{' '}
        <strong className="text-white">exceso</strong> (sobreestima). En funciones decrecientes (
        <MathView math="f'(x) < 0" />) da una aproximación por{' '}
        <strong className="text-white">defecto</strong> (subestima).
      </>
    ),
    whenToUse: [
      <>Cuando necesitas una cota superior para funciones crecientes.</>,
      <>Cuando los registros se toman al cierre de cada período o intervalo.</>,
      <>
        Para contrastar con <MathView math="L_n" /> y medir qué tan cerrada está la aproximación.
      </>,
      <>En ejercicios de clase donde se pide comparar aproximaciones por exceso y por defecto.</>,
    ],
  },
  {
    id: 'midpoint',
    name: 'Suma por Punto Medio',
    symbol: 'M_n',
    order: '\\mathcal{O}(1/n^2)',
    samplePoint: 'x_i^* = a + \\left(i - \\frac{1}{2}\\right)\\Delta x',
    formula: 'M_n = \\sum_{i=1}^{n} f\\!\\left(\\frac{x_{i-1} + x_i}{2}\\right)\\Delta x',
    summary: (
      <>
        Evalúa la función exactamente en el centro de cada subintervalo{' '}
        <MathView math="[x_{i-1}, x_i]" />. Así, una parte del rectángulo queda ligeramente por encima de la curva y otra por debajo, compensando gran parte del error.
      </>
    ),
    behavior: (
      <>
        Es mucho más equilibrada: en curvas cóncavas hacia arriba (
        <MathView math="f''(x) > 0" />) subestima ligeramente y en cóncavas hacia abajo (
        <MathView math="f''(x) < 0" />) sobreestima ligeramente. En rectas (
        <MathView math="f(x) = mx + c" />) da el resultado exacto.
      </>
    ),
    whenToUse: [
      <>
        Cuando buscas mayor precisión sin tener que usar un valor enorme de{' '}
        <MathView math="n" />.
      </>,
      <>En funciones continuas y suaves donde el error se compensa de forma natural.</>,
      <>Como referencia intermedia entre la suma izquierda y la suma derecha.</>,
      <>Cuando haces ejercicios a mano con pocos subintervalos y quieres acercarte rápido al valor exacto.</>,
    ],
  },
];

export const HelpTab: React.FC = () => {
  const [activeSection, setActiveSection] = useState<HelpSection>('all');

  return (
    <div className="space-y-6 max-w-4xl w-full mx-auto pb-12">
      {/* Encabezado de Ayuda */}
      <div className="bg-zinc-900/60 backdrop-blur-xl border border-white/[0.08] rounded-2xl p-6 sm:p-7 shadow-[0_8px_32px_rgba(0,0,0,0.4),inset_0_1px_0_0_rgba(255,255,255,0.08)] space-y-4">
        <div className="space-y-1.5">
          <span className="inline-block text-xs font-mono uppercase tracking-wider text-zinc-300 bg-white/[0.04] px-2.5 py-1 rounded-lg border border-white/[0.08]">
            Guía de Ayuda
          </span>
          <h1 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
            ¿Cómo funcionan las Sumas de Riemann?
          </h1>
          <p className="text-xs sm:text-sm text-zinc-300 leading-relaxed max-w-2xl">
            Tutorial práctico para principiantes: aprende qué son, cómo calcularlas paso a paso, cuándo conviene usar cada variante y cómo aprovechar este módulo para comprobar tus ejercicios.
          </p>
        </div>

        {/* Filtros de sección */}
        <div className="pt-3 border-t border-white/[0.06] flex flex-wrap gap-2 text-xs">
          {[
            { id: 'all', label: 'Guía completa' },
            { id: 'tutorial', label: 'Tutorial paso a paso' },
            { id: 'methods', label: 'Los 3 métodos' },
            { id: 'system', label: 'Cómo usar el sistema' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveSection(tab.id as HelpSection)}
              className={`px-3.5 py-1.5 rounded-lg font-medium transition-all cursor-pointer ${
                activeSection === tab.id
                  ? 'bg-white text-black font-semibold shadow-[0_0_15px_rgba(255,255,255,0.15)]'
                  : 'bg-white/[0.04] text-zinc-400 hover:text-white hover:bg-white/[0.08] border border-white/[0.06]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Sección 1: ¿Qué son y cómo se hacen paso a paso? */}
      {(activeSection === 'all' || activeSection === 'tutorial') && (
        <section className="bg-zinc-900/60 backdrop-blur-xl border border-white/[0.08] rounded-2xl p-6 sm:p-7 shadow-[0_8px_32px_rgba(0,0,0,0.4),inset_0_1px_0_0_rgba(255,255,255,0.08)] space-y-5">
          <div className="border-b border-white/[0.06] pb-3">
            <h2 className="text-white font-semibold text-base tracking-tight">
              ¿Qué es una Suma de Riemann y cómo se hace?
            </h2>
          </div>

          <p className="text-xs sm:text-[13px] text-zinc-300 leading-relaxed">
            Una <strong className="text-white">Suma de Riemann</strong> es una forma sencilla de aproximar el valor de una integral definida{' '}
            <MathView math="\int_a^b f(x)\,dx" /> (es decir, el área neta bajo una curva entre{' '}
            <MathView math="a" /> y <MathView math="b" />). La idea es dividir el intervalo{' '}
            <MathView math="[a, b]" /> en <MathView math="n" /> franjas iguales (rectángulos), calcular el área de cada una multiplicando su base{' '}
            <MathView math="\Delta x" /> por su altura <MathView math="f(x_i^*)" />, y sumar todas las áreas al final.
          </p>

          <div className="bg-black/50 border border-white/[0.1] rounded-xl p-4 text-center overflow-x-auto scrollbar-none text-white">
            <MathView
              math="\int_a^b f(x)\,dx \approx \sum_{i=1}^{n} f(x_i^*)\Delta x \qquad \text{donde} \qquad \Delta x = \frac{b - a}{n}"
              block
            />
          </div>

          {/* Tutorial paso a paso */}
          <div className="space-y-3">
            <h3 className="text-xs font-semibold text-white uppercase tracking-wider">
              Los 5 pasos para resolverla a mano
            </h3>
            <ol className="space-y-2.5 text-xs text-zinc-300 leading-relaxed">
              <li className="bg-black/30 p-3.5 rounded-xl border border-white/[0.06]">
                <strong className="text-white">1. Calcula el ancho de cada subintervalo:</strong>{' '}
                divide el largo del intervalo entre el número de particiones con{' '}
                <MathView math="\Delta x = \frac{b - a}{n}" />.
              </li>
              <li className="bg-black/30 p-3.5 rounded-xl border border-white/[0.06]">
                <strong className="text-white">2. Divide el intervalo en <MathView math="n" /> partes:</strong>{' '}
                empieza en <MathView math="x_0 = a" /> y ve sumando <MathView math="\Delta x" /> cada vez para obtener cada subintervalo{' '}
                <MathView math="[x_{i-1}, x_i]" /> hasta llegar a <MathView math="x_n = b" />.
              </li>
              <li className="bg-black/30 p-3.5 rounded-xl border border-white/[0.06]">
                <strong className="text-white">3. Elige el punto muestra <MathView math="x_i^*" />:</strong>{' '}
                según el método que te pidan, escoges el extremo izquierdo, el extremo derecho o el punto medio de cada subintervalo.
              </li>
              <li className="bg-black/30 p-3.5 rounded-xl border border-white/[0.06]">
                <strong className="text-white">4. Evalúa la función y saca el área parcial:</strong>{' '}
                sustituye cada <MathView math="x_i^*" /> en tu función para hallar{' '}
                <MathView math="f(x_i^*)" /> y multiplícalo por <MathView math="\Delta x" /> para obtener{' '}
                <MathView math="f(x_i^*)\Delta x" />.
              </li>
              <li className="bg-black/30 p-3.5 rounded-xl border border-white/[0.06]">
                <strong className="text-white">5. Suma todas las áreas parciales:</strong>{' '}
                el total es tu aproximación. Mientras más grande sea <MathView math="n" />, más cerca estarás del valor real de la integral.
              </li>
            </ol>
          </div>

          {/* Ejemplo rápido resuelto */}
          <div className="bg-black/40 border border-white/[0.08] rounded-xl p-4 sm:p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.06] pb-2">
              <span className="text-xs font-semibold text-white">
                Ejemplo rápido resuelto
              </span>
              <span className="text-xs text-zinc-300">
                <MathView math="f(x) = x^2" /> en <MathView math="[0, 2]" /> con{' '}
                <MathView math="n = 4" /> (Suma Derecha)
              </span>
            </div>
            <div className="text-xs text-zinc-300 space-y-1.5 leading-relaxed">
              <p>
                • Ancho constante: <MathView math="\Delta x = \frac{2 - 0}{4} = 0.5" />.
              </p>
              <p>
                • Subintervalos: <MathView math="[0, 0.5]" />, <MathView math="[0.5, 1]" />,{' '}
                <MathView math="[1, 1.5]" /> y <MathView math="[1.5, 2]" />.
              </p>
              <p>
                • Puntos derechos (<MathView math="x_i^*" />): <MathView math="0.5,\; 1,\; 1.5,\; 2" />.
              </p>
              <p>
                • Alturas <MathView math="f(x_i^*) = (x_i^*)^2" />: <MathView math="0.25,\; 1,\; 2.25,\; 4" />.
              </p>
              <p className="text-white pt-1">
                • Resultado:{' '}
                <MathView math="R_4 = (0.25 + 1 + 2.25 + 4) \cdot 0.5 = 3.75" />{' '}
                <span className="text-zinc-400">
                  (el valor exacto es <MathView math="\frac{8}{3} \approx 2.6667" />; al subir{' '}
                  <MathView math="n" />, el resultado se acerca a <MathView math="2.6667" />).
                </span>
              </p>
            </div>
          </div>
        </section>
      )}

      {/* Sección 2: Qué es cada método y cuándo se usa */}
      {(activeSection === 'all' || activeSection === 'methods') && (
        <section className="space-y-4">
          <div className="border-b border-white/[0.06] pb-3">
            <h2 className="text-white font-semibold text-base tracking-tight">
              ¿Qué es cada método y cuándo conviene usarlo?
            </h2>
          </div>

          <div className="space-y-4">
            {METHODS_GUIDE.map((method) => (
              <div
                key={method.id}
                className="bg-zinc-900/60 backdrop-blur-xl border border-white/[0.08] rounded-2xl p-6 shadow-[0_8px_32px_rgba(0,0,0,0.4),inset_0_1px_0_0_rgba(255,255,255,0.08)] space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.06] pb-3">
                  <div className="flex items-center gap-2.5">
                    <span className="text-sm font-bold text-white">{method.name}</span>
                    <span className="text-xs px-2.5 py-0.5 rounded bg-white/[0.08] text-white border border-white/[0.12]">
                      <MathView math={method.symbol} />
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-xs">
                    <span className="text-zinc-400">Velocidad de convergencia:</span>
                    <span className="px-2.5 py-0.5 rounded bg-black/40 text-white border border-white/[0.08]">
                      <MathView math={method.order} />
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-black/40 p-4 rounded-xl border border-white/[0.06] text-xs">
                  <div>
                    <span className="text-zinc-400 block text-[11px] uppercase tracking-wider font-medium mb-1">
                      Punto donde se evalúa (<MathView math="x_i^*" />)
                    </span>
                    <div className="text-white overflow-x-auto py-1 scrollbar-none">
                      <MathView math={method.samplePoint} />
                    </div>
                  </div>
                  <div>
                    <span className="text-zinc-400 block text-[11px] uppercase tracking-wider font-medium mb-1">
                      Fórmula de la suma
                    </span>
                    <div className="text-white overflow-x-auto py-1 scrollbar-none">
                      <MathView math={method.formula} />
                    </div>
                  </div>
                </div>

                <p className="text-xs text-zinc-300 leading-relaxed">{method.summary}</p>

                <div className="bg-black/30 border border-white/[0.06] rounded-xl p-3.5 text-xs text-zinc-300 leading-relaxed">
                  <strong className="text-white">¿Subestima o sobreestima? </strong>
                  {method.behavior}
                </div>

                <div className="space-y-2">
                  <span className="text-[11px] font-semibold text-zinc-200 uppercase tracking-wider block">
                    ¿Cuándo usar este método?
                  </span>
                  <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                    {method.whenToUse.map((item, idx) => (
                      <li
                        key={idx}
                        className="bg-black/30 p-3 rounded-lg border border-white/[0.06] text-zinc-300 leading-relaxed"
                      >
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ))}
          </div>

          {/* Tabla comparativa rápida */}
          <div className="bg-zinc-900/60 backdrop-blur-xl border border-white/[0.08] rounded-2xl p-6 shadow-[0_8px_32px_rgba(0,0,0,0.4),inset_0_1px_0_0_rgba(255,255,255,0.08)] space-y-3">
            <h3 className="text-white font-semibold text-sm">
              Resumen comparativo rápido
            </h3>
            <div className="w-full overflow-x-auto rounded-xl border border-white/[0.08] scrollbar-none">
              <table className="w-full text-left text-xs min-w-[540px]">
                <thead className="bg-black/60 text-zinc-300 text-[11px] border-b border-white/[0.08]">
                  <tr>
                    <th className="py-2.5 px-4 font-medium">Método</th>
                    <th className="py-2.5 px-4 font-medium">Punto muestra</th>
                    <th className="py-2.5 px-4 font-medium">Orden de error</th>
                    <th className="py-2.5 px-4 font-medium">
                      Si <MathView math="f(x)" /> crece
                    </th>
                    <th className="py-2.5 px-4 font-medium">Precisión típica</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.06] text-zinc-300">
                  <tr className="hover:bg-white/[0.02]">
                    <td className="py-2.5 px-4 font-semibold text-white">
                      Izquierda (<MathView math="L_n" />)
                    </td>
                    <td className="py-2.5 px-4">
                      <MathView math="a + (i - 1)\Delta x" />
                    </td>
                    <td className="py-2.5 px-4">
                      <MathView math="\mathcal{O}(1/n)" />
                    </td>
                    <td className="py-2.5 px-4">Subestima</td>
                    <td className="py-2.5 px-4 text-zinc-400">Básica</td>
                  </tr>
                  <tr className="hover:bg-white/[0.02]">
                    <td className="py-2.5 px-4 font-semibold text-white">
                      Derecha (<MathView math="R_n" />)
                    </td>
                    <td className="py-2.5 px-4">
                      <MathView math="a + i\Delta x" />
                    </td>
                    <td className="py-2.5 px-4">
                      <MathView math="\mathcal{O}(1/n)" />
                    </td>
                    <td className="py-2.5 px-4">Sobreestima</td>
                    <td className="py-2.5 px-4 text-zinc-400">Básica</td>
                  </tr>
                  <tr className="hover:bg-white/[0.02]">
                    <td className="py-2.5 px-4 font-semibold text-white">
                      Punto Medio (<MathView math="M_n" />)
                    </td>
                    <td className="py-2.5 px-4">
                      <MathView math="a + (i - \tfrac{1}{2})\Delta x" />
                    </td>
                    <td className="py-2.5 px-4">
                      <MathView math="\mathcal{O}(1/n^2)" />
                    </td>
                    <td className="py-2.5 px-4">Equilibrada</td>
                    <td className="py-2.5 px-4 text-emerald-400 font-medium">Alta</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </section>
      )}

      {/* Sección 3: Cómo funciona el sistema (módulo de Riemann) */}
      {(activeSection === 'all' || activeSection === 'system') && (
        <section className="bg-zinc-900/60 backdrop-blur-xl border border-white/[0.08] rounded-2xl p-6 sm:p-7 shadow-[0_8px_32px_rgba(0,0,0,0.4),inset_0_1px_0_0_rgba(255,255,255,0.08)] space-y-5">
          <div className="border-b border-white/[0.06] pb-3">
            <h2 className="text-white font-semibold text-base tracking-tight">
              ¿Cómo usar el módulo de Sumas de Riemann?
            </h2>
          </div>

          <div className="space-y-3 text-xs text-zinc-300 leading-relaxed">
            <div className="bg-black/30 p-4 rounded-xl border border-white/[0.06] space-y-2">
              <h3 className="text-white font-semibold text-xs">
                1. Escribe tu función <MathView math="f(x)" />
              </h3>
              <p>
                Ingresa la expresión usando la variable <MathView math="x" />. Al escribirla verás debajo la{' '}
                <strong className="text-white">referencia matemática</strong> con exponentes y símbolos reales para confirmar que el sistema la entendió bien. Las funciones trigonométricas se evalúan en{' '}
                <strong className="text-white">radianes</strong>.
              </p>
              <p className="text-[11px] text-zinc-400 bg-white/[0.03] p-2.5 rounded-lg border border-white/[0.05]">
                <strong className="text-zinc-200">Nota importante:</strong> Ingresa únicamente la expresión de <MathView math="f(x)" /> sin incluir <code className="font-mono text-zinc-300">dx</code> (por ejemplo: <code className="font-mono text-emerald-300">x^2 + 5x + 6</code>); el sistema añade la diferencial automáticamente al evaluar la integral definida.
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 pt-1 text-[11px]">
                <div className="bg-black/40 px-2.5 py-1.5 rounded-lg border border-white/[0.05] flex items-center justify-between">
                  <code className="font-mono text-zinc-300">x^2 + 2x</code>
                  <MathView math="x^2 + 2x" className="text-white" />
                </div>
                <div className="bg-black/40 px-2.5 py-1.5 rounded-lg border border-white/[0.05] flex items-center justify-between">
                  <code className="font-mono text-zinc-300">sqrt(x)</code>
                  <MathView math="\sqrt{x}" className="text-white" />
                </div>
                <div className="bg-black/40 px-2.5 py-1.5 rounded-lg border border-white/[0.05] flex items-center justify-between">
                  <code className="font-mono text-zinc-300">sin(x)</code>
                  <MathView math="\sin(x)" className="text-white" />
                </div>
                <div className="bg-black/40 px-2.5 py-1.5 rounded-lg border border-white/[0.05] flex items-center justify-between">
                  <code className="font-mono text-zinc-300">exp(x)</code>
                  <MathView math="e^x" className="text-white" />
                </div>
                <div className="bg-black/40 px-2.5 py-1.5 rounded-lg border border-white/[0.05] flex items-center justify-between">
                  <code className="font-mono text-zinc-300">ln(x)</code>
                  <MathView math="\ln(x)" className="text-white" />
                </div>
                <div className="bg-black/40 px-2.5 py-1.5 rounded-lg border border-white/[0.05] flex items-center justify-between">
                  <code className="font-mono text-zinc-300">abs(x)</code>
                  <MathView math="|x|" className="text-white" />
                </div>
              </div>
            </div>

            <div className="bg-black/30 p-4 rounded-xl border border-white/[0.06] space-y-1.5">
              <h3 className="text-white font-semibold text-xs">
                2. Define los límites <MathView math="a" /> y <MathView math="b" />, y los subintervalos{' '}
                <MathView math="n" />
              </h3>
              <p>
                Puedes ingresar límites positivos, negativos o decimales. Si colocas{' '}
                <MathView math="a > b" />, el sistema aplica automáticamente la propiedad{' '}
                <MathView math="\int_a^b f(x)\,dx = -\int_b^a f(x)\,dx" />. En{' '}
                <MathView math="n" /> puedes usar los selectores de incremento, botones de particiones comunes o escribir manualmente cualquier entero positivo (por ejemplo{' '}
                <MathView math="n = 4" />, <MathView math="50" /> o <MathView math="1000" />).
              </p>
            </div>

            <div className="bg-black/30 p-4 rounded-xl border border-white/[0.06] space-y-1.5">
              <h3 className="text-white font-semibold text-xs">
                3. Elige el método, los decimales y (opcionalmente) el valor exacto
              </h3>
              <p>
                Selecciona entre Izquierda (<MathView math="L_n" />), Derecha (<MathView math="R_n" />) o Punto Medio (
                <MathView math="M_n" />) y cuántas cifras decimales deseas ver (4 a 6). Si ya conoces el resultado exacto de la integral, escríbelo en{' '}
                <strong className="text-white">Valor analítico de referencia</strong> para que el sistema calcule el error absoluto y el error porcentual{' '}
                <MathView math="Er\%" />.
              </p>
            </div>

            <div className="bg-black/30 p-4 rounded-xl border border-white/[0.06] space-y-1.5">
              <h3 className="text-white font-semibold text-xs">
                4. Revisa tus resultados y la tabla paso a paso
              </h3>
              <p>
                Al presionar <strong className="text-white">Calcular Suma de Riemann</strong>, obtendrás el valor de{' '}
                <MathView math="\Delta x" />, el resultado aproximado, la comparación simultánea entre{' '}
                <MathView math="L_n" />, <MathView math="R_n" /> y <MathView math="M_n" />, y la tabla con cada iteración{' '}
                <MathView math="i" />, subintervalo <MathView math="[x_{i-1}, x_i]" />, punto{' '}
                <MathView math="x_i^*" />, altura <MathView math="f(x_i^*)" /> y área parcial{' '}
                <MathView math="f(x_i^*)\Delta x" /> lista para comparar con tu cuaderno.
              </p>
            </div>
          </div>
        </section>
      )}
    </div>
  );
};
