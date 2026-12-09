'use client';

import React from 'react';
import { PolarAngleAxis, PolarGrid, Radar, RadarChart, ResponsiveContainer, Tooltip } from 'recharts';

interface RadarDataPoint {
  label: string;
  value: number;
}

interface AllocationRadarSectionProps {
  assetClassData?: RadarDataPoint[];
  categoryData?: RadarDataPoint[];
}

export default function AllocationRadarSection({
  assetClassData,
  categoryData
}: AllocationRadarSectionProps) {
  // 6 points for Asset Class (Hexagon)
  const defaultAssetClasses: RadarDataPoint[] = [
    { label: 'Equity', value: 68 },
    { label: 'Debt', value: 18 },
    { label: 'Hybrid', value: 8 },
    { label: 'Liquid', value: 4 },
    { label: 'Gold', value: 2 },
    { label: 'Arbitrage', value: 3 },
  ];

  // 5 points for Category (Pentagon)
  const defaultCategories: RadarDataPoint[] = [
    { label: 'Large Cap', value: 38 },
    { label: 'Flexi Cap', value: 26 },
    { label: 'Mid Cap', value: 18 },
    { label: 'Small Cap', value: 12 },
    { label: 'ELSS / Tax', value: 6 },
  ];

  const actualAssetData = (assetClassData && assetClassData.length >= 3) ? assetClassData : defaultAssetClasses;
  const actualCategoryData = (categoryData && categoryData.length >= 3) ? categoryData : defaultCategories;

  const CustomRadarTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-slate-900 text-white px-2.5 py-1.5 rounded-xl shadow-xl border border-slate-700 text-xs font-mono">
          <div className="font-sans font-bold text-slate-200">{data.label}</div>
          <div className="text-blue-400 font-bold mt-0.5">
            {data.value}%
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <section id="asset_allocation_grid" className="w-full">
      {/* Side-by-Side: Asset Class (Hexagon) & Category (Pentagon) - As drawn in Sketch */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        
        {/* Card 1: Asset Class (Hexagon Radar) */}
        <div id="asset_class" className="bg-white/90 backdrop-blur-md rounded-3xl border border-slate-200/80 shadow-[0_4px_25px_rgba(0,0,0,0.03)] p-6 sm:p-7 flex flex-col justify-between hover:shadow-md transition-shadow">
          <div>
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <h3 className="text-base sm:text-lg font-bold font-clash text-slate-900 tracking-tight">
                Asset Class
              </h3>
              <span className="text-[10px] font-mono text-slate-400 uppercase tracking-widest font-semibold">
                Allocation
              </span>
            </div>

            {/* Radar Chart */}
            <div className="w-full h-56 sm:h-64 py-2 flex items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart data={actualAssetData} margin={{ top: 10, right: 20, bottom: 10, left: 20 }}>
                  <PolarGrid stroke="#CBD5E1" strokeDasharray="3 3" />
                  <PolarAngleAxis
                    dataKey="label"
                    stroke="#64748B"
                    tick={{ fontSize: 10, fill: '#334155', fontWeight: 600 }}
                  />
                  <Tooltip content={<CustomRadarTooltip />} />
                  <Radar
                    name="Asset Class %"
                    dataKey="value"
                    stroke="#0B132B"
                    fill="#0B132B"
                    fillOpacity={0.25}
                    strokeWidth={2}
                    dot={{ r: 3, fill: '#0B132B', strokeWidth: 1.5, stroke: '#FFFFFF' }}
                  />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Allocation Breakdown Chips */}
          <div className="pt-2 border-t border-slate-100 flex flex-wrap gap-1.5">
            {actualAssetData.slice(0, 4).map((item, idx) => (
              <span
                key={idx}
                className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-slate-50 border border-slate-200/60 text-slate-700"
              >
                {item.label}: <strong className="text-slate-900">{item.value}%</strong>
              </span>
            ))}
          </div>
        </div>

        {/* Card 2: Category (Pentagon Radar) */}
        <div id="category" className="bg-white/90 backdrop-blur-md rounded-3xl border border-slate-200/80 shadow-[0_4px_25px_rgba(0,0,0,0.03)] p-6 sm:p-7 flex flex-col justify-between hover:shadow-md transition-shadow">
          <div>
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <h3 className="text-base sm:text-lg font-bold font-clash text-slate-900 tracking-tight">
                Category
              </h3>
              <span className="text-[10px] font-mono text-slate-400 uppercase tracking-widest font-semibold">
                Market Cap
              </span>
            </div>

            {/* Radar Chart */}
            <div className="w-full h-56 sm:h-64 py-2 flex items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart data={actualCategoryData} margin={{ top: 10, right: 20, bottom: 10, left: 20 }}>
                  <PolarGrid stroke="#CBD5E1" strokeDasharray="3 3" />
                  <PolarAngleAxis
                    dataKey="label"
                    stroke="#64748B"
                    tick={{ fontSize: 10, fill: '#334155', fontWeight: 600 }}
                  />
                  <Tooltip content={<CustomRadarTooltip />} />
                  <Radar
                    name="Category %"
                    dataKey="value"
                    stroke="#3B82F6"
                    fill="#3B82F6"
                    fillOpacity={0.25}
                    strokeWidth={2}
                    dot={{ r: 3, fill: '#3B82F6', strokeWidth: 1.5, stroke: '#FFFFFF' }}
                  />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Category Breakdown Chips */}
          <div className="pt-2 border-t border-slate-100 flex flex-wrap gap-1.5">
            {actualCategoryData.slice(0, 4).map((item, idx) => (
              <span
                key={idx}
                className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-slate-50 border border-slate-200/60 text-slate-700"
              >
                {item.label}: <strong className="text-slate-900">{item.value}%</strong>
              </span>
            ))}
          </div>
        </div>

      </div>
    </section>
  );
}
