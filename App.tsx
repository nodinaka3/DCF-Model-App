import React, { useState, useMemo } from 'react';
import Sidebar from './components/Sidebar';
import { FinancialInputs } from './types';
import { calculateDCF } from './utils/dcf';
import { fetchFinancialData } from './services/geminiService';
import { KPIGrid } from './components/KPICards';
import { ProjectionsChart, ValuationBridge } from './components/Charts';
import SensitivityTable from './components/SensitivityTable';

const DEFAULT_INPUTS: FinancialInputs = {
  ticker: 'AAPL',
  currentRevenue: 383290,
  currentEbit: 114300,
  taxRate: 21,
  totalCash: 162100,
  totalDebt: 111000,
  sharesOutstanding: 15550,
  currentPrice: 175.00,
  revenueGrowthRate: 5.0,
  targetEbitMargin: 30.0,
  salesToCapitalRatio: 2.5,
  wacc: 9.0,
  terminalGrowthRate: 3.0,
  terminalWacc: 8.0,
};

const App: React.FC = () => {
  const [inputs, setInputs] = useState<FinancialInputs>(DEFAULT_INPUTS);
  const [isFetching, setIsFetching] = useState(false);

  // Recalculate model whenever inputs change
  const results = useMemo(() => calculateDCF(inputs), [inputs]);

  const handleFetchData = async (ticker: string) => {
    if (!ticker) return;
    setIsFetching(true);
    try {
      const data = await fetchFinancialData(ticker);
      setInputs(prev => ({
        ...prev,
        ...data,
        ticker: ticker
      }));
    } catch (e) {
      console.error(e);
      alert("Failed to fetch data. Please enter manually.");
    } finally {
      setIsFetching(false);
    }
  };

  return (
    <div className="flex h-screen bg-slate-950 text-slate-100 font-sans overflow-hidden">
      {/* Sidebar for Inputs */}
      <Sidebar 
        inputs={inputs} 
        setInputs={setInputs} 
        onFetchData={handleFetchData} 
        isFetching={isFetching}
      />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col h-full overflow-hidden">
        {/* Header */}
        <header className="bg-slate-900 border-b border-slate-800 p-6 flex justify-between items-center z-10">
          <div>
            <h2 className="text-2xl font-bold text-white tracking-tight">
              {inputs.ticker || 'Model'} Valuation
            </h2>
            <p className="text-sm text-slate-400">Discounted Cash Flow Analysis</p>
          </div>
          <div className="text-right hidden sm:block">
            <div className="text-sm text-slate-400">Value / Share</div>
            <div className="text-3xl font-bold font-mono text-primary-500">
              ${results.valuePerShare.toFixed(2)}
            </div>
          </div>
        </header>

        {/* Dashboard Content */}
        <main className="flex-1 overflow-y-auto p-6 scroll-smooth">
          <div className="max-w-7xl mx-auto space-y-6">
            
            {/* KPI Cards */}
            <KPIGrid 
              intrinsicValue={results.valuePerShare}
              currentPrice={inputs.currentPrice}
              upside={results.upside}
              enterpriseValue={results.enterpriseValue}
              equityValue={results.equityValue}
            />

            {/* Main Charts Row */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <ProjectionsChart data={results.projections} />
              <ValuationBridge 
                sumPvFcff={results.sumPvFcff}
                pvTerminal={results.pvTerminalValue}
                cash={inputs.totalCash}
                debt={inputs.totalDebt}
                equityValue={results.equityValue}
              />
            </div>

            {/* Sensitivity & Details Row */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pb-10">
              <SensitivityTable baseInputs={inputs} />
              
              {/* Detailed Output Table (Mini) */}
              <div className="bg-slate-800 rounded-lg border border-slate-700 p-5 shadow-sm overflow-hidden">
                <h3 className="text-sm font-semibold text-slate-300 mb-4 uppercase tracking-wider">Forecast Details (Years 1-5)</h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-right text-xs">
                    <thead>
                      <tr className="text-slate-500 border-b border-slate-700">
                        <th className="pb-2 text-left">Metric</th>
                        <th className="pb-2">Y1</th>
                        <th className="pb-2">Y2</th>
                        <th className="pb-2">Y3</th>
                        <th className="pb-2">Y4</th>
                        <th className="pb-2">Y5</th>
                      </tr>
                    </thead>
                    <tbody className="font-mono text-slate-300">
                      <tr>
                        <td className="py-2 text-left text-slate-400">Revenue</td>
                        {results.projections.slice(0,5).map(p => <td key={p.year} className="py-2">{Math.round(p.revenue).toLocaleString()}</td>)}
                      </tr>
                      <tr>
                        <td className="py-2 text-left text-slate-400">EBIT</td>
                        {results.projections.slice(0,5).map(p => <td key={p.year} className="py-2">{Math.round(p.ebit).toLocaleString()}</td>)}
                      </tr>
                      <tr>
                        <td className="py-2 text-left text-slate-400">FCFF</td>
                        {results.projections.slice(0,5).map(p => <td key={p.year} className="py-2 text-primary-400">{Math.round(p.fcff).toLocaleString()}</td>)}
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

          </div>
        </main>
      </div>
    </div>
  );
};

export default App;
