export interface FinancialInputs {
  ticker: string;
  // Current Financials
  currentRevenue: number; // In millions
  currentEbit: number; // In millions
  taxRate: number; // Percentage 0-100
  totalCash: number; // In millions
  totalDebt: number; // In millions
  sharesOutstanding: number; // In millions
  currentPrice: number;

  // Assumptions - Stage 1 (Years 1-5)
  revenueGrowthRate: number; // Percentage
  targetEbitMargin: number; // Percentage
  salesToCapitalRatio: number; // Efficiency metric (Revenue / Invested Capital)

  // Assumptions - Discount & Terminal
  wacc: number; // Percentage
  terminalGrowthRate: number; // Percentage
  terminalWacc: number; // Percentage
}

export interface YearProjection {
  year: number;
  revenue: number;
  growthRate: number;
  ebitMargin: number;
  ebit: number;
  tax: number;
  nopat: number;
  reinvestment: number;
  fcff: number;
  discountFactor: number;
  pvFcff: number;
}

export interface DCFModelOutput {
  projections: YearProjection[];
  terminalValue: number;
  pvTerminalValue: number;
  sumPvFcff: number;
  enterpriseValue: number;
  equityValue: number;
  valuePerShare: number;
  upside: number; // Percentage
}
