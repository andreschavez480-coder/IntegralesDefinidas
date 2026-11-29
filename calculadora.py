import math
import re
from typing import Callable, Dict, List, Optional

DIFFERENTIAL_REGEX = re.compile(
    r'(?:\\(?:mathrm|text|operatorname)?\{d\}\s*[a-zA-Z]|\\d[a-zA-Z]\b|(?:^|[^a-zA-Z]|[xX])d\s*[*·•×]?\s*[([{]?\s*([a-zA-Z])\s*[)\]}]?(?![a-zA-Z]))',
    re.IGNORECASE,
)

SAFE_MATH_NAMESPACE: Dict[str, object] = {
    "x": 0.0,
    "pi": math.pi,
    "e": math.e,
    "sqrt": math.sqrt,
    "abs": abs,
    "pow": pow,
    "sin": math.sin,
    "cos": math.cos,
    "tan": math.tan,
    "asin": math.asin,
    "acos": math.acos,
    "atan": math.atan,
    "exp": math.exp,
    "log": math.log,
    "ln": math.log,
    "log10": math.log10,
    "log2": math.log2,
}


def construir_funcion(expresion: str) -> Callable[[float], float]:
    """Convierte una cadena matemática en f(x) de forma controlada."""
    expr_limpia = expresion.strip()
    if not expr_limpia:
        raise ValueError("La expresión f(x) no puede estar vacía.")

    if DIFFERENTIAL_REGEX.search(expr_limpia):
        raise ValueError(
            "Solo debes ingresar la expresión de f(x) sin incluir dx (ni la diferencial), "
            "ya que el sistema lo agrega automáticamente (ej. x^2 + 5x + 6)."
        )

    expr_limpia = expr_limpia.replace("^", "**")

    def f(x: float) -> float:
        namespace = dict(SAFE_MATH_NAMESPACE)
        namespace["x"] = x
        try:
            resultado = eval(expr_limpia, {"__builtins__": {}}, namespace)
        except ZeroDivisionError as exc:
            raise ValueError(f"División entre cero al evaluar f({x}).") from exc
        except ValueError as exc:
            raise ValueError(f"Dominio inválido al evaluar f({x}): {exc}") from exc
        except Exception as exc:
            raise ValueError(f"Error al evaluar '{expresion}' en x={x}: {exc}") from exc

        if not isinstance(resultado, (int, float)) or math.isnan(resultado) or math.isinf(resultado):
            raise ValueError(f"Resultado no real o no finito en x={x}: {resultado}")
        return float(resultado)

    return f


def leer_numero(mensaje: str) -> float:
    """Lee un número real aceptando coma o punto decimal y constantes como pi o e."""
    while True:
        raw = input(mensaje).strip().lower().replace(",", ".")
        try:
            valor = eval(raw, {"__builtins__": {}}, {"pi": math.pi, "e": math.e})
            if isinstance(valor, (int, float)) and math.isfinite(valor):
                return float(valor)
        except Exception:
            pass
        print("Entrada inválida. Ingresa un número real (ej. 0, 2.5, -1, pi, e/2).")


def leer_entero_positivo(mensaje: str) -> int:
    """Lee un entero mayor o igual a 1."""
    while True:
        raw = input(mensaje).strip()
        try:
            val = int(raw)
            if val >= 1:
                return val
        except ValueError:
            pass
        print("Ingresa un número entero positivo mayor o igual a 1 (ej. 4, 10, 20).")


def leer_variante() -> str:
    """Solicita y normaliza la variante de Riemann."""
    mapa = {
        "1": "izquierda",
        "izquierda": "izquierda",
        "i": "izquierda",
        "left": "izquierda",
        "l": "izquierda",
        "2": "derecha",
        "derecha": "derecha",
        "d": "derecha",
        "right": "derecha",
        "r": "derecha",
        "3": "punto_medio",
        "punto medio": "punto_medio",
        "punto_medio": "punto_medio",
        "medio": "punto_medio",
        "m": "punto_medio",
        "midpoint": "punto_medio",
    }
    while True:
        raw = input(
            "Variante [1: izquierda | 2: derecha | 3: punto_medio]: "
        ).strip().lower()
        if raw in mapa:
            return mapa[raw]
        print("Opción no válida. Escribe 1, 2 o 3 (o izquierda, derecha, punto_medio).")


