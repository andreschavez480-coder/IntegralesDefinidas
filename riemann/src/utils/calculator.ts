import type { RiemannMethod, IntervalRow } from '../types/riemann';

export interface CalculationResult {
  functionStr: string;
  a: number;
  b: number;
  inverted: boolean;
  n: number;
  method: RiemannMethod;
  decimals: number;
  dx: number;
  approximation: number;
  rawSum: number;
  leftSum: number | null;
  rightSum: number | null;
  midpointSum: number | null;
  dispersion: number | null;
  analyticalValue: number | null;
  errorAbsoluto: number | null;
  errorPorcentual: number | null;
  rows: IntervalRow[];
  totalRowsCount: number;
}

/**
 * Expresión regular que detecta la diferencial 'dx' o cualquier diferencial 'd'
 * seguida de la variable de integración (o variable diferencial), en diversas formas:
 * ej. dx, d x, d(x), d[x], d{x}, \mathrm{d}x, \text{d}x, \dx, x^2dx, 6dx, 2xdx, etc.
 */
export const DIFFERENTIAL_REGEX =
  /(?:\\(?:mathrm|text|operatorname)?\{d\}\s*[a-zA-Z]|\\d[a-zA-Z]\b|(?:^|[^a-zA-Z]|[xX])d\s*[*·•×]?\s*[([{]?\s*([a-zA-Z])\s*[)\]}]?(?![a-zA-Z]))/i;

export const DIFFERENTIAL_ERROR_MESSAGE =
  'Solo debes ingresar la expresión de f(x) sin incluir dx (ni la diferencial), ya que el sistema lo agrega automáticamente.';

/**
 * Valida si la expresión ingresada contiene la diferencial dx o d<var>.
 */
export function hasDifferential(expr: string): boolean {
  if (!expr || !expr.trim()) return false;
  return DIFFERENTIAL_REGEX.test(expr);
}

/**
 * Compila una expresión de texto f(x) a una función JavaScript ejecutable.
 * Las funciones trigonométricas se evalúan en radianes.
 */
