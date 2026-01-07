import { FinancialInputs, DCFModelOutput, YearProjection } from '../types';

// Linear interpolation helper
const lerp = (start: number, end: number, t: number) => start * (1 - t) + end * t;

export const calculateDCF = (inputs: FinancialInputs): DCFModelOutput => {
  const {
    currentRevenue,
    currentEbit,
    taxRate,
    revenueGrowthRate,
    targetEbitMargin,
    salesToCapitalRatio,
    wacc,
    terminalGrowthRate,
    terminalWacc,
    totalCash,
    totalDebt,
    sharesOutstanding,
    currentPrice
  } = inputs;

  const projections: YearProjection[] = [];
  let previousRevenue = currentRevenue;
  
  // We will do a 10 year model
  // Years 1-5: High Growth Stage
  // Years 6-10: Transition to Terminal Stage
  
  const initialMargin = currentRevenue > 0 ? (currentEbit / currentRevenue) * 100 : 0;

  for (let year = 1; year <= 10; year++) {
    let growthRate: number;
    let margin: number;
    let costOfCapital: number;

    if (year <= 5) {
      growthRate = revenueGrowthRate;
      // Gradually move margin towards target by year 5
      margin = lerp(initialMargin, targetEbitMargin, year / 5);
      costOfCapital = wacc;
    } else {
      // Fade growth to terminal rate
      const fadeProgress = (year - 5) / 5;
      growthRate = lerp(revenueGrowthRate, terminalGrowthRate, fadeProgress);
      margin = targetEbitMargin; // Assume stable margin in transition for simplicity
      // Fade WACC to terminal WACC
      costOfCapital = lerp(wacc, terminalWacc, fadeProgress);
    }

    const revenue = previousRevenue * (1 + growthRate / 100);
    const ebit = revenue * (margin / 100);
    const tax = ebit * (taxRate / 100);
    const nopat = ebit - tax;

    // Reinvestment = Change in Revenue / SalesToCapitalRatio
    const revenueChange = revenue - previousRevenue;
    const reinvestment = revenueChange / Math.max(salesToCapitalRatio, 0.1); // Avoid div by zero
    
    const fcff = nopat - reinvestment;

    // Discount Factor
    // For simplicity in a multi-stage with changing WACC, strictly we should chain them.
    // D_t = D_{t-1} / (1+r_t).
    // Let's approximate by chaining the specific year's rate for precision in transition.
    const prevDiscountFactor = year === 1 ? 1 : projections[year - 2].discountFactor;
    const discountFactor = prevDiscountFactor / (1 + costOfCapital / 100);
    const pvFcff = fcff * discountFactor;

    projections.push({
      year,
      revenue,
      growthRate,
      ebitMargin: margin,
      ebit,
      tax,
      nopat,
      reinvestment,
      fcff,
      discountFactor,
      pvFcff
    });

    previousRevenue = revenue;
  }

  // Terminal Value Calculation
  // TV = FCFF_11 / (WACC_term - g_term)
  // FCFF_11 estimate:
  const lastProj = projections[9]; // Year 10
  const termRevenue = lastProj.revenue * (1 + terminalGrowthRate / 100);
  const termEbit = termRevenue * (targetEbitMargin / 100); // Stable margin
  const termTax = termEbit * (taxRate / 100); // Assume stable tax rate
  const termNopat = termEbit - termTax;
  
  // In stable growth, Reinvestment = (g / ROC) * NOPAT or g * ReinvestmentRate.
  // Alternatively: Reinvestment = ChangeInRev / SalesToCapital.
  // Let's stick to SalesToCapital consistency or simple sustainable growth formula.
  // Using Sales/Capital:
  const termRevChange = termRevenue - lastProj.revenue;
  const termReinvestment = termRevChange / salesToCapitalRatio;
  
  const termFcff = termNopat - termReinvestment;

  // Cap Terminal Value if denominator is <= 0 (sanity check)
  const denominator = (terminalWacc - terminalGrowthRate) / 100;
  const safeDenominator = Math.max(denominator, 0.01); 
  
  const terminalValue = termFcff / safeDenominator;
  const pvTerminalValue = terminalValue * lastProj.discountFactor;

  const sumPvFcff = projections.reduce((acc, curr) => acc + curr.pvFcff, 0);
  
  const enterpriseValue = sumPvFcff + pvTerminalValue;
  const equityValue = enterpriseValue + totalCash - totalDebt;
  const valuePerShare = sharesOutstanding > 0 ? equityValue / sharesOutstanding : 0;
  
  const upside = currentPrice > 0 ? ((valuePerShare - currentPrice) / currentPrice) * 100 : 0;

  return {
    projections,
    terminalValue,
    pvTerminalValue,
    sumPvFcff,
    enterpriseValue,
    equityValue,
    valuePerShare,
    upside
  };
};
