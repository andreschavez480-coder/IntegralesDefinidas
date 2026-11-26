import React, { useState } from 'react';

type SectionCategory = 'all' | 'guide' | 'methods' | 'matrix';

interface MethodDetail {
  id: string;
  name: string;
  symbol: string;
  order: string;
  formula: string;
  samplePoint: string;
  description: string;
  whenToUse: string[];
  underOverBehavior: string;
  pros: string[];
  cons: string[];
}

const METHODS_DATA: MethodDetail[] = [
  {
    id: 'left',
    name: 'Suma de Riemann Izquierda',
    symbol: 'L_n',
    order: 'O(1/n)',
    formula: 'L_n = Δx · ∑_{i=1}^n f(x_{i-1})',
    samplePoint: 'x_i^* = a + (i - 1)Δx',
    description:
      'Construye rectángulos de aproximación evaluando la función en el extremo izquierdo de cada subintervalo.',
    whenToUse: [
      'Establecer cotas inferiores rigurosas en funciones monótonas crecientes.',
      'Establecer cotas superiores en funciones monótonas decrecientes.',
      'Procesar datos muestreados en tiempo real donde las mediciones solo se registran al inicio de cada intervalo (telemetría, velocidad inicial).',
      'Base pedagógica fundamental para comprender el concepto de aproximación de área.',
    ],
    underOverBehavior:
      'Subestima funciones crecientes (f\' > 0); Sobreestima funciones decrecientes (f\' < 0).',
    pros: ['Cálculo simple y directo', 'No requiere evaluaciones intermedias'],
    cons: ['Convergencia lineal lenta O(1/n)', 'Requiere particiones n muy grandes para alta precisión'],
  },
  {
    id: 'right',
    name: 'Suma de Riemann Derecha',
    symbol: 'R_n',
    order: 'O(1/n)',
    formula: 'R_n = Δx · ∑_{i=1}^n f(x_i)',
    samplePoint: 'x_i^* = a + i · Δx',
    description:
      'Construye rectángulos de aproximación evaluando la función en el extremo derecho de cada subintervalo.',
    whenToUse: [
      'Establecer cotas superiores en funciones monótonas crecientes.',
      'Establecer cotas inferiores en funciones monótonas decrecientes.',
      'Combinar con la Suma Izquierda [L_n, R_n] para acotar el valor exacto de la integral con garantías matemáticas.',
      'Registros de datos acumulados al cierre de cada intervalo (precios de cierre, consumos acumulados).',
    ],
    underOverBehavior:
      'Sobreestima funciones crecientes (f\' > 0); Subestima funciones decrecientes (f\' < 0).',
    pros: ['Complemento directo de L_n para encerrar el error en un intervalo cerrado', 'Fácil implementación'],
    cons: ['Convergencia lenta O(1/n)', 'Sensible a pendientes pronunciadas cerca de los extremos'],
  },
  {
    id: 'midpoint',
    name: 'Regla del Punto Medio',
    symbol: 'M_n',
    order: 'O(1/n²)',
    formula: 'M_n = Δx · ∑_{i=1}^n f((x_{i-1} + x_i) / 2)',
    samplePoint: 'x_i^* = a + (i - 0.5)Δx',
    description:
      'Evalúa la función en el centro geométrico exacto de cada partición. Equivale a trapecios formados por la recta tangente en el punto medio.',
    whenToUse: [
      'Cuando se requiere una precisión significativamente mayor que las sumas izquierda o derecha sin disparar el valor de n.',
      'Curvas suaves donde los triángulos de error por encima y por debajo de la curva se cancelan naturalmente.',
      'Integración numérica de propósito general cuando se busca simplicidad y alta exactitud.',
      'Excelente compromiso entre sencillez y alta precisión evaluando un punto representativo por intervalo.',
    ],
    underOverBehavior:
      'Subestima en curvas cóncavas hacia arriba (f\'\' > 0); Sobreestima en curvas cóncavas hacia abajo (f\'\' < 0).',
    pros: [
      'Convergencia cuadrática O(1/n²)',
      'La cancelación geométrica natural de errores por encima y por debajo de la curva ofrece gran exactitud',
    ],
    cons: ['Requiere evaluar la función en puntos medios fraccionarios'],
  },
];

