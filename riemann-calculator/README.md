# Automatic Riemann Sum Calculator

A Vite + React + TypeScript (TSX) + Tailwind CSS web application powered by **Bun**.

## 🚀 Quick Setup with Bun

To install dependencies and start the local development server:

```bash
cd riemann-calculator

# Install dependencies using Bun
bun install

# Start Vite development server
bun dev
```

The app will be available at `http://localhost:5173`.

---

## 🛠️ How this project was configured

If you want to recreate or run these commands step-by-step from scratch:

```bash
# 1. Create a Vite React TypeScript project with Bun
bun create vite riemann-calculator --template react-ts

# 2. Enter directory
cd riemann-calculator

# 3. Install Tailwind CSS v4 & icons
bun add @tailwindcss/vite tailwindcss lucide-react

# 4. Run Vite dev server
bun dev
```

---

## 📐 Project Structure

```
riemann-calculator/
├── index.html
├── package.json
├── tsconfig.json
├── tsconfig.app.json
├── tsconfig.node.json
├── vite.config.ts
├── src/
│   ├── main.tsx             # Application mount point
│   ├── App.tsx              # Main layout & tab orchestrator
│   ├── index.css            # Tailwind CSS directives
│   ├── types/
│   │   └── riemann.ts       # TypeScript interfaces for Riemann methods & state
│   └── components/
│       ├── Header.tsx       # Top bar with tab selector & branding
│       ├── InputPanel.tsx   # Function f(x), limits a & b, slider n, presets
│       ├── MethodSelector.tsx # Left, Right, Midpoint, Trapezoid, Simpson's
│       ├── GraphCanvas.tsx  # Interactive visualizer preview with grid & slices
│       ├── SummaryResults.tsx # Riemann approximation, exact value & errors
│       ├── StepTable.tsx    # Collapsible table of partition slices
│       └── IndefiniteTab.tsx# Symbolic antiderivative polynomial layout
```

---

## 🧩 Next Step: Adding the Math Engine

When you are ready to wire up the mathematical calculations:
- Parse math expressions (e.g., using `mathjs` or a custom evaluator based on your `Calculadora.py`).
- Implement the numeric Riemann sum loops in a dedicated `useRiemannSum` hook or utility.
- Draw real canvas/SVG paths for dynamic functions.
