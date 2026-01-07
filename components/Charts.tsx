import React from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  ComposedChart, Line, Area, ReferenceLine
} from 'recharts';
import { YearProjection } from '../types';
import { formatCurrency } from '../utils/math';

interface ProjectionsChartProps {
  data: YearProjection[];
}

export const ProjectionsChart: React.FC<ProjectionsChartProps> = ({ data }) => {
  return (
    <div className="bg-slate-800 rounded-lg border border-slate-700 p-5 shadow-sm h-[350px]">
      <h3 className="text-sm font-semibold text-slate-300 mb-4 uppercase tracking-wider">Projected Free Cash Flow (FCFF)</h3>
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart data={data} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="colorFcff" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.8}/>
              <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
          <XAxis dataKey="year" stroke="#94a3b8" tick={{fontSize: 12}} tickLine={false} axisLine={false} />
          <YAxis 
            stroke="#94a3b8" 
            tick={{fontSize: 12}} 
            tickFormatter={(val) => `$${val/1000}B`} 
            tickLine={false} 
            axisLine={false}
          />
          <Tooltip 
            contentStyle={{ backgroundColor: '#1e293b', borderColor: '#334155', color: '#f8fafc' }}
            itemStyle={{ color: '#f8fafc' }}
            formatter={(value: number) => formatCurrency(value, 0, 'M')}
            labelFormatter={(label) => `Year ${label}`}
          />
          <Bar dataKey="fcff" fill="url(#colorFcff)" radius={[4, 4, 0, 0]} barSize={40} name="FCFF" />
          <Line type="monotone" dataKey="revenue" stroke="#10b981" strokeWidth={2} dot={false} name="Revenue" />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
};

interface WaterfallProps {
  sumPvFcff: number;
  pvTerminal: number;
  cash: number;
  debt: number;
  equityValue: number;
}

export const ValuationBridge: React.FC<WaterfallProps> = ({ sumPvFcff, pvTerminal, cash, debt, equityValue }) => {
  const data = [
    { name: 'PV of FCFF', value: sumPvFcff, fill: '#3b82f6' }, // Blue
    { name: 'PV of TV', value: pvTerminal, fill: '#6366f1' }, // Indigo
    { name: 'Enterprise Val', value: sumPvFcff + pvTerminal, isTotal: true, fill: '#94a3b8' }, // Slate
    { name: 'Add: Cash', value: cash, fill: '#10b981' }, // Green
    { name: 'Less: Debt', value: -debt, fill: '#ef4444' }, // Red
    { name: 'Equity Value', value: equityValue, isTotal: true, fill: '#f59e0b' }, // Amber
  ];

  // Transform for display: We want a stacked look or just a step chart. 
  // Simple bar chart approach for "Bridge" visualization
  // Since Recharts doesn't have a native waterfall, we will use a customized Bar chart or just show the components side-by-side for clarity.
  // A true waterfall is complex to implement in Recharts quickly without custom shapes. 
  // We will do a component breakdown chart instead.

  return (
    <div className="bg-slate-800 rounded-lg border border-slate-700 p-5 shadow-sm h-[350px]">
      <h3 className="text-sm font-semibold text-slate-300 mb-4 uppercase tracking-wider">Valuation Components</h3>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} layout="vertical" margin={{ top: 5, right: 30, left: 40, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#334155" horizontal={true} vertical={false} />
          <XAxis type="number" stroke="#94a3b8" tick={{fontSize: 10}} tickFormatter={(val) => `$${val/1000}B`} hide />
          <YAxis type="category" dataKey="name" stroke="#94a3b8" tick={{fontSize: 11}} width={100} />
          <Tooltip 
             cursor={{fill: 'transparent'}}
             contentStyle={{ backgroundColor: '#1e293b', borderColor: '#334155', color: '#f8fafc' }}
             formatter={(value: number) => formatCurrency(Math.abs(value), 0, 'M')}
          />
          <Bar dataKey="value" radius={[0, 4, 4, 0]} barSize={30}>
            {data.map((entry, index) => (
                <cell key={`cell-${index}`} fill={entry.fill} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};
