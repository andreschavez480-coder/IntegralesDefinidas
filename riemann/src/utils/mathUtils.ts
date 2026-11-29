/**
 * Convierte expresiones matemáticas escritas por el usuario
 * (ej. "x^2 + 2x", "sin(x)", "sqrt(x)", "e^x", "ln(x)") a LaTeX válido para KaTeX.
 */
export function formatExpressionToLatex(expr: string): string {
  if (!expr || !expr.trim()) return '';

  let latex = expr.trim();

  // Normalizar ** a ^
  latex = latex.replace(/\*\*/g, '^');

  // Evitar errores visuales en KaTeX si el usuario termina de escribir "^" sin exponente aún
  latex = latex.replace(/\^\s*$/, '^{\\square}');

  // Reemplazar funciones inversas y en español a comandos válidos de KaTeX
  latex = latex.replace(/\b(asin|arcsen)\b/gi, '\\arcsin');
  latex = latex.replace(/\b(acos|arccos)\b/gi, '\\arccos');
  latex = latex.replace(/\b(atan|arctan)\b/gi, '\\arctan');
  latex = latex.replace(/\bsen\b/gi, '\\sin');

  // Reemplazar logaritmos con base explícita antes de log genérico
  latex = latex.replace(/\blog10\b/gi, '\\log_{10}');
  latex = latex.replace(/\blog2\b/gi, '\\log_{2}');

  // Funciones estándar soportadas por KaTeX
  latex = latex.replace(/\b(sin|cos|tan|sinh|cosh|tanh|ln|log|exp)\b/gi, '\\$1');

  // Valor absoluto abs(...) -> |...|
  latex = latex.replace(/\babs\(([^)]+)\)/gi, '\\left|$1\\right|');

  // Raíz cuadrada sqrt(...) -> \sqrt{...}
  latex = latex.replace(/\bsqrt\(([^)]+)\)/gi, '\\sqrt{$1}');

  // Constante pi
  latex = latex.replace(/\bpi\b/gi, '\\pi');

  // Multiplicaciones explícitas: * -> \cdot
  latex = latex.replace(/\*/g, ' \\cdot ');

  // Manejo de potencias con paréntesis o exponentes simples/negativos/decimales
  latex = latex.replace(/\^\(([^)]+)\)/g, '^{$1}');
  latex = latex.replace(/\^(-?[0-9a-zA-Z.]+)/g, '^{$1}');

  return latex;
}