def punto_muestra(i: int, a_ord: float, dx: float, variante: str) -> float:
    """Calcula x_i^* para i = 1, ..., n."""
    if variante == "izquierda":
        return a_ord + (i - 1) * dx
    if variante == "derecha":
        return a_ord + i * dx
    if variante == "punto_medio":
        return a_ord + (i - 0.5) * dx
    raise ValueError(f"Variante no reconocida: {variante}")


def suma_riemann(
    expresion: str,
    a: float,
    b: float,
    n: int,
    variante: str = "punto_medio",
    decimales: int = 6,
    valor_analitico: Optional[float] = None,
) -> Dict[str, object]:
    """Calcula la suma de Riemann en [a, b] con n subintervalos."""
    if not isinstance(n, int) or isinstance(n, bool) or n < 1:
        raise ValueError("'n' debe ser un entero positivo (n >= 1).")
    if decimales < 0 or decimales > 15:
        raise ValueError("'decimales' debe estar entre 0 y 15.")
    if a == b:
        raise ValueError("Los límites 'a' y 'b' no pueden ser iguales.")

    f = construir_funcion(expresion)

    invertido = a > b
    if invertido:
        a_ord, b_ord = b, a
        signo = -1.0
    else:
        a_ord, b_ord = a, b
        signo = 1.0

    dx = (b_ord - a_ord) / n
    filas: List[Dict[str, float]] = []
    suma_bruta = 0.0

    for i in range(1, n + 1):
        x_izq = a_ord + (i - 1) * dx
        x_der = a_ord + i * dx
        x_star = punto_muestra(i, a_ord, dx, variante)
        fx_star = f(x_star)
        area_parcial = fx_star * dx
        suma_bruta += area_parcial

        filas.append(
            {
                "i": i,
                "x_izq": x_izq,
                "x_der": x_der,
                "x_star": x_star,
                "fx_star": fx_star,
                "area_parcial": area_parcial,
            }
        )

    integral_aprox = signo * suma_bruta

    totales_variantes = {}
    for var_key, var_label in [
        ("izquierda", "Izquierda"),
        ("derecha", "Derecha"),
        ("punto_medio", "Punto medio"),
    ]:
        s = sum(f(punto_muestra(k, a_ord, dx, var_key)) * dx for k in range(1, n + 1))
        totales_variantes[var_label] = signo * s

    dispersion_variantes = max(totales_variantes.values()) - min(totales_variantes.values())

    error_absoluto: Optional[float] = None
    error_porcentual: Optional[float] = None
    if valor_analitico is not None:
        error_absoluto = abs(valor_analitico - integral_aprox)
        if valor_analitico != 0:
            error_porcentual = (error_absoluto / abs(valor_analitico)) * 100.0

    return {
        "expresion": expresion,
        "a": a,
        "b": b,
        "invertido": invertido,
        "n": n,
        "variante": variante,
        "decimales": decimales,
        "dx": dx,
        "integral_aprox": integral_aprox,
        "filas": filas,
        "totales_variantes": totales_variantes,
        "dispersion_variantes": dispersion_variantes,
        "valor_analitico": valor_analitico,
        "error_absoluto": error_absoluto,
        "error_porcentual": error_porcentual,
    }


