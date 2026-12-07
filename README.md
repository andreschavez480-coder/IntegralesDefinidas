# Guía Técnica y de Exposición — Sistema de Sumas de Riemann (CesunLab)

> **Propósito del documento:** Manual técnico exhaustivo diseñado para dominar cada archivo, módulo, importación, algoritmo, expresión regular y patrón avanzado de React/TypeScript y Python que conforma el sistema **CesunLab (Calculadora de Sumas de Riemann)**. Pensado como guía de estudio y respaldo inmediato ante preguntas técnicas o matemáticas durante la exposición.

---

## Tabla de Contenidos

1. [Visión General y Arquitectura del Sistema](#1-visión-general-y-arquitectura-del-sistema)
2. [Configuración, Dependencias y Arranque del Proyecto Web](#2-configuración-dependencias-y-arranque-del-proyecto-web)
3. [Tipos y Contratos de Datos (`src/types/riemann.ts`)](#3-tipos-y-contratos-de-datos-srctypesriemannts)
4. [Motor Matemático y Compilador Seguro (`src/utils/calculator.ts`)](#4-motor-matemático-y-compilador-seguro-srcutilscalculatorts)
5. [Conversor de Expresiones a LaTeX (`src/utils/mathUtils.ts`)](#5-conversor-de-expresiones-a-latex-srcutilsmathutilsts)
6. [Orquestador Principal (`src/App.tsx`)](#6-orquestador-principal-srcapptsx)
7. [Componentes de Interfaz de Usuario (`src/components/`)](#7-componentes-de-interfaz-de-usuario-srccomponents)
8. [Hojas de Estilo y Animaciones (`src/index.css`)](#8-hojas-de-estilo-y-animaciones-srcindexcss)
9. [Prototipo de Consola en Python (`calculadora.py`)](#9-prototipo-de-consola-en-python-calculadorapy)
10. [Comparativa Técnica: Python vs. Aplicación Web](#10-comparativa-técnica-python-vs-aplicación-web)
11. [Banco de Preguntas Difíciles de Exposición (Q&A)](#11-banco-de-preguntas-difíciles-de-exposición-qa)
12. [Glosario Rápido de Hooks, Conceptos y Fórmulas](#12-glosario-rápido-de-hooks-conceptos-y-fórmulas)

---

## 1. Visión General y Arquitectura del Sistema

El proyecto **CesunLab** resuelve aproximaciones de **integrales definidas** $\int_a^b f(x)\,dx$ mediante **Sumas de Riemann** bajo un enfoque **estrictamente numérico y tabular** (sin cálculo simbólico de antiderivadas y sin gráficas pesadas).

Está compuesto por **dos entregables independientes que comparten la misma lógica matemática**:

1. **Prototipo / Motor de consola en Python (`calculadora.py`)**: Script autocontenido usando únicamente la librería estándar de Python (`math`, `re`, `typing`), pensado para validación temprana y ejecución por terminal.
2. **Aplicación Web Interactiva (`riemann/`)**: Aplicación SPA (*Single Page Application*) desarrollada con **React 18, TypeScript, Vite, Tailwind CSS v4, KaTeX y Lucide React**. Se ejecuta **100% en el navegador (client-side)** sin necesidad de servidor backend ni base de datos.

### Estructura de Archivos

```text
Python/
├── calculadora.py                        # Motor interactivo de consola en Python
└── riemann/                              # Aplicación Web (React + TypeScript + Vite)
    ├── index.html                        # HTML base, favicon SVG inline y punto de montaje #root
    ├── package.json                      # Dependencias, scripts de desarrollo y compilación
    ├── vite.config.ts                    # Configuración del empaquetador Vite + plugins
    ├── tsconfig.json                     # Raíz de referencias TypeScript
    ├── tsconfig.app.json                 # Reglas estrictas de TypeScript para src/
    ├── tsconfig.node.json                # Reglas de TypeScript para vite.config.ts
    └── src/
        ├── main.tsx                      # Punto de entrada: monta React y carga CSS de KaTeX
        ├── index.css                     # Tailwind CSS v4, scrollbars y animaciones CSS
        ├── vite-env.d.ts                 # Tipos ambientales de Vite
        ├── App.tsx                       # Estado global, orquestación de cálculo y pestañas
        ├── types/
        │   └── riemann.ts                # Tipos e interfaces compartidas
        ├── utils/
        │   ├── calculator.ts             # Compilador seguro f(x) + motor de Sumas de Riemann
        │   └── mathUtils.ts              # Traductor de texto matemático a código LaTeX
        └── components/
            ├── Header.tsx                # Barra superior con pestañas e indicador animado
            ├── InputPanel.tsx            # Formulario principal + Modal Portal de visualización
            ├── MethodSelector.tsx        # Tarjetas de selección L_n, R_n, M_n
            ├── NumberStepperInput.tsx    # Input numérico custom con +/- y mantener presionado
            ├── MathView.tsx              # Envoltorio optimizado de KaTeX
            ├── ResultsPanel.tsx          # Resultados, errores, comparativa y tabla paginada
            └── HelpTab.tsx               # Manual didáctico filtrable por secciones
```

### Flujo de Datos Unidireccional (Arquitectura React)

```text
  Usuario escribe en InputPanel (f(x), a, b, n, método, decimales, valor analítico)
                 │
                 ▼  (actualiza estado mediante setState)
              App.tsx  ◄─── mantiene state, result, calcError, activeTab
                 │
                 ▼  (al presionar "Calcular" o al cargar la app)
     computeRiemannSum() en utils/calculator.ts
        ├── Valida límites, n, decimales y diferencial dx
        ├── Compila f(x) con compileMathFunction() (sanitizado + new Function)
        ├── Calcula Δx, invierte límites si a > b, ejecuta bucle i=1..n
        ├── Evalúa también las otras 2 variantes (L_n, R_n, M_n) y su dispersión
        └── Calcula error absoluto y Er% si existe valor analítico
                 │
                 ▼  (retorna CalculationResult o lanza Error)
           ResultsPanel.tsx
        ├── Renderiza fórmulas con MathView (KaTeX) + formatExpressionToLatex()
        ├── Muestra comparación L_n / R_n / M_n y margen de error
        └── Muestra tabla paginada (50 filas/página, tope 500 filas en DOM)
```

---

## 2. Configuración, Dependencias y Arranque del Proyecto Web

### 2.1 `package.json` — Dependencias y Scripts

| Paquete | Tipo | ¿Qué hace y por qué se usa en el proyecto? |
| :--- | :--- | :--- |
| **`react` (^18.3.1)** | Producción | Librería principal de interfaz declarativa basada en componentes y Hooks (`useState`, `useEffect`, `useRef`, `useMemo`, `useCallback`). |
| **`react-dom` (^18.3.1)** | Producción | Conector entre React y el DOM del navegador. Aporta `createRoot` (en `main.tsx`) y `createPortal` (en el modal de `InputPanel.tsx`). |
| **`katex` (^0.19.1)** | Producción | Motor de renderizado tipográfico matemático (LaTeX → HTML/CSS) creado por Khan Academy. Es síncrono, ultrarrápido y mucho más ligero que MathJax. |
| **`lucide-react` (^0.468.0)** | Producción | Biblioteca de íconos vectoriales SVG ligeros como componentes React (`AlertCircle`, `Eye`, `Maximize2`, `Minimize2`, `X`, `ChevronUp`, `ChevronDown`). |
| **`vite` (^6.0.5)** | Desarrollo | Empaquetador y servidor de desarrollo de nueva generación. Usa ES Modules nativos para recarga instantánea (HMR) y Rollup para generar `dist/`. |
| **`@vitejs/plugin-react`** | Desarrollo | Plugin oficial que permite a Vite transformar JSX/TSX y habilitar Fast Refresh en React. |
| **`tailwindcss` (^4.0.0)** | Desarrollo | Framework CSS utilitario (*utility-first*). Permite estilizar directamente mediante clases (`bg-zinc-900/60`, `rounded-2xl`, etc.). |
| **`@tailwindcss/vite`** | Desarrollo | Plugin nativo de Tailwind v4 para Vite (elimina la necesidad de `tailwind.config.js` y `postcss.config.js`). |
| **`typescript` (~5.6.2)** | Desarrollo | Superset de JavaScript con tipado estático. Detecta errores de tipos antes de ejecutar la app. |
| **`@types/react`, `@types/react-dom`, `@types/katex`** | Desarrollo | Archivos de declaración `.d.ts` que le enseñan a TypeScript las firmas y tipos de esas librerías. |

**Scripts disponibles:**
- `"dev": "vite"` → Levanta el servidor local de desarrollo con recarga en vivo.
- `"build": "tsc -b && vite build"` → Primero ejecuta el compilador de TypeScript en modo *build/project references* (`tsc -b`) para verificar cero errores de tipos; si pasa, Vite empaqueta y minifica todo en la carpeta `dist/`.
- `"preview": "vite preview"` → Sirve localmente la carpeta `dist/` compilada para probar cómo se verá en producción.
- `"type": "module"` → Indica a Node.js que el proyecto usa sintaxis moderna `import`/`export` (ESM) en lugar de `require()` (CommonJS).

### 2.2 `index.html`

- `<html lang="es">`: Define el idioma español para lectores de pantalla y navegadores.
- `<link rel="icon" type="image/svg+xml" href="data:image/svg+xml,...">`: **Truco interesante** — el ícono de la pestaña del navegador es un SVG incrustado directamente como **Data URI** (no requiere descargar un archivo `.ico` externo).
- `<div id="root"></div>`: Contenedor vacío donde React inyectará toda la interfaz.
- `<script type="module" src="/src/main.tsx"></script>`: Vite intercepta esta petición en desarrollo y transpila TypeScript al vuelo; en producción la reemplaza por el bundle JS minificado.

### 2.3 `vite.config.ts`

```ts
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
})
```
- `defineConfig(...)`: Función auxiliar de Vite que solo provee autocompletado y validación de tipos para la configuración.
- `plugins`: Activa soporte para React (JSX/TSX) y el motor Oxide de Tailwind CSS v4.

### 2.4 `tsconfig.json`, `tsconfig.app.json` y `tsconfig.node.json`

TypeScript está dividido en **3 archivos** usando el patrón **Project References**:
1. **`tsconfig.json`**: Archivo raíz vacío (`"files": []`) que referencia a los otros dos.
2. **`tsconfig.app.json`**: Aplica a `src/` (código que corre en el **navegador**).
   - `"target": "ES2020"` y `"lib": ["ES2020", "DOM", "DOM.Iterable"]`: Habilita APIs del navegador (`window`, `document`, `requestAnimationFrame`).
   - `"jsx": "react-jsx"`: Usa la transformación moderna de JSX.
   - `"noEmit": true`: TypeScript solo revisa tipos; Vite se encarga de emitir el JavaScript final.
   - `"strict": true`, `"noUnusedLocals": true`, `"noUnusedParameters": true`: Máximo nivel de rigor para evitar variables sin usar o `null`/`undefined` no controlados.
3. **`tsconfig.node.json`**: Aplica exclusivamente a `vite.config.ts` (código que corre en **Node.js**, sin acceso al `DOM`).

### 2.5 `src/vite-env.d.ts` y `src/main.tsx`

- **`src/vite-env.d.ts`**: Contiene `/// <reference types="vite/client" />`, directiva de triple barra que importa las definiciones de tipos propias de Vite (por ejemplo, permitir importar archivos `.css` desde TypeScript).
- **`src/main.tsx`**:
  - **Importaciones:**
    - `React` y `ReactDOM` (de `'react-dom/client'`): API de React 18 para crear raíces concurrentes.
    - `App` de `'./App.tsx'`: Componente raíz.
    - `'./index.css'`: Estilos globales y directivas de Tailwind.
    - `'katex/dist/katex.min.css'`: **Crítico** — carga las fuentes tipográficas y reglas CSS de posicionamiento de fracciones, integrales y sumatorias. Sin esta línea, las fórmulas se verían desordenadas.
  - **Código clave:**
    ```tsx
    ReactDOM.createRoot(document.getElementById('root')!).render(
      <React.StrictMode>
        <App />
      </React.StrictMode>,
    )
    ```
    - El signo `!` es el **Non-null Assertion Operator** de TypeScript: asegura al compilador que `#root` existe y no será `null`.
    - `<React.StrictMode>`: Herramienta exclusiva de desarrollo que detecta efectos secundarios impuros y prácticas obsoletas.

---

## 3. Tipos y Contratos de Datos (`src/types/riemann.ts`)

Este módulo no genera código JavaScript en tiempo de ejecución: únicamente define los **contratos de tipos** que comparten todos los módulos.

| Símbolo | Tipo | Explicación detallada |
| :--- | :--- | :--- |
| **`RiemannMethod`** | `type` (Union Type) | `'left' \| 'right' \| 'midpoint'`. Restringe los métodos a exactamente esas 3 cadenas; cualquier error tipográfico es rechazado al compilar. |
| **`MethodConfig`** | `interface` | Ficha de cada método en `MethodSelector.tsx`: `id`, `name`, `symbol`, `formula` (LaTeX de $x_i^*$) y `description`. |
| **`CalculatorState`** | `interface` | Todo lo que el usuario controla en el formulario: `functionStr`, `a`, `b`, `n`, `method`, `decimals`, `analyticalValue`. |
| **`IntervalRow`** | `interface` | Una fila de la tabla de iteraciones: `index` ($i$), `intervalStr`, `xStar` ($x_i^*$), `fxStar` ($f(x_i^*)$) y `subArea` ($f(x_i^*)\Delta x$). |

> **Detalle clave para exposición:** ¿Por qué `a`, `b`, `n` y `analyticalValue` son `string` y no `number` dentro de `CalculatorState`?
> Porque en formularios controlados de React, el usuario puede borrar el campo completo (`""`), empezar a escribir un negativo (`"-"`) o un decimal incompleto (`"2."`). Si se guardaran como `number`, el navegador impediría escribir `"-"` o borrar el cero inicial. Por eso se almacenan como texto mientras el usuario edita y se convierten/validan a `Number` al momento de calcular.

---

## 4. Motor Matemático y Compilador Seguro (`src/utils/calculator.ts`)

Es el **núcleo lógico** de la aplicación web. Es un módulo de TypeScript puro (sin React ni DOM), lo que permite probarlo y reutilizarlo de forma independiente.

### 4.1 Importaciones

```ts
import type { RiemannMethod, IntervalRow } from '../types/riemann';
```
- **`import type`**: Indica que `RiemannMethod` e `IntervalRow` son exclusivamente tipos y se eliminan por completo al compilar a JavaScript (cero sobrecarga en el bundle final).

### 4.2 Interfaz `CalculationResult`

Empaqueta todos los datos que `ResultsPanel.tsx` necesita:
- **Entradas normalizadas:** `functionStr`, `a`, `b`, `inverted` (indica si $a > b$), `n`, `method`, `decimals`.
- **Resultados principales:** `dx` ($\Delta x$), `approximation` (valor final con signo aplicado), `rawSum` (sumatoria bruta antes de invertir signo).
- **Comparativa simultánea:** `leftSum`, `rightSum`, `midpointSum` (cada uno `number | null` por si alguna variante cae en una asíntota), `dispersion` ($\max - \min$ de las variantes válidas).
- **Análisis de error:** `analyticalValue`, `errorAbsoluto`, `errorPorcentual` (todos `number | null`).
- **Datos tabulares:** `rows` (hasta 500 `IntervalRow`) y `totalRowsCount` (el valor real de $n$).

### 4.3 Lupa de Código Complicado #1: `DIFFERENTIAL_REGEX`

```ts
export const DIFFERENTIAL_REGEX =
  /(?:\\(?:mathrm|text|operatorname)?\{d\}\s*[a-zA-Z]|\\d[a-zA-Z]\b|(?:^|[^a-zA-Z]|[xX])d\s*[*·•×]?\s*[([{]?\s*([a-zA-Z])\s*[)\]}]?(?![a-zA-Z]))/i;
```

**¿Por qué existe?** Muchos estudiantes escriben `x^2 + 2x dx` o `sin(x) d(x)` en el campo de $f(x)$. Si se dejara pasar, `dx` se interpretaría como variables desconocidas y daría un error confuso. Esta expresión regular detecta **cualquier forma de diferencial** para mostrar un aviso educativo inmediato.

**Desglose pieza por pieza** (bandera `/i` = insensible a mayúsculas; `(?:...)` = grupo sin captura):

| Fragmento | Qué detecta | Ejemplos que bloquea |
| :--- | :--- | :--- |
| `\\(?:mathrm\|text\|operatorname)?\{d\}\s*[a-zA-Z]` | Comandos LaTeX para diferencial | `\mathrm{d}x`, `\text{d}x`, `\operatorname{d}t` |
| `\\d[a-zA-Z]\b` | Atajo LaTeX seguido de una letra aislada | `\dx`, `\dt` |
| `(?:^\|[^a-zA-Z]\|[xX])` | Antes de la `d` debe haber: inicio de cadena, un carácter no alfabético (espacio, número, `)`, `+`) **o** la variable `x`/`X` | `dx`, `2dx`, `x^2dx`, `2xdx`, `(x+1)dx` |
| `d\s*[*·•×]?\s*` | La letra `d`, espacios opcionales y multiplicador opcional | `d x`, `d*x`, `d·x`, `d×x` |
| `[([{]?\s*([a-zA-Z])\s*[)\]}]?` | Variable diferencial opcionalmente rodeada de paréntesis, corchetes o llaves | `dx`, `d(x)`, `d[x]`, `d{x}`, `du` |
| `(?![a-zA-Z])` | **Negative Lookahead**: después de esa única letra NO puede seguir otra letra | Evita falsos positivos en palabras con `d` seguida de varias letras (como `deg`, `div`) |

La función `hasDifferential(expr)` valida que la cadena no esté vacía y retorna `DIFFERENTIAL_REGEX.test(expr)`.

### 4.4 Lupa de Código Complicado #2: `compileMathFunction(expr)`

Toma una cadena humana (ej. `"-2x^2 + 3sen(x) + (x+1)(x-1)"`) y devuelve una **función JavaScript real y segura** `(x: number) => number`. Ejecuta **9 etapas**:

#### Etapa 1: Limpieza y rechazo de diferencial
`expr.trim()` quita espacios. Si queda vacía o contiene `dx`, lanza un `Error` descriptivo.

#### Etapa 2: Operador de potencia
`cleaned.replace(/\^/g, '**')`. En JavaScript, `^` NO es potencia sino el operador binario **XOR** (`2^3` daría `1`). El operador real de exponenciación es `**`.

#### Etapa 3: Alias de funciones en español
```ts
cleaned = cleaned.replace(/\barcsen\b(?=\s*\()/gi, 'asin');
cleaned = cleaned.replace(/\bsen\b(?=\s*\()/gi, 'sin');
```
- `\b` (*word boundary*) asegura coincidir la palabra completa.
- `(?=\s*\()` (*positive lookahead*) verifica que le siga un `(` sin consumirlo. Así `sen(x)` pasa a `sin(x)`.

#### Etapa 4: Multiplicación implícita (3 reglas)
1. `/(\d)([a-zA-Z(])/g` → `'$1*$2'`: `2x` → `2*x`, `3sin(x)` → `3*sin(x)`, `2(x+1)` → `2*(x+1)`.
2. `/(\))([0-9a-zA-Z(])/g` → `'$1*$2'`: `(x+1)(x-1)` → `(x+1)*(x-1)`, `(x+1)x` → `(x+1)*x`.
3. `/\bx\s*\(/g` → `'x*('`: `x(x+1)` → `x*(x+1)`. Gracias a `\b`, NO daña `exp(x)`.

#### Etapa 5: Corrección de negación unaria antes de potencia (`-x**2`)
```ts
cleaned = cleaned.replace(
  /(^|[(,+\-*/])\s*-(?=\s*(?:[a-zA-Z0-9_.]+|\([^)]+\))\s*\*\*)/g,
  '$1-1*'
);
```
En JavaScript, `-x**2` provoca un **`SyntaxError`** (el estándar prohíbe la ambigüedad entre `(-x)**2` y `-(x**2)`). Matemáticamente, $-x^2 = -(x^2) = -1 \cdot x^2$. La regex detecta un `-` al inicio o tras `(`, `,`, `+`, `-`, `*`, `/` que precede a un término seguido de `**` y lo reescribe como `-1*`, lo cual es válido y respeta la jerarquía matemática.

#### Etapa 6: Mapeo al objeto `Math` y constantes
- Recorre `mathKeys` (`sin`, `cos`, `tan`, `asin`, `acos`, `atan`, `sinh`, `cosh`, `tanh`, `sqrt`, `abs`, `exp`, `log10`, `log2`, `log`) y reemplaza cada nombre seguido de `(` por `Math.<fn>`.
- `ln(...)` → `Math.log(...)` (en JS `Math.log` es el logaritmo natural).
- `pi` → `Math.PI`; `e` → `Math.E` (con lookahead negativo para no tocar `e` dentro de otros tokens).

#### Etapa 7: Sandboxing / Seguridad (lista blanca estricta)
```ts
const forbidden = /[^0-9a-zA-Z_+\-*/().\s]/;
if (forbidden.test(cleaned)) { throw new Error(...); }

const withoutMath = cleaned.replace(/Math\.[a-zA-Z0-9_]+/g, '');
const unknownIdentifiers = withoutMath.match(/\b[a-zA-Z_][a-zA-Z0-9_]*\b/g);
if (unknownIdentifiers) {
  const invalid = unknownIdentifiers.filter((id) => id !== 'x');
  if (invalid.length > 0) { throw new Error(...); }
}
```
Dos barreras de seguridad:
1. Se rechaza cualquier carácter fuera de dígitos, letras, guion bajo, paréntesis, punto y operadores aritméticos (bloquea `;`, `=`, `[`, `{`, comillas, backticks).
2. Se quitan las llamadas legítimas `Math.*` y se buscan los identificadores restantes. Si aparece **cualquier palabra que no sea `x`** (como `window`, `document`, `alert`, `fetch`), se rechaza antes de compilar.

#### Etapa 8: Compilación dinámica con `new Function`
```ts
compiledFn = new Function('x', 'Math', `"use strict"; return (${cleaned});`)
```
- Se compila **una sola vez** (no en cada iteración), recibe `x` y `Math` como parámetros explícitos y usa `"use strict"`.
- Evaluar `compiledFn(x, Math)` un millón de veces ($n = 1{,}000{,}000$) toma apenas decenas de milisegundos.

#### Etapa 9: Closure envoltorio de evaluación segura
Retorna una función flecha `(x: number) => { ... }` que:
1. Ejecuta `compiledFn(x, Math)` dentro de `try/catch`.
2. Revisa `typeof res !== 'number' || Number.isNaN(res)`: detecta valores fuera del dominio real (`sqrt(-4)`, `ln(-1)`).
3. Revisa `!Number.isFinite(res)`: detecta `Infinity` (división entre cero, asíntotas como `tan(pi/2)`).

### 4.5 Funciones Auxiliares de Cálculo

- **`samplePoint(i, aOrd, dx, method)`**: Calcula $x_i^*$ para $i \in \{1, \dots, n\}$:
  - `'left'`: $a_{\text{ord}} + (i - 1)\Delta x$
  - `'right'`: $a_{\text{ord}} + i\Delta x$
  - `'midpoint'`: $a_{\text{ord}} + (i - 0.5)\Delta x$
- **`evaluateVariantTotal(f, aOrd, dx, n, method, sign)`**: Calcula el total de una variante dentro de un `try/catch` y retorna `number | null`. Ejemplo: $f(x) = 1/x$ en $[0, 2]$ con **Punto Medio** funciona (nunca evalúa $x = 0$), pero la variante comparativa **Izquierda** sí evalúa $x_1^* = 0$. Gracias al `try/catch`, la app no colapsa: devuelve `null` y la UI muestra `"No definida"` en esa tarjeta.

### 4.6 Función Principal `computeRiemannSum(...)`

1. **Validación estricta de entradas:** `a`, `b`, `n` no vacíos y finitos; `n` entero con $1 \le n \le 1{,}000{,}000$; $a \ne b$; `decimals` entre 0 y 12.
2. **Compilación de $f(x)$** con `compileMathFunction`.
3. **Manejo de límites invertidos ($a > b$):**
   ```ts
   const inverted = a > b;
   const aOrd = inverted ? b : a;
   const bOrd = inverted ? a : b;
   const sign = inverted ? -1.0 : 1.0;
   const dx = (bOrd - aOrd) / n;
   ```
   Aplica $\int_a^b f(x)\,dx = -\int_b^a f(x)\,dx$. Así $\Delta x$ siempre es positivo y se multiplica por `sign = -1` al final.
4. **Bucle de sumatoria y optimización de memoria (`maxDisplayRows`):** itera `i = 1..n` acumulando `sumaBruta += fxStar * dx`, pero solo guarda objetos en `rows` si `i <= Math.min(n, 500)`. Con $n = 1{,}000{,}000$ la suma usa todos los rectángulos sin crear un millón de objetos.
5. **Comparativa de las 3 variantes sin trabajo duplicado:** si el método elegido ya fue `'left'`, reutiliza `integralAprox`; solo llama a `evaluateVariantTotal` para los otros dos.
6. **Dispersión con Type Guard:**
   ```ts
   const validVariants = [leftSum, rightSum, midpointSum].filter(
     (v): v is number => v !== null
   );
   ```
   `(v): v is number` es un **Type Predicate**: confirma a TypeScript que el arreglo resultante es `number[]` sin `null`.
7. **Error absoluto y porcentual ($Er\%$):** con valor analítico $V_{\text{ref}}$:
   - $E_a = |V_{\text{ref}} - V_{\text{aprox}}|$
   - Si $V_{\text{ref}} \neq 0$: $Er\% = \frac{E_a}{|V_{\text{ref}}|} \times 100$; si es 0, `errorPorcentual = null` y la UI muestra `"No definido (Ref = 0)"`.

---

## 5. Conversor de Expresiones a LaTeX (`src/utils/mathUtils.ts`)

Única función exportada: **`formatExpressionToLatex(expr: string): string`**. Transforma la sintaxis ASCII del usuario en LaTeX para que **KaTeX** lo renderice en vivo. No tiene importaciones.

| Paso | Regla | Entrada | Salida LaTeX | ¿Por qué en este orden? |
| :---: | :--- | :--- | :--- | :--- |
| 1 | `**` → `^` | `x**2` | `x^2` | Unifica la sintaxis con LaTeX. |
| 2 | `^` final → `^{\square}` | `x^` | `x^{\square}` | Si el usuario apenas tecleó `x^`, KaTeX daría error; se pone un cuadrito hueco como placeholder. |
| 3 | `asin/arcsen`, `acos/arccos`, `atan/arctan`, `sen` | `sen(x)` | `\sin(x)` | Normaliza español e inversas antes de las funciones genéricas. |
| 4 | `log10` → `\log_{10}`, `log2` → `\log_{2}` | `log10(x)` | `\log_{10}(x)` | **Crítico:** debe ir antes de `log` genérico. |
| 5 | `sin, cos, tan, sinh, cosh, tanh, ln, log, exp` → `\fn` | `cos(x)` | `\cos(x)` | En LaTeX `\cos` se escribe en romana vertical, no como variables en cursiva. |
| 6 | `abs(...)` → `\left|...\right|` | `abs(x-1)` | `\left|x-1\right|` | Barras autoajustables. |
| 7 | `sqrt(...)` → `\sqrt{...}` | `sqrt(x+1)` | `\sqrt{x+1}` | Símbolo de radical real. |
| 8 | `pi` → `\pi` | `2*pi` | `2*\pi` | Convierte `pi` en $\pi$. |
| 9 | `*` → `\cdot` | `2*x` | `2 \cdot x` | Reemplaza el asterisco por el punto matemático. |
| 10 | `^(...)` y `^valor` → `^{...}` | `x^(2+1)`, `x^-2` | `x^{2+1}`, `x^{-2}` | En LaTeX `x^-2` solo eleva el signo; las llaves elevan todo el exponente. |

---

## 6. Orquestador Principal (`src/App.tsx`)

Componente padre que mantiene el estado central y coordina los subcomponentes.

**Importaciones:** `useState, useEffect` (react); `CalculatorState` (tipos); `Header, TabType`; `InputPanel`, `ResultsPanel`, `HelpTab`; `computeRiemannSum, CalculationResult`.

1. **`DEFAULT_STATE`**: ejemplo inicial ($f(x) = x^2 + 2x$ en $[0, 4]$, $n = 10$, izquierda, 6 decimales) para que la app abra con un resultado útil.
2. **4 estados:** `activeTab`, `state` (formulario), `result` (último resultado o `null`), `calcError` (mensaje o `null`).
3. **`calculate(currentState)`**: envuelve `computeRiemannSum` en `try/catch`. En éxito guarda el resultado; en error limpia `result` y captura `(err as Error).message` (en TypeScript estricto el `catch` tipa el error como `unknown`, por eso se castea).
4. **`useEffect(() => { calculate(DEFAULT_STATE); }, [])`**: el arreglo vacío `[]` significa "ejecutar una sola vez al montar", mostrando el ejemplo inicial.
5. **Truco `key={activeTab}`**: al cambiar de pestaña, React trata el `<div>` como un elemento nuevo y vuelve a disparar la animación CSS de entrada.
6. **Luz ambiental superior**: `<div>` absoluto con `bg-gradient-to-b`, `blur-3xl` y `pointer-events-none` (no bloquea clics).

---

## 7. Componentes de Interfaz de Usuario (`src/components/`)

### 7.1 `Header.tsx` — Navegación con indicador deslizante

**Importaciones:** `React, { useRef, useState, useEffect }`.

Barra superior fija (`sticky top-0 z-50 backdrop-blur-xl`) con dos pestañas y una "píldora" de fondo que se desliza al botón activo.

```tsx
const containerRef = useRef<HTMLDivElement>(null);
const buttonRefs = useRef<{ [key in TabType]?: HTMLButtonElement | null }>({});

const updateIndicator = () => {
  const activeEl = buttonRefs.current[activeTab];
  const container = containerRef.current;
  if (activeEl && container) {
    const containerRect = container.getBoundingClientRect();
    const activeRect = activeEl.getBoundingClientRect();
    setIndicatorStyle({
      left: activeRect.left - containerRect.left,
      width: activeRect.width,
      opacity: 1,
    });
  }
};
```
- `buttonRefs` es un diccionario de **Callback Refs** que guarda el nodo real del DOM de cada botón.
- `getBoundingClientRect()` mide coordenadas en píxeles; restar `activeRect.left - containerRect.left` da el desplazamiento relativo exacto sin importar el tamaño de pantalla.
- El fondo usa `transform: translateX(...)` y `width` con `transition-all duration-300` (animación acelerada por GPU).
- **Dos `useEffect`**: uno recalcula al cambiar `activeTab`; otro escucha `resize` y retorna una **función de limpieza** (`removeEventListener`) para evitar fugas de memoria.

### 7.2 `MathView.tsx` — Motor de renderizado KaTeX

**Importaciones:** `React, { useMemo }`; `katex`.

Convierte un string LaTeX (prop `math`) en tipografía matemática, en línea (`<span>`) o en bloque (`block`, `<div>`).

```tsx
const html = useMemo(() => {
  try {
    return katex.renderToString(math, {
      displayMode: block, throwOnError: false, strict: false, output: 'html',
    });
  } catch { return math; }
}, [math, block]);
```
- **`useMemo`**: solo vuelve a parsear si cambian `math` o `block`.
- **`displayMode`**: grande (límites arriba/abajo) vs. compacto en línea.
- **`throwOnError: false`**: una fórmula incompleta no rompe la app.
- **`strict: false`**: evita advertencias ruidosas.
- **`output: 'html'`**: evita duplicar árboles MathML ocultos.
- **`dangerouslySetInnerHTML`**: es seguro aquí porque el HTML proviene de `katex.renderToString()`, que escapa texto malicioso.

### 7.3 `MethodSelector.tsx` — Selector de variantes

**Importaciones:** `React`; tipos `RiemannMethod, MethodConfig`; `MathView`.

Muestra 3 tarjetas (**Izquierda $L_n$**, **Derecha $R_n$**, **Punto Medio $M_n$**) con descripción y fórmula de $x_i^*$. El arreglo `METHODS` está fuera del componente (no se recrea en cada render). Usa `type="button"` para que un clic no envíe el `<form>`.

### 7.4 `NumberStepperInput.tsx` — Input numérico con Press-and-Hold

**Importaciones:** `React, { useRef, useCallback, useEffect }`; `{ ChevronUp, ChevronDown }` de `lucide-react`.

Reemplaza los spinners nativos (ocultos en `index.css`) y soporta: clic simple, **Shift** para saltos rápidos (`fastStep`), **mantener presionado** (tras 300 ms repite cada 65 ms), límites `min`/`max` y modo `integerOnly`.

**Lupa #1 — Patrón `latestProps` ref (anti *stale closures*):**
```tsx
const latestProps = useRef({ value, min, max, step, fastStep, integerOnly, onChange });
useEffect(() => {
  latestProps.current = { value, min, max, step, fastStep, integerOnly, onChange };
});
```
Con `setInterval`, si `stepValue` leyera directamente la prop `value`, quedaría atrapado con el valor viejo (*stale closure*) y en vez de `10 → 11 → 12` se quedaría en `11 → 11 → 11`. Al guardar las props actuales en `latestProps.current` tras cada render, `stepValue` siempre lee lo más reciente sin cambiar su identidad (`useCallback(..., [])`).

**Lupa #2 — Precisión decimal contra IEEE 754:**
```tsx
const stepDecimals = (effectiveStep.toString().split('.')[1] || '').length;
const currentDecimals = (curVal.split('.')[1] || '').length;
const precision = Math.min(8, Math.max(stepDecimals, currentDecimals));
nextVal = Number((currentNum + direction * effectiveStep).toFixed(precision));
```
En JS `0.1 + 0.2 = 0.30000000000000004`. Este bloque redondea con `.toFixed(precision)` para evitar basura decimal.

**Lupa #3 — Press-and-Hold y prevención de doble disparo:**
- `timerRef` guarda el `setTimeout` de 300 ms; `intervalRef` el `setInterval` de 65 ms.
- `stopRepeat()` limpia ambos al soltar (`onPointerUp`), al salir del botón (`onPointerLeave`) o al desmontar.
- **`steppedByPointerRef`**: un clic dispara `onPointerDown` y luego `onClick`; sin esta bandera cada clic sumaría 2. `handlePointerDown` la activa y `handleClick` la detecta, la resetea y retorna sin duplicar (dejando `onClick` útil para teclado/accesibilidad).
- `e.preventDefault()` en `onPointerDown` evita que el botón robe el foco del `<input>`.

### 7.5 `InputPanel.tsx` — Formulario, validación en vivo y Modal con Portal

El componente más extenso (~700 líneas).

**Importaciones:** `React, { useState, useEffect, useRef }`; `{ createPortal }` de `react-dom`; tipos `CalculatorState, RiemannMethod`; `MethodSelector`, `MathView`, `NumberStepperInput`; `formatExpressionToLatex`; `hasDifferential`; íconos `AlertCircle, Maximize2, Minimize2, Eye, X`.

**Secciones:**
1. **Validaciones derivadas en tiempo real:** `hasValidBounds`, `hasValidN`, `isInverted`, `dxValue`, `isDifferentialPresent`, recalculados en cada tecla.
2. **Campo `f(x)` + alerta de `dx` + referencia en vivo:** si hay `dx`, el borde se pone rojo, aparece una caja `role="alert"` y el botón "Calcular" se deshabilita. Debajo se renderiza `f(x) = ...` con `MathView`.
3. **Límites `[a, b]`** con aviso ámbar si $a > b$.
4. **Subintervalos `n`** (`integerOnly`, `min={1}`, `fastStep={10}`), presets `[4, 10, 20, 50, 100, 500]` y vista previa de $\Delta x$.
5. **Selector de método, decimales (4/5/6) y valor analítico opcional.**
6. **Botón de acceso al Modal + Modal flotante.**
7. **Botones de acción:** `Calcular Suma de Riemann` (submit) y `Restablecer`.

**Lupa #1 — Modal con `createPortal` y animación en 2 fases:**
```tsx
const [isModalMounted, setIsModalMounted] = useState(false);
const [isModalVisible, setIsModalVisible] = useState(false);

const handleOpenModal = () => {
  setIsModalMounted(true);
  requestAnimationFrame(() => {
    requestAnimationFrame(() => { setIsModalVisible(true); });
  });
};
```
1. **`createPortal(..., document.body)`**: un padre con `transform` o `backdrop-filter` rompe `position: fixed` y recorta modales. El portal lo inyecta al final de `<body>`, garantizando pantalla completa real.
2. **Dos estados (`isModalMounted` vs `isModalVisible`)**: con un solo booleano el modal desaparecería sin animación. Al abrir: se monta invisible y luego se activa la transición. Al cerrar: primero se anima la salida (240 ms) y solo después se desmonta.
3. **Doble `requestAnimationFrame`**: garantiza que el navegador pinte al menos un frame con `opacity-0` antes de disparar la transición.
4. **`Escape` y bloqueo de scroll**: un `useEffect` registra el listener y pone `document.body.style.overflow = 'hidden'`, restaurando el valor original en la función de limpieza.
5. **`stopPropagation`** en la tarjeta evita que un clic dentro cierre el modal por el backdrop.

**Lupa #2 — Construcción de LaTeX y muestreo de subintervalos:**
- **`needsParens`**: envuelve la función en `\left(...\right)` si tiene `+`, `-` o espacios (p. ej. $\int_a^b (x^2+2x)\,dx$) y omite paréntesis si es simple.
- **`subintervalSamples` (`useMemo`)**: si $n \le 4$ lista todos los subintervalos; si $n > 4$ muestra los primeros 2, `\dots` y el último.
- **3 vistas (`visualMode`)**: `'integral'`, `'sum'` y `'complete'`.

### 7.6 `ResultsPanel.tsx` — Resultados, margen de error y tabla paginada

**Importaciones:** `React, { useState, useEffect }`; `CalculationResult`; `MathView`; `formatExpressionToLatex`.

1. **Retornos tempranos:** si hay `error`, tarjeta roja; si `!result`, `null`.
2. **Reinicio de paginación:** `useEffect(() => setCurrentPage(1), [result])` evita mostrar una página vacía tras recalcular.
3. **Formateo de $\Delta x$ con negativos:** `aFormatted = aOrd < 0 ? `(${aOrd})` : `${aOrd}``, mostrando $\frac{4 - (-2)}{n}$ en vez de `4 - -2`.
4. **Margen de error:** con valor analítico muestra 3 tarjetas (referencia, error absoluto, $Er\%$); siempre muestra $L_n$, $R_n$, $M_n$ (resaltando la activa) y la **dispersión**.
5. **Tabla paso a paso:** columnas $i$, $[x_{i-1}, x_i]$, $x_i^*$, $f(x_i^*)$, área parcial; encabezado `sticky`; **paginación de 50 filas** con `slice`; aviso ámbar si $n > 500$; `<tfoot>` condicional que, si hubo inversión, muestra la sumatoria bruta y el resultado final con signo cambiado.

### 7.7 `HelpTab.tsx` — Guía interactiva

**Importaciones:** `React, { useState }`; `MathView`.

- **`METHODS_GUIDE`**: arreglo de objetos con campos `React.ReactNode` (`summary`, `behavior`, `whenToUse`) que combinan texto y fórmulas `<MathView />`.
- **Filtro `activeSection`** (`'all' | 'tutorial' | 'methods' | 'system'`) con renderizado condicional por sección.
- Incluye los 5 pasos manuales, un ejemplo resuelto ($f(x)=x^2$ en $[0,2]$, $n=4$, $R_4 = 3.75$ vs. exacto $8/3 \approx 2.6667$), fichas de $L_n$, $R_n$, $M_n$ con su orden de convergencia, tabla comparativa y manual de uso.

---

## 8. Hojas de Estilo y Animaciones (`src/index.css`)

- **`@import "tailwindcss";`**: sintaxis de **Tailwind CSS v4** (reemplaza `@tailwind base/components/utilities`).
- **`@layer base`**: fondo `#0e0e10`, texto claro, `font-feature-settings` tipográficos y ocultamiento de los spinners nativos de `<input type="number">` (WebKit y Firefox).
- **`.math-inline .katex` / `.math-block .katex-display`**: ajustan escala y márgenes de KaTeX.
- **`.scrollbar-none` / `.scrollbar-subtle`**: scrollbars discretas compatibles con Firefox y Chrome/Edge/Safari.
- **`@keyframes tabTransition` / `.animate-view-transition`**: entrada de 240 ms con `cubic-bezier(0.16, 1, 0.3, 1)` y `will-change: opacity, transform`.

---

## 9. Prototipo de Consola en Python (`calculadora.py`)

Motor original (~317 líneas), ejecutable con `python3 calculadora.py`, sin dependencias externas.

### 9.1 Importaciones

```python
import math
import re
from typing import Callable, Dict, List, Optional
```
- **`math`**: funciones matemáticas (`sin`, `cos`, `exp`, `log`, `sqrt`, `isfinite`, `pi`, `e`...).
- **`re`**: expresiones regulares (para `DIFFERENTIAL_REGEX`).
- **`typing`**: anotaciones de tipo: `Callable[[float], float]` (función de `float` a `float`), `Dict`, `List`, `Optional[float]` (`float | None`).

### 9.2 Constantes globales

- **`DIFFERENTIAL_REGEX`**: compilada una vez con `re.compile(..., re.IGNORECASE)`; misma expresión que en la versión web.
- **`SAFE_MATH_NAMESPACE`**: diccionario con el único entorno visible al evaluar $f(x)$ (`x`, `pi`, `e`, `sqrt`, `abs`, `pow`, trigonométricas, `exp`, `log`, `ln`, `log10`, `log2`).

### 9.3 Funciones principales

#### `construir_funcion(expresion)` → `Callable[[float], float]`
**Patrón: función de orden superior + *closure*.** Valida con `DIFFERENTIAL_REGEX`, convierte `^` en `**` y retorna una función interna `f(x)`:
```python
def f(x: float) -> float:
    namespace = dict(SAFE_MATH_NAMESPACE)
    namespace["x"] = x
    try:
        resultado = eval(expr_limpia, {"__builtins__": {}}, namespace)
    except ZeroDivisionError as exc:
        raise ValueError(f"División entre cero al evaluar f({x}).") from exc
```
- **Seguridad — `{"__builtins__": {}}`**: por defecto `eval()` tiene acceso a funciones peligrosas (`open`, `__import__('os')`, `exec`). Al vaciar `__builtins__`, el código solo ve las funciones de `namespace`.
- **`raise ... from exc`** (*exception chaining*): traduce errores técnicos a mensajes en español preservando la causa original.
- Verifica que el resultado sea `int`/`float` (evita complejos) y no sea `NaN` ni infinito.

#### Lectores interactivos
- **`leer_numero`**: bucle `while True`, acepta coma o punto y constantes `pi`/`e` (ej. `pi/2`) evaluadas sin builtins.
- **`leer_entero_positivo`**: asegura entero con $n \ge 1$.
- **`leer_variante`**: diccionario `mapa` que normaliza múltiples entradas (`"1"`, `"i"`, `"left"`, `"izquierda"` → `"izquierda"`).

#### `punto_muestra` y `suma_riemann`
- **Protección contra `bool`:** `isinstance(n, bool)`. En Python `bool` hereda de `int` (`True == 1`), por eso se excluye explícitamente.
- Invierte límites si $a > b$ (`signo = -1.0`), calcula `dx`, construye `filas` y compara las 3 variantes con una **expresión generadora**:
  ```python
  s = sum(f(punto_muestra(k, a_ord, dx, var_key)) * dx for k in range(1, n + 1))
  ```
- Calcula `dispersion_variantes`, `error_absoluto` y `error_porcentual`.

#### `imprimir_reporte`
- **f-strings con formato dinámico anidado:** `fmt = f".{d}f"` y `f"{fila['x_star']:>12{fmt}}"`: con `d = 6` equivale a `:>12.6f` (alineado a la derecha, 12 de ancho, 6 decimales).
- `# type: ignore[...]` indica a verificadores como `mypy` que ignoren el tipo genérico `Dict[str, object]` en ese punto.

#### `ejecutar_interactivo` y guarda de entrada
- Llama a `construir_funcion` **antes** de pedir `a`, `b`, `n` para fallar rápido.
- `if __name__ == "__main__":` permite importar `suma_riemann()` desde otro script sin disparar el menú interactivo.

---

## 10. Comparativa Técnica: Python vs. Aplicación Web

| Aspecto | Prototipo Python (`calculadora.py`) | Aplicación Web (`riemann/`) |
| :--- | :--- | :--- |
| **Propósito** | Validación temprana del algoritmo y pruebas en consola. | Producto final interactivo, sin instalación. |
| **Compilación de $f(x)$** | `eval()` en cada llamada con `{"__builtins__": {}}` + `SAFE_MATH_NAMESPACE`. | Preprocesamiento con regex + lista blanca + compilación única con `new Function`. |
| **Multiplicación implícita (`2x`)** | Requiere `*` explícito. | Soporta `2x`, `3sin(x)`, `(x+1)(x-1)`, `x(x+1)`. |
| **Constantes en límites** | Acepta `pi`, `e/2` en el prompt. | Campos numéricos con `NumberStepperInput`. |
| **Decimales** | 0 a 15. | Selector de 4, 5 o 6 (motor soporta 0 a 12). |
| **Límite de `n`** | Sin límite fijo. | Tope de `1,000,000` (tabla: 500 filas paginadas de 50 en 50). |
| **Visualización** | Texto ASCII tabulado. | LaTeX en tiempo real con **KaTeX** + Modal con Portal. |
| **Variante comparativa con asíntota** | Interrumpe el reporte. | `evaluateVariantTotal` aísla el error y muestra `"No definida"`. |

---

## 11. Banco de Preguntas Difíciles de Exposición (Q&A)

### 1. ¿Por qué usaron `new Function` en JavaScript y `eval` en Python? ¿No es un riesgo de seguridad?
> Usar `eval` o `new Function` directo sobre texto libre sí sería peligroso, pero **nunca se ejecuta texto libre**. Antes de compilar, `compileMathFunction` aplica dos filtros de lista blanca: rechaza cualquier carácter no matemático y verifica que el único identificador restante (tras quitar `Math.*`) sea `x`. Cualquier intento como `window`, `document` o `alert` se bloquea antes de llamar a `new Function`. En Python equivale a vaciar `__builtins__` y exponer solo `SAFE_MATH_NAMESPACE`. Además, `new Function` se compila una sola vez, lo que da rendimiento casi nativo para $n = 1{,}000{,}000$.

### 2. ¿Qué pasa si un alumno escribe `x^2 + 5x dx` o `-x^2`?
> Si incluye `dx` (en texto, con paréntesis o en LaTeX), `DIFFERENTIAL_REGEX` lo detecta, muestra una alerta explicando que el sistema añade la diferencial automáticamente y bloquea el envío. Con `-x^2`, JavaScript lanza `SyntaxError` ante `-x**2`; el preprocesador lo reescribe como `-1*x**2`, respetando $-(x^2)$.

### 3. ¿Qué hace el sistema si $a > b$ o si $a = b$?
> Si $a = b$, muestra error porque $\Delta x = 0$. Si $a > b$, aplica $\int_a^b f(x)\,dx = -\int_b^a f(x)\,dx$: ordena el intervalo como $[b, a]$ para que $\Delta x$ sea positivo, multiplica el resultado por $-1$ y muestra un aviso en el formulario, los resultados y el pie de la tabla.

### 4. ¿Cómo manejan discontinuidades o valores fuera del dominio (`1/x` en `[-1, 1]`, `sqrt(x)` en `[-2, 2]`)?
> Cada evaluación valida: `NaN` (fuera del dominio real, como $\sqrt{-1}$ o $\ln 0$) o no finito (división entre cero), indicando el valor exacto de $x$. Si el método elegido es válido pero otra variante comparativa cae en la discontinuidad, `evaluateVariantTotal` captura el error y marca solo esa variante como `"No definida"`.

### 5. ¿Por qué el Punto Medio ($M_n$) es más preciso que $L_n$ y $R_n$?
> Al evaluar en el centro del subintervalo, el exceso de un lado se cancela con el defecto del otro. El error de $L_n$ y $R_n$ es $\mathcal{O}(1/n)$ (duplicar $n$ reduce el error a la mitad), mientras que el de $M_n$ es $\mathcal{O}(1/n^2)$ (duplicar $n$ lo reduce a una cuarta parte). Para funciones lineales, $M_n$ da el valor exacto desde $n = 1$.

### 6. ¿Qué pasa con $n = 1{,}000{,}000$? ¿No se congela la página?
> No: (1) $f(x)$ se compila **una sola vez**; (2) el bucle es aritmética pura (milisegundos) y **solo se guardan las primeras 500 filas** (`maxDisplayRows`), aclarando en pantalla que el total sí usa el millón completo; (3) la tabla pagina de 50 en 50, por lo que el DOM nunca dibuja más de 50 `<tr>`.

### 7. ¿Por qué no hicieron un backend con Python para la web?
> El alcance es académico, numérico y sin persistencia. Calcular en el navegador elimina latencia, costos de servidor y problemas de concurrencia cuando un salón completo usa la app, y se abre desde cualquier dispositivo. `calculadora.py` sirvió como motor base de verificación y prototipo de consola.

### 8. ¿Cómo evalúan el margen de error sin antiderivadas simbólicas?
> (1) **Sin valor exacto:** calculan $L_n$, $R_n$ y $M_n$ a la vez y muestran la **dispersión** ($\max - \min$) como indicador de convergencia (en funciones monótonas el valor exacto queda entre $L_n$ y $R_n$). (2) **Con valor analítico:** se calcula el error absoluto y el $Er\%$, protegiendo contra $V_{\text{ref}} = 0$.

### 9. ¿Por qué crearon `NumberStepperInput` en vez de un `<input type="number">` estándar?
> Los botones nativos cambian entre navegadores, son pequeños y no permiten saltos rápidos ni repetición controlada. El componente propio da **Shift para saltos**, **press-and-hold**, corrección de errores IEEE 754 y estética consistente.

### 10. ¿Qué hace `createPortal` en `InputPanel.tsx` y por qué doble `requestAnimationFrame`?
> `createPortal` renderiza el modal directamente en `document.body` para que el `backdrop-blur` o los contenedores del formulario no lo recorten. El doble `requestAnimationFrame` asegura que el navegador pinte primero el estado invisible antes de activar `isModalVisible`, garantizando que la transición de apertura se ejecute siempre.

---

## 12. Glosario Rápido de Hooks, Conceptos y Fórmulas

### React Hooks usados
- **`useState`**: estado reactivo que re-renderiza al cambiar (`state`, `result`, `activeTab`, `currentPage`, `isModalVisible`).
- **`useEffect`**: efectos tras el render: cálculo inicial (`App`), listener `resize` (`Header`), `Escape` y bloqueo de scroll (`InputPanel`), reinicio de paginación (`ResultsPanel`), limpieza de temporizadores (`NumberStepperInput`).
- **`useRef`**: valores mutables o nodos del DOM sin provocar re-render (`containerRef`, `buttonRefs`, `timerRef`, `intervalRef`, `latestProps`, `closeTimeoutRef`).
- **`useMemo`**: memoriza un cálculo costoso (`MathView` con KaTeX y `subintervalSamples`).
- **`useCallback`**: memoriza la referencia de una función (`stepValue`, `startRepeat`, `stopRepeat`).

### Conceptos de TypeScript / Web
- **`import type`**: solo existe en compilación, desaparece del JS final.
- **Type Guard (`(v): v is number => v !== null`)**: estrecha el tipo eliminando `null`.
- **Closure**: función interna que recuerda variables de su ámbito exterior.
- **Stale Closure**: bug donde una función conserva un valor de estado viejo; aquí se resuelve con `latestProps`.
- **KaTeX**: convierte notación LaTeX a HTML/CSS tipográfico.

### Resumen de Fórmulas
- **Ancho:** $\Delta x = \frac{b - a}{n}$ (si $a > b$, $\Delta x = \frac{a - b}{n}$ y se invierte el signo final).
- **Izquierda ($L_n$):** $x_i^* = a + (i - 1)\Delta x$, $L_n = \sum_{i=1}^{n} f(x_{i-1})\Delta x$, orden $\mathcal{O}(1/n)$.
- **Derecha ($R_n$):** $x_i^* = a + i\Delta x$, $R_n = \sum_{i=1}^{n} f(x_i)\Delta x$, orden $\mathcal{O}(1/n)$.
- **Punto Medio ($M_n$):** $x_i^* = a + \left(i - \tfrac{1}{2}\right)\Delta x$, $M_n = \sum_{i=1}^{n} f\!\left(\tfrac{x_{i-1}+x_i}{2}\right)\Delta x$, orden $\mathcal{O}(1/n^2)$.
- **Límites invertidos:** $\int_a^b f(x)\,dx = -\int_b^a f(x)\,dx$.
- **Error absoluto:** $E_a = |V_{\text{ref}} - V_{\text{aprox}}|$.
- **Error porcentual:** $E_r\% = \frac{|V_{\text{ref}} - V_{\text{aprox}}|}{|V_{\text{ref}}|} \times 100$ (con $V_{\text{ref}} \neq 0$).