export const HelpTab: React.FC = () => {
  const [activeCategory, setActiveCategory] = useState<SectionCategory>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredMethods = METHODS_DATA.filter((m) =>
    searchQuery === ''
      ? true
      : m.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        m.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        m.whenToUse.some((item) =>
          item.toLowerCase().includes(searchQuery.toLowerCase())
        )
  );

  return (
    <div className="space-y-6 max-w-4xl w-full mx-auto pb-12">
      <div className="bg-zinc-900/60 backdrop-blur-xl border border-white/[0.08] rounded-2xl p-6 sm:p-7 shadow-[0_8px_32px_rgba(0,0,0,0.4),inset_0_1px_0_0_rgba(255,255,255,0.08)] space-y-5">
        <div className="space-y-2">
          <span className="inline-block text-xs font-mono uppercase tracking-wider text-zinc-300 bg-white/[0.04] px-2.5 py-1 rounded-lg border border-white/[0.08]">
            Base de Conocimiento
          </span>
          <h1 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
            Guía de Cálculo e Integración Numérica
          </h1>
          <p className="text-sm text-zinc-300 leading-relaxed max-w-2xl">
            Fundamentos teóricos y aplicaciones prácticas de las Sumas de
            Riemann y métodos de aproximación numérica.
          </p>
        </div>

        <div className="pt-4 border-t border-white/[0.06] flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
          <div className="flex flex-wrap gap-2 text-xs">
            {[
              { id: 'all', label: 'Todos los Temas' },
              { id: 'guide', label: 'Guía del Sistema' },
              { id: 'methods', label: 'Métodos de Riemann' },
              { id: 'matrix', label: 'Matriz de Decisión' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveCategory(tab.id as SectionCategory)}
                className={`px-3.5 py-1.5 rounded-lg font-medium transition-all cursor-pointer ${
                  activeCategory === tab.id
                    ? 'bg-white text-black font-semibold shadow-[0_0_15px_rgba(255,255,255,0.15)]'
                    : 'bg-white/[0.04] text-zinc-400 hover:text-white hover:bg-white/[0.08] border border-white/[0.06]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="w-full sm:w-56 shrink-0">
            <input
              type="text"
              placeholder="Buscar temas o fórmulas..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full px-3 py-1.5 bg-black/40 border border-white/[0.1] rounded-xl text-xs text-white placeholder:text-zinc-500 focus:outline-none focus:border-white/40 focus:ring-1 focus:ring-white/20 shadow-[inset_0_2px_4px_rgba(0,0,0,0.5)] transition-all"
            />
          </div>
        </div>
      </div>

      {(activeCategory === 'all' || activeCategory === 'guide') && (
        <section className="bg-zinc-900/60 backdrop-blur-xl border border-white/[0.08] rounded-2xl p-6 sm:p-7 shadow-[0_8px_32px_rgba(0,0,0,0.4),inset_0_1px_0_0_rgba(255,255,255,0.08)] space-y-5">
          <div className="border-b border-white/[0.06] pb-3">
            <h2 className="text-white font-semibold text-base tracking-tight">
              Cómo Utilizar Este Sistema
            </h2>
          </div>

          <div className="bg-black/30 border border-white/[0.06] rounded-xl p-5 space-y-3 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.04)]">
            <h3 className="text-white font-semibold text-sm">
              Módulo de Sumas de Riemann (Definidas)
            </h3>
            <ol className="space-y-2 text-xs text-zinc-300 list-decimal list-inside leading-relaxed">
              <li>
                <strong className="text-white">Ingresar Función f(x):</strong> Escribe la expresión en variable <code className="text-white font-mono bg-white/[0.06] px-1 py-0.5 rounded">x</code> (ej. <code className="text-white font-mono bg-white/[0.06] px-1 py-0.5 rounded">x^2 + 2x</code>).
              </li>
              <li>
                <strong className="text-white">Fijar Límites [a, b]:</strong> Define el extremo inferior <code className="text-white font-mono bg-white/[0.06] px-1 py-0.5 rounded">a</code> y superior <code className="text-white font-mono bg-white/[0.06] px-1 py-0.5 rounded">b</code>. El ancho es <code className="text-white font-mono bg-white/[0.06] px-1 py-0.5 rounded">b - a</code>.
              </li>
              <li>
                <strong className="text-white">Subintervalos (n):</strong> Determina en cuántas particiones dividir el intervalo. El paso es <code className="text-white font-mono bg-white/[0.06] px-1 py-0.5 rounded">Δx = (b - a) / n</code>.
              </li>
              <li>
                <strong className="text-white">Elegir Método:</strong> Selecciona entre Suma Izquierda, Suma Derecha o Punto Medio según las características de la función y la precisión deseada.
              </li>
            </ol>
          </div>
        </section>
      )}

      {(activeCategory === 'all' || activeCategory === 'methods') && (
        <section className="space-y-4">
          <div className="flex items-center justify-between border-b border-white/[0.06] pb-3">
            <h2 className="text-white font-semibold text-base tracking-tight">
              Métodos de Aproximación
            </h2>
            <span className="text-xs text-zinc-400 font-mono">
              {filteredMethods.length} métodos disponibles
            </span>
          </div>

          <div className="space-y-4">
            {filteredMethods.map((method) => (
              <div
                key={method.id}
                className="bg-zinc-900/60 backdrop-blur-xl border border-white/[0.08] rounded-2xl p-6 shadow-[0_8px_32px_rgba(0,0,0,0.4),inset_0_1px_0_0_rgba(255,255,255,0.08)] space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.06] pb-3">
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-bold text-white">
                      {method.name}
                    </span>
                    <span className="font-mono text-xs px-2 py-0.5 rounded bg-white/[0.08] text-white font-bold border border-white/[0.12]">
                      {method.symbol}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-xs">
                    <span className="text-zinc-400">Orden de Error:</span>
                    <span className="font-mono px-2 py-0.5 rounded bg-black/40 text-white font-medium border border-white/[0.08]">
                      {method.order}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-black/40 p-3.5 rounded-xl border border-white/[0.06] text-xs font-mono">
                  <div>
                    <span className="text-zinc-400 block text-[11px] uppercase tracking-wider font-sans font-medium mb-1">
                      Fórmula de la Suma
                    </span>
                    <span className="text-white font-semibold">{method.formula}</span>
                  </div>
                  <div>
                    <span className="text-zinc-400 block text-[11px] uppercase tracking-wider font-sans font-medium mb-1">
                      Punto de Evaluación (x_i*)
                    </span>
                    <span className="text-zinc-200">{method.samplePoint}</span>
                  </div>
                </div>

                <p className="text-xs text-zinc-300 leading-relaxed">
                  {method.description}
                </p>

                <div className="bg-black/30 border border-white/[0.06] rounded-xl p-3.5 text-xs shadow-inner">
                  <strong className="text-white">Comportamiento: </strong>
                  <span className="text-zinc-300">{method.underOverBehavior}</span>
                </div>

                <div className="space-y-2">
                  <span className="text-xs font-semibold text-zinc-200 uppercase tracking-wider block">
                    ¿Cuándo utilizar este método?
                  </span>
                  <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                    {method.whenToUse.map((reason, idx) => (
                      <li
                        key={idx}
                        className="bg-black/30 p-3 rounded-lg border border-white/[0.06] text-zinc-200 leading-relaxed"
                      >
                        {reason}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {(activeCategory === 'all' || activeCategory === 'matrix') && (
        <section className="bg-zinc-900/60 backdrop-blur-xl border border-white/[0.08] rounded-2xl p-6 sm:p-7 shadow-[0_8px_32px_rgba(0,0,0,0.4),inset_0_1px_0_0_rgba(255,255,255,0.08)] space-y-4">
          <div className="border-b border-white/[0.06] pb-3">
            <h2 className="text-white font-semibold text-base tracking-tight">
              Comparativa y Matriz de Decisión
            </h2>
          </div>

          <p className="text-xs text-zinc-300">
            Comparativa de órdenes de convergencia, comportamiento ante curvaturas y casos de aplicación sugeridos.
          </p>

          <div className="w-full overflow-x-auto rounded-xl border border-white/[0.08]">
            <table className="w-full text-left text-xs">
              <thead className="bg-black/60 text-zinc-300 uppercase tracking-wider text-[11px] font-semibold border-b border-white/[0.08]">
                <tr>
                  <th className="py-3 px-4">Método</th>
                  <th className="py-3 px-4">Orden de Error</th>
                  <th className="py-3 px-4">Creciente (f&apos; &gt; 0)</th>
                  <th className="py-3 px-4">Cóncava Arriba (f&apos;&apos; &gt; 0)</th>
                  <th className="py-3 px-4">Exacto Para</th>
                  <th className="py-3 px-4">Aplicación Principal</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06] text-zinc-300 font-mono">
                <tr className="hover:bg-white/[0.02]">
                  <td className="py-2.5 px-4 font-semibold text-white font-sans">Suma Izquierda (L_n)</td>
                  <td className="py-2.5 px-4 text-white">O(1/n)</td>
                  <td className="py-2.5 px-4 text-zinc-300 font-sans">Subestima</td>
                  <td className="py-2.5 px-4 text-zinc-400 font-sans">Depende de f&apos;</td>
                  <td className="py-2.5 px-4 text-zinc-400 font-sans">Constantes</td>
                  <td className="py-2.5 px-4 text-zinc-200 font-sans text-xs">Cotas inferiores, sensores al inicio</td>
                </tr>
                <tr className="hover:bg-white/[0.02]">
                  <td className="py-2.5 px-4 font-semibold text-white font-sans">Suma Derecha (R_n)</td>
                  <td className="py-2.5 px-4 text-white">O(1/n)</td>
                  <td className="py-2.5 px-4 text-zinc-300 font-sans">Sobreestima</td>
                  <td className="py-2.5 px-4 text-zinc-400 font-sans">Depende de f&apos;</td>
                  <td className="py-2.5 px-4 text-zinc-400 font-sans">Constantes</td>
                  <td className="py-2.5 px-4 text-zinc-200 font-sans text-xs">Cotas superiores, datos al cierre</td>
                </tr>
                <tr className="hover:bg-white/[0.02]">
                  <td className="py-2.5 px-4 font-semibold text-white font-sans">Punto Medio (M_n)</td>
                  <td className="py-2.5 px-4 text-white">O(1/n²)</td>
                  <td className="py-2.5 px-4 text-zinc-300 font-sans">Equilibrado</td>
                  <td className="py-2.5 px-4 text-zinc-300 font-sans">Subestima</td>
                  <td className="py-2.5 px-4 text-white font-sans">Lineales f(x) = mx + b</td>
                  <td className="py-2.5 px-4 text-zinc-200 font-sans text-xs">Curvas continuas de alta precisión</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
};