export function compileMathFunction(expr: string): (x: number) => number {
  let cleaned = expr.trim();
  if (!cleaned) {
    throw new Error('La función f(x) no puede estar vacía. Ingresa una expresión en variable x (ej. x^2 + 5x + 6).');
  }

  if (hasDifferential(cleaned)) {
    throw new Error(DIFFERENTIAL_ERROR_MESSAGE);
  }

  // Reemplazar comas decimales solo si parecen número (evitando romper argumentos múltiples si existieran)
  cleaned = cleaned.replace(/\^/g, '**');

  // Soportar funciones en español comunes: sen -> sin, arcsen -> asin, arccos -> acos, arctan -> atan
  cleaned = cleaned.replace(/\barcsen\b(?=\s*\()/gi, 'asin');
  cleaned = cleaned.replace(/\barccos\b(?=\s*\()/gi, 'acos');
  cleaned = cleaned.replace(/\barctan\b(?=\s*\()/gi, 'atan');
  cleaned = cleaned.replace(/\bsen\b(?=\s*\()/gi, 'sin');

  // Multiplicación implícita:
  // "2x" -> "2*x", "2sin(x)" -> "2*sin(x)", "2(x+1)" -> "2*(x+1)"
  cleaned = cleaned.replace(/(\d)([a-zA-Z(])/g, '$1*$2');
  // "(x+1)(x-1)" -> "(x+1)*(x-1)", "(x+1)2" -> "(x+1)*2", "(x+1)x" -> "(x+1)*x"
  cleaned = cleaned.replace(/(\))([0-9a-zA-Z(])/g, '$1*$2');
  // "x(x+1)" -> "x*(x+1)" (sin afectar nombres de funciones como sin(x) o exp(x))
  cleaned = cleaned.replace(/\bx\s*\(/g, 'x*(');

  // Corregir negación unaria antes de potencia en JS: ej. "-x**2" -> "-1*x**2", "-(x+1)**2" -> "-1*(x+1)**2"
  cleaned = cleaned.replace(
    /(^|[(,+\-*/])\s*-(?=\s*(?:[a-zA-Z0-9_.]+|\([^)]+\))\s*\*\*)/g,
    '$1-1*'
  );

  // Mapear funciones matemáticas permitidas a objeto Math
  const mathKeys = [
    'sin', 'cos', 'tan', 'asin', 'acos', 'atan',
    'sinh', 'cosh', 'tanh', 'sqrt', 'abs', 'exp',
    'log10', 'log2', 'log',
  ];

  for (const fn of mathKeys) {
    const regex = new RegExp(`\\b${fn}\\b(?=\\s*\\()`, 'gi');
    cleaned = cleaned.replace(regex, `Math.${fn}`);
  }

  // ln(x) -> Math.log(x)
  cleaned = cleaned.replace(/\bln\b(?=\s*\()/gi, 'Math.log');

  // Constantes pi y e
  cleaned = cleaned.replace(/\bpi\b/gi, 'Math.PI');
  cleaned = cleaned.replace(/\be\b(?![a-zA-Z0-9_])/g, 'Math.E');

  // Validar caracteres permitidos
  const forbidden = /[^0-9a-zA-Z_+\-*/().\s]/;
  if (forbidden.test(cleaned)) {
    throw new Error(
      'La expresión f(x) contiene caracteres no permitidos. Usa x, números, operadores (+, -, *, /, ^) y funciones estándar.'
    );
  }

  // Verificar que no existan identificadores desconocidos (solo x y Math.*)
  const withoutMath = cleaned.replace(/Math\.[a-zA-Z0-9_]+/g, '');
  const unknownIdentifiers = withoutMath.match(/\b[a-zA-Z_][a-zA-Z0-9_]*\b/g);
  if (unknownIdentifiers) {
    const invalid = unknownIdentifiers.filter((id) => id !== 'x');
    if (invalid.length > 0) {
      throw new Error(
        `Sintaxis no reconocida en f(x): "${invalid[0]}". Usa la variable x y funciones válidas como sin(x), cos(x), tan(x), exp(x), ln(x), sqrt(x), abs(x), pi, e.`
      );
    }
  }

  let compiledFn: (x: number, mathObj: Math) => number;
  try {
    // eslint-disable-next-line @typescript-eslint/no-implied-eval
    compiledFn = new Function('x', 'Math', `"use strict"; return (${cleaned});`) as (
      x: number,
      mathObj: Math
    ) => number;
  } catch {
    throw new Error(
      'Sintaxis mal formada en f(x). Revisa paréntesis, operadores o exponentes (ej. x^2 + 2x).'
    );
  }

  return (x: number) => {
    let res: number;
    try {
      res = compiledFn(x, Math);
    } catch {
      throw new Error(`No se pudo evaluar f(x) en x = ${x}. Revisa la sintaxis de la función.`);
    }

    if (typeof res !== 'number' || Number.isNaN(res)) {
      throw new Error(
        `Valor fuera del dominio real al evaluar f(${Number(x.toFixed(6))}) (por ejemplo, raíz de negativo o logaritmo de número no positivo).`
      );
    }
    if (!Number.isFinite(res)) {
      throw new Error(
        `División entre cero o discontinuidad (resultado infinito) al evaluar f(${Number(x.toFixed(6))}).`
      );
    }
    return res;
  };
}

function samplePoint(
  i: number,
  aOrd: number,
  dx: number,
  method: RiemannMethod
): number {
  if (method === 'left') return aOrd + (i - 1) * dx;
  if (method === 'right') return aOrd + i * dx;
  return aOrd + (i - 0.5) * dx;
}

function evaluateVariantTotal(
  f: (x: number) => number,
  aOrd: number,
  dx: number,
  n: number,
  method: RiemannMethod,
  sign: number
): number | null {
  try {
    let sum = 0.0;
    for (let i = 1; i <= n; i++) {
      const xStar = samplePoint(i, aOrd, dx, method);
      sum += f(xStar) * dx;
    }
    return sign * sum;
  } catch {
    return null;
  }
}

export function computeRiemannSum(
  functionStr: string,
  rawA: string | number,
  rawB: string | number,
  rawN: string | number,
  selectedMethod: RiemannMethod,
  decimals: number = 6,
  rawAnalytical?: string | number | null
): CalculationResult {
  // Validar campos vacíos y numéricos
  const aStr = String(rawA).trim();
  const bStr = String(rawB).trim();
  const nStr = String(rawN).trim();

  if (!aStr) {
    throw new Error('El límite inferior (a) no puede estar vacío.');
  }
  if (!bStr) {
    throw new Error('El límite superior (b) no puede estar vacío.');
  }
  if (!nStr) {
    throw new Error('El número de subintervalos (n) no puede estar vacío.');
  }

  const a = Number(aStr);
  const b = Number(bStr);
  const n = Number(nStr);

  if (!Number.isFinite(a)) {
    throw new Error('El límite inferior (a) debe ser un número real válido.');
  }
  if (!Number.isFinite(b)) {
    throw new Error('El límite superior (b) debe ser un número real válido.');
  }
  if (!Number.isFinite(n) || !Number.isInteger(n) || n < 1) {
    throw new Error('El número de subintervalos (n) debe ser un número entero positivo (n ≥ 1).');
  }
  if (n > 1000000) {
    throw new Error('Para mantener fluidez en el navegador, ingresa un valor de n menor o igual a 1,000,000.');
  }
  if (a === b) {
    throw new Error('Los límites de integración a y b no pueden ser iguales (el ancho Δx sería 0).');
  }
  if (decimals < 0 || decimals > 12) {
    throw new Error('La cantidad de cifras decimales debe estar entre 0 y 12.');
  }

  const f = compileMathFunction(functionStr);

  const inverted = a > b;
  const aOrd = inverted ? b : a;
  const bOrd = inverted ? a : b;
  const sign = inverted ? -1.0 : 1.0;

  const dx = (bOrd - aOrd) / n;

  const rows: IntervalRow[] = [];
  let sumaBruta = 0.0;

  const maxDisplayRows = Math.min(n, 500);

  for (let i = 1; i <= n; i++) {
    const xIzq = aOrd + (i - 1) * dx;
    const xDer = aOrd + i * dx;
    const xStar = samplePoint(i, aOrd, dx, selectedMethod);
    const fxStar = f(xStar);
    const areaParcial = fxStar * dx;

    sumaBruta += areaParcial;

    if (i <= maxDisplayRows) {
      rows.push({
        index: i,
        intervalStr: `[${xIzq.toFixed(decimals)}, ${xDer.toFixed(decimals)}]`,
        xStar,
        fxStar,
        subArea: areaParcial,
      });
    }
  }

  const integralAprox = sign * sumaBruta;

  // Evaluar las tres variantes de forma segura para comparación numérica
  const leftSum =
    selectedMethod === 'left'
      ? integralAprox
      : evaluateVariantTotal(f, aOrd, dx, n, 'left', sign);
  const rightSum =
    selectedMethod === 'right'
      ? integralAprox
      : evaluateVariantTotal(f, aOrd, dx, n, 'right', sign);
  const midpointSum =
    selectedMethod === 'midpoint'
      ? integralAprox
      : evaluateVariantTotal(f, aOrd, dx, n, 'midpoint', sign);

  const validVariants = [leftSum, rightSum, midpointSum].filter(
    (v): v is number => v !== null
  );
  const dispersion =
    validVariants.length >= 2
      ? Math.max(...validVariants) - Math.min(...validVariants)
      : null;

  // Parsear valor analítico de referencia si fue proporcionado
  let analyticalValNum: number | null = null;
  let errorAbsoluto: number | null = null;
  let errorPorcentual: number | null = null;

  if (rawAnalytical !== undefined && rawAnalytical !== null && String(rawAnalytical).trim() !== '') {
    const parsed = Number(String(rawAnalytical).trim());
    if (!Number.isFinite(parsed)) {
      throw new Error('El valor analítico de referencia debe ser un número real válido.');
    }
    analyticalValNum = parsed;
    errorAbsoluto = Math.abs(analyticalValNum - integralAprox);
    if (analyticalValNum !== 0) {
      errorPorcentual = (errorAbsoluto / Math.abs(analyticalValNum)) * 100.0;
    }
  }

  return {
    functionStr,
    a,
    b,
    inverted,
    n,
    method: selectedMethod,
    decimals,
    dx,
    approximation: integralAprox,
    rawSum: sumaBruta,
    leftSum,
    rightSum,
    midpointSum,
    dispersion,
    analyticalValue: analyticalValNum,
    errorAbsoluto,
    errorPorcentual,
    rows,
    totalRowsCount: n,
  };
}
