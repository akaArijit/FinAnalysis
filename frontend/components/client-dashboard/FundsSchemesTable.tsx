'use client';

import React, { useState, useMemo } from 'react';
import { Layers, Search, FileSpreadsheet, Plus, TrendingUp, TrendingDown } from 'lucide-react';

export interface SchemeHoldingItem {
  schemeName: string;
  category?: string;
  invested: number;
  currentValue: number;
  units?: number;
  xirr?: number;
  startDate?: string | Date | null;
}

function parseInvestmentDate(raw?: string | Date | null): Date | null {
  if (!raw) return null;
  if (raw instanceof Date) return isNaN(raw.getTime()) ? null : raw;
  const trimmed = String(raw).trim();
  if (!trimmed) return null;

  const ddmmyyyy = trimmed.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})$/);
  if (ddmmyyyy) {
    const day = Number(ddmmyyyy[1]);
    const month = Number(ddmmyyyy[2]) - 1;
    const year = Number(ddmmyyyy[3]);
    const d = new Date(year, month, day);
    return isNaN(d.getTime()) ? null : d;
  }

  const parsed = new Date(trimmed);
  return isNaN(parsed.getTime()) ? null : parsed;
}

interface FundsSchemesTableProps {
  holdings: SchemeHoldingItem[];
  onOpenUploadModal?: () => void;
  onOpenManualModal?: () => void;
  onDownloadTemplate?: () => void;
}

