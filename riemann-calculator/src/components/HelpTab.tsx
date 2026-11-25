import React, { useState } from 'react';

type SectionCategory = 'all' | 'guide' | 'methods' | 'indefinite' | 'matrix';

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
      'Integración numérica de propósito general cuando métodos de orden superior resultan innecesariamente complejos.',
      'Es aproximadamente dos veces más precisa que la Regla Trapezoidal para el mismo número de particiones.',
    ],
    underOverBehavior:
      'Subestima en curvas cóncavas hacia arriba (f\'\' > 0); Sobreestima en curvas cóncavas hacia abajo (f\'\' < 0).',
    pros: [
      'Convergencia cuadrática O(1/n²)',
      'La cancelación geométrica del error ofrece aproximadamente el doble de exactitud que el método trapezoidal',
    ],
    cons: ['Requiere evaluar la función en puntos medios fraccionarios'],
  },
  {
    id: 'trapezoid',
    name: 'Regla Trapezoidal',
    symbol: 'T_n',
    order: 'O(1/n²)',
    formula: 'T_n = (Δx / 2) · [f(x_0) + 2f(x_1) + ... + 2f(x_{n-1}) + f(x_n)]',
    samplePoint: 'Segmento secante que une (x_{i-1}, f(x_{i-1})) con (x_i, f(x_i))',
    description:
      'Sustituye la parte superior plana de los rectángulos por segmentos secantes rectos, formando trapecios bajo la curva. Equivale exactamente al promedio (L_n + R_n) / 2.',
    whenToUse: [
      'Integrar datos experimentales tabulados donde los valores solo se conocen en nodos fijos {x_0, x_1, ..., x_n}.',
      'Funciones periódicas evaluadas sobre periodos completos (donde exhibe convergencia exponencial).',
      'Combinar con el Punto Medio para obtener la Regla de Simpson: S_n = (2M_n + T_n) / 3.',
    ],
    underOverBehavior:
      'Sobreestima en curvas cóncavas hacia arriba (f\'\' > 0); Subestima en curvas cóncavas hacia abajo (f\'\' < 0).',
    pros: [
      'Reutiliza evaluaciones de puntos frontera entre intervalos contiguos',
      'Especialmente robusto para tablas de datos discretos',
    ],
    cons: ['Presenta típicamente el doble de error que la regla del punto medio para igual n'],
  },
  {
    id: 'simpson',
    name: 'Regla de Simpson (1/3)',
    symbol: 'S_n',
    order: 'O(1/n⁴)',
    formula: 'S_n = (Δx / 3) · [f(x_0) + 4f(x_1) + 2f(x_2) + 4f(x_3) + ... + f(x_n)]',
    samplePoint: 'Arcos parabólicos de segundo grado sobre parejas consecutivas de intervalos',
    description:
      'Aproxima pares sucesivos de subintervalos mediante parábolas cuadráticas. Equivale a la media ponderada: (2M_n + T_n) / 3.',
    whenToUse: [
      'Cuando se requiere la máxima precisión científica con el menor número de evaluaciones de la función.',
      'Funciones continuas suaves con derivadas de orden 4 continuas.',
      'Es exacta (error nulo) para todos los polinomios de grado 3 o menor (cúbicos, cuadráticos y lineales).',
      'Requiere obligatoriamente que el número de subintervalos n sea par.',
    ],
    underOverBehavior:
      'El error depende de la cuarta derivada f^(4)(x). Es extraordinariamente pequeño en funciones suaves.',
    pros: [
      'Convergencia ultrarrápida de cuarto orden O(1/n⁴)',
      'Solución analítica exacta para polinomios de grado ≤ 3',
      'Estándar de referencia en cuadratura numérica no adaptativa',
    ],
    cons: ['Exige un número par de particiones (n % 2 === 0)', 'Sensible a funciones con esquinas o derivadas discontinuas'],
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
            Riemann, métodos de aproximación numérica y cálculo de integrales
            indefinidas polinómicas.
          </p>
        </div>

        <div className="pt-4 border-t border-white/[0.06] flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
          <div className="flex flex-wrap gap-2 text-xs">
            {[
              { id: 'all', label: 'Todos los Temas' },
              { id: 'guide', label: 'Guía del Sistema' },
              { id: 'methods', label: 'Métodos de Riemann' },
              { id: 'matrix', label: 'Matriz de Decisión' },
              { id: 'indefinite', label: 'Integrales Indefinidas' },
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

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
                  <strong className="text-white">Elegir Método:</strong> Selecciona entre Suma Izquierda, Derecha, Punto Medio, Trapezoidal o Regla de Simpson según la precisión deseada.
                </li>
              </ol>
            </div>

            <div className="bg-black/30 border border-white/[0.06] rounded-xl p-5 space-y-3 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.04)]">
              <h3 className="text-white font-semibold text-sm">
                Módulo de Integral Indefinida (Polinomios)
              </h3>
              <ol className="space-y-2 text-xs text-zinc-300 list-decimal list-inside leading-relaxed">
                <li>
                  <strong className="text-white">Ingresar Polinomio:</strong> Escribe tu expresión en notación algebraica estándar, ej. <code className="text-white font-mono bg-white/[0.06] px-1 py-0.5 rounded">4x^3 - 3x^2 + 6x - 7</code>.
                </li>
                <li>
                  <strong className="text-white">Variable de Integración:</strong> Por defecto es <code className="text-white font-mono bg-white/[0.06] px-1 py-0.5 rounded">x</code>, permitiendo también variables como <code className="text-white font-mono bg-white/[0.06] px-1 py-0.5 rounded">t</code> o <code className="text-white font-mono bg-white/[0.06] px-1 py-0.5 rounded">u</code>.
                </li>
                <li>
                  <strong className="text-white">Regla de la Potencia:</strong> Cada término <code className="text-white font-mono bg-white/[0.06] px-1 py-0.5 rounded">a · x^k</code> se integra analíticamente como <code className="text-white font-mono bg-white/[0.06] px-1 py-0.5 rounded">(a / (k + 1)) · x^(k + 1)</code>.
                </li>
                <li>
                  <strong className="text-white">Constante de Integración (+ C):</strong> Incluye formalmente la constante arbitraria <code className="text-white font-mono bg-white/[0.06] px-1 py-0.5 rounded">+ C</code> para la familia completa de antiderivadas.
                </li>
              </ol>
            </div>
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
                <tr className="hover:bg-white/[0.02]">
                  <td className="py-2.5 px-4 font-semibold text-white font-sans">Trapezoidal (T_n)</td>
                  <td className="py-2.5 px-4 text-white">O(1/n²)</td>
                  <td className="py-2.5 px-4 text-zinc-300 font-sans">Equilibrado</td>
                  <td className="py-2.5 px-4 text-zinc-300 font-sans">Sobreestima</td>
                  <td className="py-2.5 px-4 text-white font-sans">Lineales f(x) = mx + b</td>
                  <td className="py-2.5 px-4 text-zinc-200 font-sans text-xs">Tablas de datos experimentales</td>
                </tr>
                <tr className="hover:bg-white/[0.02]">
                  <td className="py-2.5 px-4 font-semibold text-white font-sans">Simpson (S_n)</td>
                  <td className="py-2.5 px-4 text-white font-bold">O(1/n⁴)</td>
                  <td className="py-2.5 px-4 text-zinc-300 font-sans">Neutral</td>
                  <td className="py-2.5 px-4 text-zinc-300 font-sans">Error O(1/n⁴)</td>
                  <td className="py-2.5 px-4 text-white font-sans">Polinomios grado ≤ 3</td>
                  <td className="py-2.5 px-4 text-zinc-200 font-sans text-xs">Máxima precisión científica</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>
      )}

      {(activeCategory === 'all' || activeCategory === 'indefinite') && (
        <section className="bg-zinc-900/60 backdrop-blur-xl border border-white/[0.08] rounded-2xl p-6 sm:p-7 shadow-[0_8px_32px_rgba(0,0,0,0.4),inset_0_1px_0_0_rgba(255,255,255,0.08)] space-y-5">
          <div className="border-b border-white/[0.06] pb-3">
            <h2 className="text-white font-semibold text-base tracking-tight">
              Integrales Indefinidas y Cálculo Polinómico
            </h2>
          </div>

          <div className="space-y-4 text-xs sm:text-sm text-zinc-300 leading-relaxed">
            <p>
              A diferencia de la <strong className="text-white">integral definida</strong> (que arroja un número representativo del área acumulada en $[a, b]$), la <strong className="text-white">integral indefinida</strong> genera una familia de funciones (la antiderivada o primitiva) cuya derivada coincide con el integrando original.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
              <div className="bg-black/30 p-4 rounded-xl border border-white/[0.06] space-y-2 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.04)]">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-zinc-300 block font-sans">
                  Regla de la Potencia
                </span>
                <div className="font-mono text-sm text-white font-bold bg-white/[0.06] px-2.5 py-1.5 rounded-lg border border-white/[0.08]">
                  ∫ x^k dx = [x^(k+1)] / (k+1) + C
                </div>
                <p className="text-xs text-zinc-400">
                  Válida para todo exponente real con k ≠ -1.
                </p>
              </div>

              <div className="bg-black/30 p-4 rounded-xl border border-white/[0.06] space-y-2 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.04)]">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-zinc-300 block font-sans">
                  Regla del Factor Constante
                </span>
                <div className="font-mono text-sm text-white font-bold bg-white/[0.06] px-2.5 py-1.5 rounded-lg border border-white/[0.08]">
                  ∫ c · f(x) dx = c · ∫ f(x) dx
                </div>
                <p className="text-xs text-zinc-400">
                  Los coeficientes constantes salen del operador integral inalterados.
                </p>
              </div>

              <div className="bg-black/30 p-4 rounded-xl border border-white/[0.06] space-y-2 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.04)]">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-zinc-300 block font-sans">
                  Regla de Suma y Resta
                </span>
                <div className="font-mono text-sm text-white font-bold bg-white/[0.06] px-2.5 py-1.5 rounded-lg border border-white/[0.08]">
                  ∫ [f(x) ± g(x)] dx = ∫ f dx ± ∫ g dx
                </div>
                <p className="text-xs text-zinc-400">
                  La integración es un operador lineal: cada término se integra independientemente.
                </p>
              </div>
            </div>

            <div className="bg-black/30 border border-white/[0.06] rounded-xl p-5 space-y-3 mt-4 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.04)]">
              <span className="text-xs font-semibold text-white uppercase tracking-wider block">
                Ejemplo Paso a Paso: Integración de 3x² + 2x - 5
              </span>
              <div className="font-mono text-xs sm:text-sm text-zinc-200 space-y-2 bg-black/50 p-4 rounded-lg border border-white/[0.06]">
                <div className="flex items-center gap-2">
                  <span className="text-zinc-400">Expresión:</span>
                  <span className="text-white">∫ (3x² + 2x - 5) dx</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-zinc-400">Término 1 (3x²):</span>
                  <span>3 · (x^(2+1) / (2+1)) = 3 · (x³ / 3) = <strong className="text-white font-bold">x³</strong></span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-zinc-400">Término 2 (2x¹):</span>
                  <span>2 · (x^(1+1) / (1+1)) = 2 · (x² / 2) = <strong className="text-white font-bold">x²</strong></span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-zinc-400">Término 3 (-5x⁰):</span>
                  <span>-5 · (x^(0+1) / (0+1)) = <strong className="text-white font-bold">-5x</strong></span>
                </div>
                <div className="pt-2 border-t border-white/[0.06] flex items-center gap-2 text-white font-bold">
                  <span className="text-zinc-400 font-normal">Antiderivada:</span>
                  <span className="text-white">x³ + x² - 5x + C</span>
                </div>
              </div>
              <p className="text-xs text-zinc-300">
                <strong className="text-white">¿Por qué la constante (+ C)?</strong> Dado que la derivada de cualquier número constante es cero (d/dx[C] = 0), el proceso de derivación pierde información sobre el desplazamiento vertical de la función. El término &quot;+ C&quot; restituye toda la familia de curvas posibles.
              </p>
            </div>
          </div>
        </section>
      )}
    </div>
  );
};
