import React from 'react';
import { formatCurrency, formatPercent } from '../utils/math';

interface KPIProps {
  label: string;
  value: string;
  subValue?: string;
  highlight?: 'neutral' | 'green' | 'red';
}

const KPICard: React.FC<KPIProps> = ({ label, value, subValue, highlight = 'neutral' }) => {
  let textColor = 'text-white';
  if (highlight === 'green') textColor = 'text-green-400';
  if (highlight === 'red') textColor = 'text-red-400';

  return (
    <div className="bg-slate-800 p-5 rounded-lg border border-slate-700 shadow-sm flex flex-col justify-between">
      <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">{label}</div>
      <div>
        <div className={`text-2xl font-bold font-mono ${textColor}`}>{value}</div>
        {subValue && <div className="text-sm text-slate-500 mt-1">{subValue}</div>}
      </div>
    </div>
  );
};

export const KPIGrid: React.FC<{ 
  intrinsicValue: number; 
  currentPrice: number; 
  upside: number;
  enterpriseValue: number;
  equityValue: number;
}> = ({ intrinsicValue, currentPrice, upside, enterpriseValue, equityValue }) => {
  
  const isUndervalued = upside > 0;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      <KPICard 
        label="Intrinsic Value / Share" 
        value={formatCurrency(intrinsicValue, 2, '')}
        highlight="neutral"
      />
      <KPICard 
        label="Current Price" 
        value={formatCurrency(currentPrice, 2, '')}
        subValue={currentPrice > 0 ? "Real-time quote (approx)" : "Enter manually"}
      />
      <KPICard 
        label="Upside / Downside" 
        value={formatPercent(upside, 1)}
        highlight={isUndervalued ? 'green' : 'red'}
        subValue={isUndervalued ? "Undervalued" : "Overvalued"}
      />
      <KPICard 
        label="Enterprise Value" 
        value={formatCurrency(enterpriseValue, 0, 'M')}
        subValue={`Equity: ${formatCurrency(equityValue, 0, 'M')}`}
      />
    </div>
  );
};