export default function FundsSchemesTable({
  holdings,
  onOpenUploadModal,
  onOpenManualModal,
  onDownloadTemplate
}: FundsSchemesTableProps) {
  const [searchTerm, setSearchTerm] = useState('');

  const formatINR = (val: number) => {
    return '₹' + val.toLocaleString('en-IN', {
      maximumFractionDigits: 0,
    });
  };

  const filteredHoldings = useMemo(() => {
    if (!searchTerm.trim()) return holdings;
    const q = searchTerm.toLowerCase();
    return holdings.filter(
      (h) =>
        h.schemeName.toLowerCase().includes(q) ||
        (h.category && h.category.toLowerCase().includes(q))
    );
  }, [holdings, searchTerm]);

  return (
    <section id="funds" className="w-full">
      <div className="bg-white/90 backdrop-blur-md rounded-3xl border border-slate-200/80 shadow-[0_4px_25px_rgba(0,0,0,0.03)] p-6 sm:p-7 space-y-4 hover:shadow-md transition-shadow">
        
        {/* Header - Matching Sketch: "Funds" */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-slate-900 text-white flex items-center justify-center shadow-xs">
              <Layers className="w-4 h-4 text-blue-400" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-bold font-clash text-slate-900 tracking-tight">
                Funds
              </h3>
              <p className="text-[11px] text-slate-500 font-sans">
                {holdings.length} Active Mutual Fund Allocations
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Search */}
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                placeholder="Search fund..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-8 pr-3 py-1 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-slate-400 text-slate-800 placeholder:text-slate-400 w-36 sm:w-44 font-sans"
              />
            </div>

            {onOpenUploadModal && (
              <button
                onClick={onOpenUploadModal}
                className="px-2.5 py-1 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold flex items-center gap-1 transition cursor-pointer"
              >
                <FileSpreadsheet className="w-3.5 h-3.5 text-slate-500" />
                <span className="hidden sm:inline">Upload</span>
              </button>
            )}

            {onOpenManualModal && (
              <button
                onClick={onOpenManualModal}
                className="px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold flex items-center gap-1 transition cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5 text-blue-400" />
                <span>Add</span>
              </button>
            )}
          </div>
        </div>

        {/* Table: Scheme | Invest | Current | Absolute Return | CAGR | Holding Days | XIRR */}
        <div className="overflow-x-auto rounded-2xl border border-slate-100">
          <table className="w-full min-w-[780px] text-left text-xs font-sans">
            <thead>
              <tr className="bg-slate-50/80 text-slate-500 font-mono text-[10px] uppercase tracking-wider border-b border-slate-200/80">
                <th className="py-3 px-4 font-bold">Scheme</th>
                <th className="py-3 px-4 font-bold text-right whitespace-nowrap">Invest</th>
                <th className="py-3 px-4 font-bold text-right whitespace-nowrap">Current</th>
                <th className="py-3 px-4 font-bold text-right whitespace-nowrap">Absolute Return</th>
                <th className="py-3 px-4 font-bold text-right whitespace-nowrap">CAGR</th>
                <th className="py-3 px-4 font-bold text-right whitespace-nowrap">Holding Days</th>
                <th className="py-3 px-4 font-bold text-right whitespace-nowrap">XIRR</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium">
              {filteredHoldings.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-slate-400 font-mono text-xs">
                    No holdings match your search.
                  </td>
                </tr>
              ) : (
                filteredHoldings.map((h, idx) => {
                  const returnPct = h.xirr !== undefined ? h.xirr : (h.invested > 0 ? ((h.currentValue - h.invested) / h.invested) * 100 : 0);
                  const isPos = returnPct >= 0;

                  const absoluteReturn = h.currentValue - h.invested;
                  const isAbsPos = absoluteReturn >= 0;

                  const parsedStart = parseInvestmentDate(h.startDate);
                  const holdingDays = parsedStart
                    ? Math.floor((Date.now() - parsedStart.getTime()) / (1000 * 60 * 60 * 24))
                    : null;

                  const cagr =
                    h.invested > 0 && holdingDays !== null && holdingDays > 0
                      ? (Math.pow(h.currentValue / h.invested, 365 / holdingDays) - 1) * 100
                      : null;
                  const isCagrPos = cagr !== null && cagr >= 0;

                  return (
                    <tr key={idx} className="hover:bg-slate-50/60 transition-colors">
                      <td className="py-3 px-4">
                        <div className="font-bold text-slate-900 font-clash text-xs sm:text-sm">
                          {h.schemeName}
                        </div>
                        {h.category && (
                          <span className="inline-block mt-0.5 text-[9px] font-mono text-slate-400 uppercase tracking-wider">
                            {h.category}
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-right font-mono text-slate-600 text-xs sm:text-sm whitespace-nowrap">
                        {formatINR(h.invested)}
                      </td>
                      <td className="py-3 px-4 text-right font-mono font-bold text-slate-900 text-xs sm:text-sm whitespace-nowrap">
                        {formatINR(h.currentValue)}
                      </td>
                      <td className="py-3 px-4 text-right font-mono text-xs sm:text-sm whitespace-nowrap">
                        <span className={`font-bold ${isAbsPos ? 'text-blue-600' : 'text-rose-600'}`}>
                          {isAbsPos ? '+' : '-'}{formatINR(Math.abs(absoluteReturn))}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right font-mono text-xs sm:text-sm whitespace-nowrap">
                        {cagr !== null ? (
                          <span className={`font-bold ${isCagrPos ? 'text-blue-600' : 'text-rose-600'}`}>
                            {isCagrPos ? '+' : ''}{cagr.toFixed(2)}%
                          </span>
                        ) : (
                          <span className="text-slate-400 font-medium">N/A</span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-right font-mono text-slate-500 text-xs sm:text-sm whitespace-nowrap">
                        {holdingDays !== null && holdingDays >= 0 ? `${holdingDays} Days` : 'N/A'}
                      </td>
                      <td className="py-3 px-4 text-right font-mono text-xs sm:text-sm whitespace-nowrap">
                        <span className={`inline-flex items-center gap-0.5 font-bold ${
                          isPos ? 'text-blue-600' : 'text-rose-600'
                        }`}>
                          {isPos ? '+' : ''}{returnPct.toFixed(1)}%
                        </span>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

      </div>
    </section>
  );
}