def imprimir_reporte(resultado: Dict[str, object]) -> None:
    """Muestra resultados, tabla de iteraciones y margen de error."""
    d: int = resultado["decimales"]  # type: ignore[assignment]
    fmt = f".{d}f"

    print("\n" + "=" * 80)
    print(f"FUNCIÓN f(x) = {resultado['expresion']}")
    print(f"Intervalo: [{resultado['a']}, {resultado['b']}] | Subintervalos (n): {resultado['n']}")
    print(f"Criterio: {resultado['variante']}")
    if resultado["invertido"]:
        print("Nota: Como a > b, se aplicó ∫_a^b f(x) dx = -∫_b^a f(x) dx.")
    print("-" * 80)
    print(f"Ancho de subintervalo (Δx): {resultado['dx']:{fmt}}")
    print(f"Aproximación de la integral definida: {resultado['integral_aprox']:{fmt}}")
    print("-" * 80)

    encabezado = (
        f"{'i':>3} | {'Subintervalo [x_{i-1}, x_i]':<24} | "
        f"{'x_i^*':>12} | {'f(x_i^*)':>14} | {'Área parcial f(x_i^*)Δx':>22}"
    )
    print(encabezado)
    print("-" * len(encabezado))

    for fila in resultado["filas"]:  # type: ignore[attr-defined]
        intervalo_str = f"[{fila['x_izq']:{fmt}}, {fila['x_der']:{fmt}}]"
        print(
            f"{fila['i']:>3} | {intervalo_str:<24} | "
            f"{fila['x_star']:>12{fmt}} | {fila['fx_star']:>14{fmt}} | {fila['area_parcial']:>22{fmt}}"
        )

    print("-" * 80)
    print("Comparación entre variantes en este intervalo:")
    for nombre_var, val_var in resultado["totales_variantes"].items():  # type: ignore[attr-defined]
        print(f"  - {nombre_var:<13}: {val_var:{fmt}}")
    print(f"  - Dispersión (máx - mín): {resultado['dispersion_variantes']:{fmt}}")

    if resultado["valor_analitico"] is not None:
        print("-" * 80)
        print(f"Valor analítico de referencia: {resultado['valor_analitico']:{fmt}}")
        print(f"Error absoluto |Ref - Aprox|: {resultado['error_absoluto']:{fmt}}")
        if resultado["error_porcentual"] is not None:
            print(f"Error porcentual (Er%): {resultado['error_porcentual']:{fmt}}%")
        else:
            print("Error porcentual (Er%): No definido (referencia igual a 0).")
    print("=" * 80 + "\n")


def ejecutar_interactivo() -> None:
    """Ciclo interactivo para ingresar función, límites y parámetros."""
    print("=== CALCULADORA DE SUMAS DE RIEMANN ===")
    while True:
        try:
            expresion = input("\nIngresa f(x) (ej. x^2 + 5x + 6, sin(x), exp(x)): ").strip()
            construir_funcion(expresion)  # Valida sintaxis antes de pedir el resto

            a = leer_numero("Límite inferior (a): ")
            b = leer_numero("Límite superior (b): ")
            if a == b:
                print("Los límites 'a' y 'b' no pueden ser iguales. Intenta de nuevo.")
                continue

            n = leer_entero_positivo("Número de subintervalos (n >= 1): ")
            variante = leer_variante()

            dec_raw = input("Cifras decimales [Enter para 6]: ").strip()
            decimales = int(dec_raw) if dec_raw else 6
            if decimales < 0 or decimales > 15:
                print("Los decimales deben estar entre 0 y 15; se usará 6.")
                decimales = 6

            ref_raw = input("Valor analítico de referencia opcional (Enter para omitir): ").strip()
            valor_analitico = (
                float(eval(ref_raw.replace(",", "."), {"__builtins__": {}}, {"pi": math.pi, "e": math.e}))
                if ref_raw
                else None
            )

            resultado = suma_riemann(
                expresion=expresion,
                a=a,
                b=b,
                n=n,
                variante=variante,
                decimales=decimales,
                valor_analitico=valor_analitico,
            )
            imprimir_reporte(resultado)

        except Exception as err:
            print(f"\n[Error]: {err}")

        otra = input("¿Deseas calcular otra integral? (s/n): ").strip().lower()
        if otra not in ("s", "si", "sí", "y", "yes"):
            print("¡Hasta luego!")
            break


if __name__ == "__main__":
    ejecutar_interactivo()