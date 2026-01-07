import React, { useState } from 'react';
import { FinancialInputs } from '../types';
import Spinner from './Spinner';

interface SidebarProps {
  inputs: FinancialInputs;
  setInputs: React.Dispatch<React.SetStateAction<FinancialInputs>>;
  onFetchData: (ticker: string) => Promise<void>;
  isFetching: boolean;
}

const InputGroup: React.FC<{ label: string; children: React.ReactNode }> = ({ label, children }) => (
  <div className="mb-4">
    <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">{label}</label>
    <div className="space-y-3">{children}</div>
  </div>
);

const NumberInput: React.FC<{ 
  label: string; 
  value: number; 
  onChange: (val: number) => void; 
  step?: number;
  suffix?: string;
}> = ({ label, value, onChange, step = 0.1, suffix }) => (
  <div className="flex flex-col">
    <label className="text-xs text-slate-300 mb-1">{label}</label>
    <div className="relative">
      <input
        type="number"
        step={step}
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value) || 0)}
        className="w-full bg-slate-800 border border-slate-700 text-white text-sm rounded px-3 py-2 focus:ring-2 focus:ring-primary-500 focus:outline-none transition-all"
      />
      {suffix && <span className="absolute right-3 top-2 text-xs text-slate-500">{suffix}</span>}
    </div>
  </div>
);

const Sidebar: React.FC<SidebarProps> = ({ inputs, setInputs, onFetchData, isFetching }) => {
  const [tickerInput, setTickerInput] = useState(inputs.ticker);

  const updateInput = (key: keyof FinancialInputs, value: number) => {
    setInputs(prev => ({ ...prev, [key]: value }));
  };

  const handleFetch = () => {
    if (tickerInput) {
      updateInput('ticker', 0); // Hack to trigger updates if needed, mostly handled by parent
      onFetchData(tickerInput);
    }
  };

  return (
    <div className="w-80 bg-slate-900 border-r border-slate-800 h-screen overflow-y-auto flex flex-col shadow-xl z-20">
      <div className="p-6 border-b border-slate-800 bg-slate-900 sticky top-0 z-10">
        <h1 className="text-xl font-bold text-white mb-4 tracking-tight">Insta<span className="text-primary-500">Val</span></h1>
        <div className="flex gap-2">
          <input
            type="text"
            value={tickerInput}
            onChange={(e) => setTickerInput(e.target.value.toUpperCase())}
            placeholder="Ticker (e.g. AAPL)"
            className="flex-1 bg-slate-800 border border-slate-700 text-white rounded px-3 py-2 text-sm focus:border-primary-500 outline-none font-mono"
          />
          <button
            onClick={handleFetch}
            disabled={isFetching}
            className="bg-primary-600 hover:bg-primary-500 text-white px-4 py-2 rounded text-sm font-medium transition-colors flex items-center justify-center min-w-[80px]"
          >
            {isFetching ? <Spinner /> : 'Auto Fill'}
          </button>
        </div>
      </div>

      <div className="p-6 space-y-6">
        <InputGroup label="Current Financials (TTM)">
          <NumberInput label="Revenue ($M)" value={inputs.currentRevenue} onChange={(v) => updateInput('currentRevenue', v)} step={100} />
          <NumberInput label="Operating Income (EBIT) ($M)" value={inputs.currentEbit} onChange={(v) => updateInput('currentEbit', v)} step={100} />
          <NumberInput label="Effective Tax Rate (%)" value={inputs.taxRate} onChange={(v) => updateInput('taxRate', v)} step={0.1} suffix="%" />
        </InputGroup>

        <InputGroup label="Market & Balance Sheet">
          <NumberInput label="Current Share Price ($)" value={inputs.currentPrice} onChange={(v) => updateInput('currentPrice', v)} step={0.01} />
          <NumberInput label="Shares Outstanding (M)" value={inputs.sharesOutstanding} onChange={(v) => updateInput('sharesOutstanding', v)} step={1} />
          <NumberInput label="Total Cash ($M)" value={inputs.totalCash} onChange={(v) => updateInput('totalCash', v)} step={100} />
          <NumberInput label="Total Debt ($M)" value={inputs.totalDebt} onChange={(v) => updateInput('totalDebt', v)} step={100} />
        </InputGroup>

        <InputGroup label="Growth Assumptions (Years 1-5)">
          <NumberInput label="Revenue Growth Rate (%)" value={inputs.revenueGrowthRate} onChange={(v) => updateInput('revenueGrowthRate', v)} step={0.1} suffix="%" />
          <NumberInput label="Target EBIT Margin (%)" value={inputs.targetEbitMargin} onChange={(v) => updateInput('targetEbitMargin', v)} step={0.1} suffix="%" />
          <NumberInput label="Sales / Capital Ratio" value={inputs.salesToCapitalRatio} onChange={(v) => updateInput('salesToCapitalRatio', v)} step={0.05} suffix="x" />
        </InputGroup>

        <InputGroup label="Discount & Terminal">
          <NumberInput label="WACC (%)" value={inputs.wacc} onChange={(v) => updateInput('wacc', v)} step={0.1} suffix="%" />
          <NumberInput label="Terminal Growth Rate (%)" value={inputs.terminalGrowthRate} onChange={(v) => updateInput('terminalGrowthRate', v)} step={0.1} suffix="%" />
          <NumberInput label="Terminal WACC (%)" value={inputs.terminalWacc} onChange={(v) => updateInput('terminalWacc', v)} step={0.1} suffix="%" />
        </InputGroup>

        <div className="text-xs text-slate-500 pt-4 border-t border-slate-800">
          <p>Model: 10-Year Multi-Stage DCF.</p>
          <p>Growth fades to terminal rate in years 6-10.</p>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;
