export type RiemannMethod =
  | 'left'
  | 'right'
  | 'midpoint'
  | 'trapezoid'
  | 'simpson';

export interface MethodConfig {
  id: RiemannMethod;
  name: string;
  symbol: string;
  formula: string;
  description: string;
  tag: string;
}

export interface CalculatorState {
  functionStr: string;
  a: number;
  b: number;
  n: number;
  method: RiemannMethod;
  showGrid: boolean;
  showRectangles: boolean;
  showCurve: boolean;
}

export interface IntervalRow {
  index: number;
  intervalStr: string;
  xStar: number;
  fxStar: number;
  subArea: number;
}
