export type RiemannMethod =
  | 'left'
  | 'right'
  | 'midpoint';

export interface MethodConfig {
  id: RiemannMethod;
  name: string;
  symbol: string;
  formula: string;
  description: string;
}

export interface CalculatorState {
  functionStr: string;
  a: string;
  b: string;
  n: string;
  method: RiemannMethod;
  decimals: number;
  analyticalValue: string;
}

export interface IntervalRow {
  index: number;
  intervalStr: string;
  xStar: number;
  fxStar: number;
  subArea: number;
}
