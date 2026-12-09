/**
 * AMFI API Service
 * Provides mutual fund NAV data, scheme search, and benchmark comparisons
 * using the public api.mfapi.in API.
 */

import { logger } from '../lib/logger';
import { cachedQuery, cacheKeys, cacheTTL } from '../lib/cache';

const REQUEST_ID_HEADER = 'x-request-id';

function buildFetchOptions(requestId?: string): RequestInit {
  if (!requestId) return {};
  return {
    headers: {
      [REQUEST_ID_HEADER]: requestId,
    },
  };
}

// ── AMFI API Types ──
interface MFSearchResult {
  schemeCode: number;
  schemeName: string;
}

interface NAVDataPoint {
  date: string;
  nav: string;
}

interface MFSchemeData {
  meta: {
    fund_house: string;
    scheme_type: string;
    scheme_category: string;
    scheme_code: number;
    scheme_name: string;
  };
  data: NAVDataPoint[];
}

// ── Category Benchmark Index Fund Codes ──
// These are representative low-cost index funds for each category
export const CATEGORY_BENCHMARKS: Record<string, number> = {
  large_cap: 120503, // Nifty 50 Index Fund (UTI)
  mid_cap: 147622, // Nifty Midcap 150 Index Fund
  small_cap: 145197, // Nifty Smallcap 250 Index Fund
  flexi_cap: 120503, // Use Nifty 50 as proxy
  multi_cap: 120503, // Use Nifty 50 as proxy
  elss: 120503, // Use Nifty 50 as proxy
  balanced: 119551, // Balanced Advantage category
  debt: 119551, // Debt category proxy
  index: 120503, // Nifty 50
  liquid: 119551, // Liquid category proxy
  default: 120503, // Fallback to Nifty 50
};

// ── Category Top Performing Fund Codes ──
// High-performing representative funds for each category
export const CATEGORY_TOP_PERFORMERS: Record<
  string,
  { code: number; name: string }
> = {
  large_cap: { code: 118768, name: 'HDFC Top 100 Fund Growth' },
  mid_cap: { code: 127039, name: 'Motilal Oswal Midcap Fund Growth' },
  small_cap: { code: 120828, name: 'Nippon India Small Cap Fund Growth' },
  flexi_cap: { code: 122639, name: 'Parag Parikh Flexi Cap Fund Growth' },
  multi_cap: { code: 122639, name: 'Parag Parikh Flexi Cap Fund Growth' },
  elss: { code: 120843, name: 'SBI Long Term Equity Fund Growth (ELSS)' },
  balanced: {
    code: 119047,
    name: 'ICICI Prudential Equity & Debt Fund Growth',
  },
  debt: { code: 119018, name: 'HDFC Medium Term Debt Fund Growth' },
  index: { code: 120716, name: 'UTI Nifty 50 Index Fund Growth' },
  liquid: { code: 119062, name: 'SBI Liquid Fund Growth' },
  default: { code: 122639, name: 'Parag Parikh Flexi Cap Fund Growth' },
};

// ── Fund Category Detection ──
export function detectFundCategory(fundName: string): string {
  const name = fundName.toLowerCase();

  if (
    name.includes('liquid') ||
    name.includes('overnight') ||
    name.includes('money market')
  )
    return 'liquid';
  if (
    name.includes('small cap') ||
    name.includes('smallcap') ||
    name.includes('small-cap')
  )
    return 'small_cap';
  if (
    name.includes('mid cap') ||
    name.includes('midcap') ||
    name.includes('mid-cap')
  )
    return 'mid_cap';
  if (
    name.includes('large cap') ||
    name.includes('largecap') ||
    name.includes('large-cap') ||
    name.includes('bluechip') ||
    name.includes('blue chip') ||
    name.includes('top 100') ||
    name.includes('top 200')
  )
    return 'large_cap';
  if (
    name.includes('flexi cap') ||
    name.includes('flexicap') ||
    name.includes('flexi-cap') ||
    name.includes('multicap') ||
    name.includes('multi cap') ||
    name.includes('multi-cap')
  )
    return 'flexi_cap';
  if (
    name.includes('elss') ||
    name.includes('tax') ||
    name.includes('tax saver') ||
    name.includes('tax saving') ||
    name.includes('long term equity')
  )
    return 'elss';
  if (
    name.includes('balanced') ||
    name.includes('hybrid') ||
    name.includes('aggressive') ||
    name.includes('conservative') ||
    name.includes('dynamic asset') ||
    name.includes('equity saving') ||
    name.includes('equity & debt') ||
    name.includes('equity and debt')
  )
    return 'balanced';
  if (
    name.includes('debt') ||
    name.includes('bond') ||
    name.includes('gilt') ||
    name.includes('corporate') ||
    name.includes('short duration') ||
    name.includes('medium duration') ||
    name.includes('long duration') ||
    name.includes('credit risk') ||
    name.includes('banking & psu') ||
    name.includes('fixed maturity') ||
    name.includes('ultra short') ||
    name.includes('low duration') ||
    name.includes('floater')
  )
    return 'debt';
  if (
    name.includes('index') ||
    name.includes('nifty') ||
    name.includes('sensex') ||
    name.includes('etf')
  )
    return 'index';

  // Default — classify as flexi_cap (broad equity)
  return 'flexi_cap';
}

