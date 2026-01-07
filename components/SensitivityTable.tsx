import React from 'react';
import { FinancialInputs } from '../types';
import { calculateDCF } from '../utils/dcf';
import { formatCurrency } from '../utils/math';

interface SensitivityTableProps {
  baseInputs: FinancialInputs;
}

const SensitivityTable: React.FC<SensitivityTableProps> = ({ baseInputs }) => {
  // Rows: WACC +/- 
  // Cols: Terminal Growth +/-
  
  const waccSteps = [-1.0, -0.5, 0, 0.5, 1.0]; // 5 rows
  const growthSteps = [-0.5, 0, 0.5]; // 3 cols

  return (
    <div className="bg-slate-800 rounded-lg border border-slate-700 p-5 shadow-sm">
      <h3 className="text-sm font-semibold text-slate-300 mb-4 uppercase tracking-wider">Sensitivity Analysis: Price per Share</h3>
      
      <div className="overflow-x-auto">
        <table className="w-full text-center text-sm">
          <thead>
            <tr>
              <th className="p-2 text-xs text-slate-500 font-normal border-b border-slate-700 border-r">WACC \ g</th>
              {growthSteps.map((gStep) => (
                <th key={gStep} className="p-2 text-slate-300 font-medium border-b border-slate-700">
                  {(baseInputs.terminalGrowthRate + gStep).toFixed(1)}%
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {waccSteps.map((wStep) => {
              const currentWacc = baseInputs.wacc + wStep;
              return (
                <tr key={wStep}>
                  <td className="p-2 text-slate-300 font-medium border-r border-slate-700 bg-slate-800/50">
                    {currentWacc.toFixed(1)}%
                  </td>
                  {growthSteps.map((gStep) => {
                    const currentGrowth = baseInputs.terminalGrowthRate + gStep;
                    
                    // Clone inputs
                    const scenarioInputs = { 
                      ...baseInputs, 
                      wacc: currentWacc, 
                      terminalGrowthRate: currentGrowth 
                    };
                    const result = calculateDCF(scenarioInputs);
                    const val = result.valuePerShare;
                    
                    // Color coding based on upside vs current price
                    const diff = (val - baseInputs.currentPrice) / baseInputs.currentPrice;
                    let colorClass = "text-slate-200";
                    if (baseInputs.currentPrice > 0) {
                        if (diff > 0.15) colorClass = "text-green-400 font-bold";
                        else if (diff < -0.15) colorClass = "text-red-400";
                    }

                    return (
                      <td key={gStep} className={`p-2 border-b border-slate-700/50 ${colorClass}`}>
                         {formatCurrency(val, 2, '')}
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className="text-xs text-slate-500 mt-3 text-center">Row: WACC (%) | Col: Terminal Growth (%)</p>
    </div>
  );
};

export default SensitivityTable;
