from fractions import Fraction


# 1. MÓDULO DE INTEGRALES INDEFINIDAS (Con Fracciones)
def integrar_indefinida_polinomio(termino_str):
    """
    Resuelve términos simples en formato 'ax^n', 'x^n', 'ax' o 'a'
    usando fracciones exactas en lugar de decimales.
    """
    termino_str = termino_str.strip().replace(" ", "")
    if not termino_str:
        return ""

    # Caso 1: Término con potencia (contiene 'x^')
    if "x^" in termino_str:
        partes = termino_str.split("x^")
        coef_str = partes[0]
        exp_str = partes[1]
        
        # Determina coeficiente (a) como Fraction
        if coef_str == "" or coef_str == "+": coef = Fraction(1)
        elif coef_str == "-": coef = Fraction(-1)
        else: coef = Fraction(coef_str)
        
        # Determina exponente (n) como Fraction
        n = Fraction(exp_str)
        
        # Aplicar regla: (a * x^(n+1)) / (n+1)
        nuevo_exp = n + 1
        nuevo_coef = coef / nuevo_exp
        
        # Formatear el coeficiente (si el denominador es 1, mostrar solo el entero)
        coef_fmt = str(nuevo_coef.numerator) if nuevo_coef.denominator == 1 else f"{nuevo_coef.numerator}/{nuevo_coef.denominator}"
        
        if coef_fmt == "1": return f"x^{nuevo_exp}"
        if coef_fmt == "-1": return f"-x^{nuevo_exp}"
        return f"{coef_fmt}x^{nuevo_exp}"

    # Caso 2: Término lineal simple 'x' (potencia 1 implícita)
    elif "x" in termino_str:
        coef_str = termino_str.replace("x", "")
        if coef_str == "" or coef_str == "+": coef = Fraction(1)
        elif coef_str == "-": coef = Fraction(-1)
        else: coef = Fraction(coef_str)
        
        # Integral de x^1 es (x^2)/2
        nuevo_coef = coef / Fraction(2)
        coef_fmt = str(nuevo_coef.numerator) if nuevo_coef.denominator == 1 else f"{nuevo_coef.numerator}/{nuevo_coef.denominator}"
        
        if coef_fmt == "1": return "x^2"
        if coef_fmt == "-1": return "-x^2"
        return f"{coef_fmt}x^2"

    
    else:
        return f"{termino_str}x"


def calcular_indefinida(polinomio):
    """Separa el polinomio por sumas o restas e integra cada término"""
    polinomio = polinomio.replace("-", " -")
    polinomio = polinomio.replace("+", " ")
    terminos = polinomio.split()
    
    resultados_terminos = []
    for t in terminos:
        resultado_t = integrar_indefinida_polinomio(t)
        if resultado_t:
            if not resultado_t.startswith("-") and resultados_terminos:
                resultado_t = "+ " + resultado_t
            resultados_terminos.append(resultado_t)
            
    return " ".join(resultados_terminos) + " + C"



# 2. MÓDULO DE INTEGRALES DEFINIDAS (Método Numérico Simpson 1/3)

def f(x):
    return x**2 + 2*x

def calcular_definida(a, b, subintervalos=1000):
    if subintervalos % 2 != 0:
        subintervalos += 1
        
    h = (b - a) / subintervalos
    suma = f(a) + f(b)
    
    for i in range(1, subintervalos):
        punto_x = a + i * h
        if i % 2 != 0:
            suma += 4 * f(punto_x)
        else:
            suma += 2 * f(punto_x)
            
    resultado_num = (h / 3) * suma
    # Convertimos el resultado numérico a fracción aproximada si se desea
    return Fraction(resultado_num).limit_denominator(1000)



# 3. MENÚ PRINCIPAL DE LA CALCULADORA

print("=== CALCULADORA DE INTEGRALES ===")
print("1. Calcular Integral Indefinida")
print("2. Calcular Integral Definida")
opcion = input("Selecciona una opción (1 o 2): ")

if opcion == "1":
    print("\n--- INTEGRAL INDEFINIDA ---")
    print("Ingresa un polinomio")
    usuario_input = input("Introduce la función: ")
    print(f"\nLa integral indefinida es: {calcular_indefinida(usuario_input)}")

elif opcion == "2":
    print("\n--- INTEGRAL DEFINIDA ---")
    print("Calculando la integral de la función predefinida: f(x) = x^2 + 2x")
    lim_inf = float(input("Introduce el límite inferior (a): "))
    lim_sup = float(input("Introduce el límite superior (b): "))
    
    resultado = calcular_definida(lim_inf, lim_sup)
    print(f"\nEl área bajo la curva en el intervalo [{lim_inf}, {lim_sup}] es: {resultado}")
else:
    print("Opción no válida.")