// ── AMC Detection ──
const AMC_KEYWORDS = [
  'HDFC',
  'ICICI',
  'SBI',
  'Axis',
  'Kotak',
  'Nippon',
  'Aditya Birla',
  'UTI',
  'DSP',
  'Tata',
  'Mirae',
  'Parag Parikh',
  'PPFAS',
  'Motilal',
  'Franklin',
  'HSBC',
  'Invesco',
  'Canara',
  'L&T',
  'Sundaram',
  'Edelweiss',
  'IDFC',
  'Bandhan',
  'Baroda',
  'Quant',
  'Mahindra',
  'JM',
  'PGIM',
  'ITI',
  'Groww',
  'WhiteOak',
  'Samco',
  'Trust',
  'Navi',
  'Quantum',
  'LIC',
  'Bank of India',
  'Union',
  'IDBI',
  'BOI AXA',
  'Principal',
  'Reliance',
];

export function detectAMC(fundName: string): string {
  const name = fundName.toLowerCase();
  for (const amc of AMC_KEYWORDS) {
    if (name.includes(amc.toLowerCase())) {
      return amc;
    }
  }
  // Fallback: use first word as AMC
  return fundName.split(' ')[0] || 'Unknown';
}

// ── Is Equity Category? ──
export function isEquityCategory(category: string): boolean {
  return [
    'large_cap',
    'mid_cap',
    'small_cap',
    'flexi_cap',
    'multi_cap',
    'elss',
    'index',
  ].includes(category);
}

export function isDebtCategory(category: string): boolean {
  return ['debt', 'liquid'].includes(category);
}

// ── AMFI API Functions ──

/**
 * Search for a mutual fund scheme by name
 */
export async function searchScheme(
  schemeName: string,
  requestId?: string,
): Promise<MFSearchResult[]> {
  const cacheKey = cacheKeys.amfiSearch(schemeName.toLowerCase().trim());
  return cachedQuery(
    cacheKey,
    async () => {
      // Clean up the name for better search
      const searchQuery = schemeName
        .replace(/\s*-\s*(growth|dividend|direct|regular|plan|option)\s*/gi, ' ')
        .replace(/\s+/g, ' ')
        .trim()
        .split(' ')
        .slice(0, 4) // Take first 4 words for better matching
        .join(' ');

      const res = await fetch(
        `https://api.mfapi.in/mf/search?q=${encodeURIComponent(searchQuery)}`,
        buildFetchOptions(requestId),
      );
      if (!res.ok) return [];

      const data = (await res.json()) as MFSearchResult[];
      return data.slice(0, 10); // Take top 10 matches
    },
    { ttl: cacheTTL.veryLong }
  );
}

/**
 * Get NAV data for a scheme by its code
 */
export async function getSchemeNAV(
  schemeCode: number,
  requestId?: string,
): Promise<MFSchemeData | null> {
  const cacheKey = cacheKeys.amfiNav(schemeCode);
  return cachedQuery(
    cacheKey,
    async () => {
      try {
        const res = await fetch(
          `https://api.mfapi.in/mf/${schemeCode}`,
          buildFetchOptions(requestId),
        );
        if (!res.ok) return null;

        const data = (await res.json()) as MFSchemeData;
        if (!data.data || data.data.length === 0) return null;

        return data;
      } catch (err) {
        logger.error({ err, schemeCode, requestId }, 'AMFI NAV fetch failed');
        return null;
      }
    },
    { ttl: cacheTTL.veryLong }
  );
}

/**
 * Calculate 1-year return for a scheme
 */
export async function calculate1YReturn(
  schemeCode: number,
  requestId?: string,
): Promise<number | null> {
  const cacheKey = cacheKeys.amfiReturn1y(schemeCode);
  return cachedQuery(
    cacheKey,
    async () => {
      const data = await getSchemeNAV(schemeCode, requestId);
      if (!data || data.data.length < 2) return null;

      // NAV data is sorted newest first
      const latestNAV = parseFloat(data.data[0]!.nav);

      // Find NAV from ~1 year ago
      const oneYearAgo = new Date();
      oneYearAgo.setFullYear(oneYearAgo.getFullYear() - 1);

      let yearAgoNAV: number | null = null;
      for (const dp of data.data) {
        const [day, month, year] = dp.date.split('-');
        const dpDate = new Date(`${year}-${month}-${day}`);
        if (dpDate <= oneYearAgo) {
          yearAgoNAV = parseFloat(dp.nav);
          break;
        }
      }

      if (!yearAgoNAV || yearAgoNAV <= 0) return null;

      return ((latestNAV - yearAgoNAV) / yearAgoNAV) * 100;
    },
    { ttl: cacheTTL.veryLong }
  );
}

/**
 * Get benchmark return for a fund category
 */
export async function getCategoryBenchmarkReturn(
  category: string,
  requestId?: string,
): Promise<number | null> {
  const benchmarkCode =
    CATEGORY_BENCHMARKS[category] || CATEGORY_BENCHMARKS['default']!;
  return calculate1YReturn(benchmarkCode, requestId);
}

/**
 * Get 1-year return for a fund by name (searches, then fetches NAV)
 */
export async function getFundReturn(
  fundName: string,
  requestId?: string,
): Promise<{ returnPct: number | null; schemeCode: number | null }> {
  try {
    const results = await searchScheme(fundName, requestId);
    if (results.length === 0) return { returnPct: null, schemeCode: null };

    // Use the first (best) match
    const bestMatch = results[0]!;
    const returnPct = await calculate1YReturn(bestMatch.schemeCode, requestId);
    return { returnPct, schemeCode: bestMatch.schemeCode };
  } catch (err) {
    logger.error({ err, fundName, requestId }, 'getFundReturn failed');
    return { returnPct: null, schemeCode: null };
  }
}

/**
 * Find the best matching active AMFI scheme code for a folio scheme name
 */
export async function findBestSchemeCode(
  schemeName: string,
  requestId?: string,
): Promise<number | null> {
  const cleaned = schemeName
    .replace(/\((G|D|Growth|IDCW|Dividend)\)/gi, ' ')
    .replace(/\b(Reg|Regular|Dir|Direct|Plan|Option|Growth)\b/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  const results = await searchScheme(cleaned || schemeName, requestId);
  if (results.length === 0) return null;

  const lowerOrig = schemeName.toLowerCase();
  const wantsDirect = lowerOrig.includes('direct') || /\bdir\b/i.test(schemeName);
  const wantsGrowth =
    lowerOrig.includes('(g)') ||
    lowerOrig.includes('growth') ||
    (!lowerOrig.includes('idcw') && !lowerOrig.includes('dividend'));

  const active = results.filter(
    (r) => !r.schemeName.toLowerCase().includes('discontinued'),
  );
  const pool = active.length > 0 ? active : results;

  let best = pool[0]!;
  let bestScore = -1;

  for (const r of pool) {
    const name = r.schemeName.toLowerCase();
    let score = 0;
    if (wantsGrowth && name.includes('growth')) score += 4;
    if (!wantsGrowth && (name.includes('idcw') || name.includes('dividend'))) score += 4;
    if (wantsDirect && name.includes('direct')) score += 3;
    if (!wantsDirect && name.includes('regular')) score += 3;
    if (!name.includes('bonus')) score += 1;
    if (score > bestScore) {
      bestScore = score;
      best = r;
    }
  }

  return best.schemeCode;
}

function parseMfapiDate(ddmmyyyy: string): Date | null {
  const parts = ddmmyyyy.split('-');
  if (parts.length !== 3) return null;
  const day = Number(parts[0]);
  const month = Number(parts[1]) - 1;
  const year = Number(parts[2]);
  const d = new Date(year, month, day);
  return isNaN(d.getTime()) ? null : d;
}

export interface ReconstructedValuationPoint {
  date: string;
  portfolioValue: number;
  investedCapital: number;
}

/**
 * Reconstruct historical portfolio market valuation using actual folio units
 * and historical AMFI NAVs from startDate to today.
 */
export async function reconstructPortfolioValuationHistory(
  folios: Array<{ schemeName: string; units: number }>,
  startDate: Date,
  totalInvested: number,
  currentAum: number,
  requestId?: string,
): Promise<ReconstructedValuationPoint[]> {
  const validFolios = folios.filter((f) => f.schemeName && f.units > 0);
  if (validFolios.length === 0) return [];

  const startMs = new Date(
    startDate.getFullYear(),
    startDate.getMonth(),
    startDate.getDate(),
  ).getTime();

  const folioHistories = await Promise.all(
    validFolios.map(async (f) => {
      const code = await findBestSchemeCode(f.schemeName, requestId);
      if (!code) return null;
      const navData = await getSchemeNAV(code, requestId);
      if (!navData || !navData.data || navData.data.length === 0) return null;

      const points = navData.data
        .map((dp) => {
          const d = parseMfapiDate(dp.date);
          const nav = parseFloat(dp.nav);
          if (!d || isNaN(nav) || nav <= 0) return null;
          return { ts: d.getTime(), nav };
        })
        .filter((p): p is { ts: number; nav: number } => p !== null)
        .sort((a, b) => a.ts - b.ts);

      if (points.length === 0) return null;
      return { units: f.units, points };
    }),
  );

  const activeHistories = folioHistories.filter(
    (h): h is NonNullable<typeof h> => h !== null,
  );
  if (activeHistories.length === 0) return [];

  // Collect all unique trading dates >= startMs across matched schemes
  const dateSet = new Set<number>();
  for (const h of activeHistories) {
    for (const pt of h.points) {
      if (pt.ts >= startMs) dateSet.add(pt.ts);
    }
  }

  const sortedDates = Array.from(dateSet).sort((a, b) => a - b);
  if (sortedDates.length === 0) return [];

  // Sample up to ~48 evenly spaced dates (always keeping first and last)
  const maxPoints = 48;
  const sampledDates: number[] = [];
  if (sortedDates.length <= maxPoints) {
    sampledDates.push(...sortedDates);
  } else {
    const step = (sortedDates.length - 1) / (maxPoints - 1);
    for (let i = 0; i < maxPoints; i++) {
      sampledDates.push(sortedDates[Math.round(i * step)]!);
    }
  }

  // Helper to get latest NAV on or before target timestamp
  const getNavAt = (pts: Array<{ ts: number; nav: number }>, targetTs: number): number => {
    let lo = 0;
    let hi = pts.length - 1;
    let ans = pts[0]!.nav;
    while (lo <= hi) {
      const mid = (lo + hi) >> 1;
      if (pts[mid]!.ts <= targetTs) {
        ans = pts[mid]!.nav;
        lo = mid + 1;
      } else {
        hi = mid - 1;
      }
    }
    return ans;
  };

  const result: ReconstructedValuationPoint[] = [
    {
      date: new Date(startMs).toISOString(),
      portfolioValue: 0,
      investedCapital: 0,
    },
  ];

  for (const ts of sampledDates) {
    let totalVal = 0;
    for (const h of activeHistories) {
      totalVal += h.units * getNavAt(h.points, ts);
    }
    result.push({
      date: new Date(ts).toISOString(),
      portfolioValue: Math.round(totalVal * 100) / 100,
      investedCapital: Math.round(totalInvested * 100) / 100,
    });
  }

  // Ensure the final point reflects the exact current valuation and total invested
  const now = new Date();
  const todayIso = new Date(now.getFullYear(), now.getMonth(), now.getDate()).toISOString();
  const last = result[result.length - 1]!;
  if (last.date === todayIso) {
    last.portfolioValue = Math.round(currentAum * 100) / 100;
    last.investedCapital = Math.round(totalInvested * 100) / 100;
  } else {
    result.push({
      date: todayIso,
      portfolioValue: Math.round(currentAum * 100) / 100,
      investedCapital: Math.round(totalInvested * 100) / 100,
    });
  }

  return result;
}
