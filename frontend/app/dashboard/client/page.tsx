'use client';

import React, { useEffect, useState, useMemo } from 'react';
import { csrfFetch, safeJson } from '@/lib/csrf';
import {
  LogOut,
  ShieldCheck,
  Calendar,
  Loader2,
  CheckCircle2,
  FileSpreadsheet,
  Plus,
  Trash2,
  ArrowRight,
  Sparkles,
  X,
  Upload,
  Download,
  RotateCw
} from 'lucide-react';

import ChatbotWidget from '@/components/ChatbotWidget';
import ClientDashboardBg from '@/components/client-dashboard/ClientDashboardBg';
import { useUser, useClerk } from '@clerk/nextjs';
import ConnectAdvisorSection from '@/components/client-dashboard/ConnectAdvisorSection';
import PortfolioOverviewSection, { ValuationHistoryPoint } from '@/components/client-dashboard/PortfolioOverviewSection';
import PortfolioScorecardSection from '@/components/client-dashboard/PortfolioScorecardSection';
import AchievementGoalSection from '@/components/client-dashboard/AchievementGoalSection';
import BenchmarkComparisonSection from '@/components/client-dashboard/BenchmarkComparisonSection';
import FundsSchemesTable, { SchemeHoldingItem } from '@/components/client-dashboard/FundsSchemesTable';
import AllocationRadarSection from '@/components/client-dashboard/AllocationRadarSection';
import RaiseQuerySection from '@/components/client-dashboard/RaiseQuerySection';
import DailyWisdomCard from '@/components/client-dashboard/DailyWisdomCard';
import FinalysisFooter from '@/components/client-dashboard/FinalysisFooter';

// ──── Quiz Configuration ────
const GOAL_OPTIONS = [
  { value: 'WEALTH_CREATION', label: 'Wealth Creation', desc: 'Long-term compounding to build a substantial corpus' },
  { value: 'RETIREMENT', label: 'Retirement Planning', desc: 'Securing financial independence for your post-work years' },
  { value: 'HOUSE_PURCHASE', label: 'House Purchase', desc: 'Saving for your dream home' },
  { value: 'CHILD_EDUCATION', label: 'Child Education', desc: "Building a corpus for your children's education" },
  { value: 'MARRIAGE', label: 'Marriage', desc: 'Funding an upcoming marriage' },
  { value: 'PASSIVE_INCOME', label: 'Passive Income', desc: 'Generate steady returns from your investments' },
  { value: 'TAX_SAVING', label: 'Tax Saving', desc: 'Optimizing investments for tax efficiency' },
  { value: 'NOT_SURE_YET', label: 'Not Sure Yet', desc: 'Exploring and learning about investment options' },
];

const LIFE_STAGE_OPTIONS = [
  { value: 'STUDENT', label: 'Student' },
  { value: 'EARLY_CAREER', label: 'Early Career Professional' },
  { value: 'MID_CAREER', label: 'Mid-Career Professional' },
  { value: 'BUSINESS_OWNER', label: 'Business Owner' },
  { value: 'HIGH_LEVEL_PROFESSIONAL', label: 'High-Level Professional (10+ Years Experience)' },
  { value: 'RETIRED', label: 'Retired' },
];

const INVESTMENT_TENURE_OPTIONS = [
  { value: 'LESS_THAN_3_YEARS', label: 'Less than 3 Years' },
  { value: '3_TO_5_YEARS', label: '3–5 Years' },
  { value: '5_TO_10_YEARS', label: '5–10 Years' },
  { value: '10_TO_20_YEARS', label: '10–20 Years' },
  { value: 'MORE_THAN_20_YEARS', label: 'More than 20 Years' },
];

const MONTHLY_INVESTMENT_OPTIONS = [
  { value: 'NOT_INVESTING', label: 'Currently Not Investing' },
  { value: 'BELOW_1000', label: 'Below ₹1,000' },
  { value: '1500_2500', label: '₹1,500 – ₹2,500' },
  { value: '3000_5000', label: '₹3,000 – ₹5,000' },
  { value: '6000_10000', label: '₹6,000 – ₹10,000' },
  { value: '15000_PLUS', label: '₹15,000+' }
];

const EMERGENCY_FUND_OPTIONS = [
  { value: 'YES_MORE_THAN_6_MONTHS', label: 'Yes, more than 6 months expenses' },
  { value: 'YES_3_TO_6_MONTHS', label: 'Yes, 3–6 months expenses' },
  { value: 'YES_LESS_THAN_3_MONTHS', label: 'Less than 3 months expenses' },
  { value: 'NO_EMERGENCY_FUND', label: 'No emergency fund' }
];

const quotesList = [
  { text: 'Do not save what is left after spending, but spend what is left after saving.', author: 'Warren Buffett' },
  { text: 'The individual investor should act consistently as an investor and not as a speculator.', author: 'Benjamin Graham' },
  { text: 'In investing, what is comfortable is rarely profitable.', author: 'Robert Arnott' },
  { text: "The four most dangerous words in investing are: 'This time it is different.'", author: 'John Templeton' },
  { text: 'The most powerful force in the universe is compound interest.', author: 'Albert Einstein' },
  { text: 'Beware of little expenses; a small leak will sink a great ship.', author: 'Benjamin Franklin' },
  { text: 'Know what you own, and know why you own it.', author: 'Peter Lynch' }
];

interface PortfolioRow {
  fundName: string;
  type: 'SIP' | 'LUMPSUM';
  startDate: string;
  sipAmount: number;
  invested: number;
  currentValue: number;
}

interface ScoreData {
  total: number;
  goalAlignment: number;
  assetAlloc: number;
  diversification: number;
  discipline: number;
  efficiency: number;
  tag: 'ALIGNED' | 'MODERATE' | 'NEEDS_REVIEW' | 'NEEDS_STRUCTURING';
  insights: any;
}

const getSchemeCategory = (name: string): string => {
  const n = name.toLowerCase();
  if (n.includes('bluechip') || n.includes('large cap') || n.includes('large-cap') || n.includes('index')) return 'Large Cap';
  if (n.includes('mid cap') || n.includes('midcap') || n.includes('mid-cap')) return 'Mid Cap';
  if (n.includes('small cap') || n.includes('smallcap') || n.includes('small-cap')) return 'Small Cap';
  if (n.includes('flexi cap') || n.includes('flexicap') || n.includes('flexi-cap') || n.includes('multicap') || n.includes('multi cap')) return 'Flexi Cap';
  if (n.includes('elss') || n.includes('tax saver') || n.includes('tax-saver')) return 'ELSS (Tax Saver)';
  if (n.includes('debt') || n.includes('bond') || n.includes('liquid') || n.includes('treasury') || n.includes('money market') || n.includes('gilt')) return 'Debt';
  if (n.includes('hybrid') || n.includes('balanced') || n.includes('arbitrage') || n.includes('asset allocator')) return 'Hybrid';
  return 'Equity - Other';
};

export default function ClientDashboard() {
  const [isLoaded, setIsLoaded] = useState(false);
  const { isLoaded: isClerkLoaded, user: clerkUser } = useUser();
  const { signOut } = useClerk();
  const [userData, setUserData] = useState<{
    id: string;
    name?: string;
    email?: string;
    role?: string;
    phone?: string;
    pan?: string;
    client?: {
      activePlan: string | null;
      advisorNotes: string | null;
      activatedAt: string;
    } | null;
  } | null>(null);
  const [token, setToken] = useState<string | null>(null);

  // Layout states
  const [activeNavSection, setActiveNavSection] = useState('overview');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  // States
  const [error, setError] = useState<string | null>(null);
  const [apiLoading, setApiLoading] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');

  // Modals
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [showManualModal, setShowManualModal] = useState(false);
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [showLogoutWarning, setShowLogoutWarning] = useState(false);
  const [showBookingSuccess, setShowBookingSuccess] = useState(false);
  const [showAnalysisCompleted, setShowAnalysisCompleted] = useState(false);

  // Quiz States
  const [showQuiz, setShowQuiz] = useState(false);
  const [shouldAnalyzeAfterQuiz, setShouldAnalyzeAfterQuiz] = useState(false);
  const [quizStep, setQuizStep] = useState(1);
  const [quizAgeRange, setQuizAgeRange] = useState<string>('25-35');
  const [quizAge, setQuizAge] = useState<number>(30);
  const [quizLifeStage, setQuizLifeStage] = useState<string>('');
  const [quizGoal, setQuizGoal] = useState<string>('WEALTH_CREATION');
  const [quizInvestmentTenure, setQuizInvestmentTenure] = useState<string>('');
  const [quizMonthlyInvestment, setQuizMonthlyInvestment] = useState<string>('');
  const [quizEmergencyFund, setQuizEmergencyFund] = useState<string>('');

  // Database contexts
  const [activeAssessmentId, setActiveAssessmentId] = useState<string | null>(null);
  const [activePortfolioId, setActivePortfolioId] = useState<string | null>(null);
  const [activePortfolio, setActivePortfolio] = useState<any | null>(null);
  const [scoreReport, setScoreReport] = useState<ScoreData | null>(null);
  const [existingClientData, setExistingClientData] = useState<any | null>(null);
  const [valuationHistory, setValuationHistory] = useState<ValuationHistoryPoint[]>([]);

  // Client specifics
  const [clientBookings, setClientBookings] = useState<string[]>([]);
  const [selectedSlot, setSelectedSlot] = useState<string>('');

  // Uploader tabs & forms
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [manualRows, setManualRows] = useState<PortfolioRow[]>([
    { fundName: '', type: 'SIP', startDate: '', sipAmount: 0, invested: 0, currentValue: 0 }
  ]);

  // Support Query States
  const [supportQueries, setSupportQueries] = useState<any[]>([]);
  const [fetchingQueries, setFetchingQueries] = useState(false);

  // Auth helper
  const setAuthSession = (tok: string, user: any, remember: boolean) => {
    localStorage.setItem('token', tok);
    localStorage.setItem('user', JSON.stringify(user));

    const expiry = remember ? `max-age=${30 * 24 * 60 * 60}` : '';
    const isSecure = typeof window !== 'undefined' && window.location.protocol === 'https:';
    const secureFlag = isSecure ? '; Secure' : '';
    document.cookie = `token=${tok}; path=/; ${expiry}; SameSite=Lax${secureFlag}`;
    document.cookie = `user=${encodeURIComponent(JSON.stringify(user))}; path=/; ${expiry}; SameSite=Lax${secureFlag}`;
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event('auth-change'));
    }
  };

  const handleEnterDemoMode = () => {
    const demoUser = {
      id: 'demo-client-1',
      name: 'Arijit De',
      email: 'arijit@finalysis.com',
      role: 'CLIENT',
      pan: 'ABCDE1234F',
      client: {
        activePlan: 'Wealth Portfolio Plus',
        advisorNotes: 'Targeting 15% CAGR across active diversified mutual funds',
        activatedAt: '2026-01-15'
      }
    };
    const demoToken = 'sample-client-token';
    setAuthSession(demoToken, demoUser, true);
    setToken(demoToken);
    setUserData(demoUser);
    setIsLoaded(true);
  };

  // Clock and Slot Initializer
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const urlParams = new URLSearchParams(window.location.search);
      if (urlParams.get('demo') === 'true') {
        handleEnterDemoMode();
      }
    }

    const tomorrow = new Date(Date.now() + 24 * 60 * 60 * 1000);
    const year = tomorrow.getFullYear();
    const month = String(tomorrow.getMonth() + 1).padStart(2, '0');
    const day = String(tomorrow.getDate()).padStart(2, '0');
    const hours = String(tomorrow.getHours()).padStart(2, '0');
    const minutes = String(tomorrow.getMinutes()).padStart(2, '0');
    setSelectedSlot(`${year}-${month}-${day}T${hours}:${minutes}`);
  }, []);

  // Auth Guard & Setup
  useEffect(() => {
    // Wait until Clerk is initialized
    if (!isClerkLoaded) return;

    const savedToken = localStorage.getItem('token');
    const savedUser = localStorage.getItem('user');

    // 1. If user is signed in via Clerk
    if (clerkUser) {
      const primaryEmail = clerkUser.primaryEmailAddress?.emailAddress;
      let needsSync = !savedToken || !savedUser;
      if (savedUser && primaryEmail) {
        try {
          const parsed = JSON.parse(savedUser);
          if (parsed.email?.toLowerCase() !== primaryEmail.toLowerCase()) {
            needsSync = true;
          }
        } catch {
          needsSync = true;
        }
      }

      if (needsSync && primaryEmail) {
        csrfFetch('/api/auth/clerk-sync', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            email: primaryEmail,
            name: clerkUser.fullName || undefined,
            clerkId: clerkUser.id,
          }),
        })
          .then((res) => safeJson(res))
          .then((data) => {
            if (data?.success && data?.data) {
              setAuthSession(data.data.token, data.data.user, true);
              setToken(data.data.token);
              setUserData(data.data.user);
            } else {
              setError(data?.error || 'Failed to authenticate client session');
            }
          })
          .catch((err) => {
            console.error('Clerk dashboard sync error:', err);
            setError('Failed to synchronize client session.');
          })
          .finally(() => setIsLoaded(true));
        return;
      }
    }

    // 2. If savedToken and savedUser are present in localStorage
    if (savedToken && savedUser) {
      try {
        const parsedUser = JSON.parse(savedUser);
        setToken(savedToken);
        setUserData(parsedUser);
        setIsLoaded(true);

        const savedBookings = localStorage.getItem('clientBookings');
        if (savedBookings) {
          setClientBookings(JSON.parse(savedBookings));
        }
        return;
      } catch {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
      }
    }

    // 3. If unauthenticated, redirect directly to onboarding login without showing secondary card
    if (!clerkUser && !savedToken) {
      window.location.replace('/onboarding?flow=existing');
      return;
    }

    setIsLoaded(true);
  }, [isClerkLoaded, clerkUser]);

  // Data Fetching
  useEffect(() => {
    if (token) {
      fetchClientData();
      fetchMyQueries();
    }
  }, [token]);

  const fetchMyQueries = async () => {
    if (!token) return;
    try {
      setFetchingQueries(true);
      const headers = { Authorization: `Bearer ${token}` };
      const res = await fetch(`/api/support/my-queries`, { headers });
      if (!res.ok) throw new Error('Failed to retrieve past queries');
      const resData = await safeJson(res);
      setSupportQueries(resData?.data || []);
    } catch (err) {
      if (token === 'sample-client-token' || token === 'demo-token') {
        setSupportQueries([
          {
            id: 'demo-q-1',
            subject: '[Portfolio Rebalancing] Tax Harvesting for FY26',
            message: 'Looking to harvest long-term capital gains under ₹1.25L before March 31st.',
            status: 'RESOLVED',
            createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString()
          },
          {
            id: 'demo-q-2',
            subject: '[SIP Adjustment] Increasing Mid-Cap allocation by ₹10,000',
            message: 'Please review if HDFC Mid-Cap Opportunities is the best candidate for additional monthly allocation.',
            status: 'IN_PROGRESS',
            createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString()
          }
        ]);
      }
    } finally {
      setFetchingQueries(false);
    }
  };

  const handleQuerySubmit = async (subj: string, msg: string): Promise<boolean> => {
    if (!token) return false;
    try {
      const headers = {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json'
      };

      const res = await csrfFetch(`/api/support/query`, {
        method: 'POST',
        headers,
        body: JSON.stringify({ subject: subj, message: msg })
      });

      const resData = await safeJson(res);
      if (!res.ok) {
        throw new Error(resData?.error || 'Failed to submit query');
      }
      await fetchMyQueries();
      return true;
    } catch (err) {
      if (token === 'sample-client-token' || token === 'demo-token') {
        setSupportQueries((prev) => [
          {
            id: 'demo-q-' + Date.now(),
            subject: subj,
            message: msg,
            status: 'OPEN',
            createdAt: new Date().toISOString()
          },
          ...prev
        ]);
        return true;
      }
      throw err;
    }
  };

  const fetchClientData = async () => {
    try {
      setApiLoading(true);
      setStatusMsg('Synchronizing portfolio telemetry...');
      const headers = { Authorization: `Bearer ${token}` };

      // 1. Me check (skip only for mock/sample preview tokens)
      if (token !== 'sample-client-token' && token !== 'demo-token') {
        const meRes = await fetch(`/api/auth/me`, { headers });
        if (meRes.status === 401) {
          localStorage.removeItem('token');
          localStorage.removeItem('user');
          window.location.href = '/onboarding';
          return;
        }
        const meData = await safeJson(meRes);
        if (meRes.ok && (meData?.data?.role === 'CLIENT' || meData?.data?.role === 'ADMIN')) {
          setUserData(meData.data);
          localStorage.setItem('user', JSON.stringify(meData.data));
        }
      }

      // 2. Fetch assessments
      const assessRes = await fetch(`/api/assess`, { headers });
      const assessData = await safeJson(assessRes);
      const userAssessments = assessRes.ok && assessData?.success ? assessData.data : [];

      if (userAssessments.length > 0) {
        const latestAssessment = userAssessments[0];
        setActiveAssessmentId(latestAssessment.id);
        setQuizAge(latestAssessment.age || 30);
        setQuizGoal(latestAssessment.goal || 'WEALTH_CREATION');
        if (latestAssessment.ageRange) setQuizAgeRange(latestAssessment.ageRange);
        if (latestAssessment.lifeStage) setQuizLifeStage(latestAssessment.lifeStage);
        if (latestAssessment.investmentTenure) setQuizInvestmentTenure(latestAssessment.investmentTenure);
        if (latestAssessment.monthlyInvestment) setQuizMonthlyInvestment(latestAssessment.monthlyInvestment);
        if (latestAssessment.emergencyFund) setQuizEmergencyFund(latestAssessment.emergencyFund);
      }

      // 3. Fetch portfolios
      const portRes = await fetch(`/api/portfolio`, { headers });
      const portData = await safeJson(portRes);
      const userPortfolios = portRes.ok && portData?.success ? portData.data : [];

      if (userPortfolios.length > 0) {
        const latestPortfolio = userPortfolios[0];
        setActivePortfolioId(latestPortfolio.id);
        setActivePortfolio(latestPortfolio);
        if (latestPortfolio.score) {
          setScoreReport(latestPortfolio.score);
        } else {
          await calculatePortfolioScore(latestPortfolio.id);
        }
      }

      // 4. Fetch ExistingClient certified valuation & AMFI historical valuation series
      try {
        const ecRes = await fetch(`/api/portfolio/client-data`, { headers });
        const ecData = await safeJson(ecRes);
        if (ecRes.ok && ecData?.success && ecData?.data) {
          setExistingClientData(ecData.data);
        }
      } catch (ecErr) {
        console.error('Failed to load certified valuation:', ecErr);
      }

      try {
        const histRes = await fetch(`/api/portfolio/valuation-history`, { headers });
        const histData = await safeJson(histRes);
        if (histRes.ok && histData?.success && Array.isArray(histData.data)) {
          setValuationHistory(histData.data);
        }
      } catch (histErr) {
        console.error('Failed to load valuation history:', histErr);
      }

      if ((!assessRes.ok || !portRes.ok) && token !== 'sample-client-token' && token !== 'demo-token') {
        setError('Failed to synchronize live portfolio telemetry.');
      }
    } catch (err) {
      if (token !== 'sample-client-token' && token !== 'demo-token') {
        console.error(err);
        setError('Failed to synchronize live portfolio telemetry.');
      }
    } finally {
      setApiLoading(false);
    }
  };

  const calculatePortfolioScore = async (portfolioId: string) => {
    try {
      const res = await csrfFetch(`/api/score/${portfolioId}`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await safeJson(res);
      if (res.ok && data?.success) {
        setScoreReport(data.data);
      }
    } catch {
      // quiet failover
    }
  };

  // 1-Click Booking
  const handleClientBookCall = async () => {
    setError(null);
    setApiLoading(true);
    setStatusMsg('Scheduling portfolio advisory session...');

    try {
      const res = await csrfFetch(`/api/leads`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          name: userData?.name || 'Client',
          phone: userData?.phone || '0000000000',
          slot: selectedSlot ? new Date(selectedSlot).toISOString() : new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString()
        })
      });
      const data = await safeJson(res);

      if (res.ok && data?.success) {
        const selectedSlotDate = selectedSlot ? new Date(selectedSlot) : new Date(Date.now() + 24 * 60 * 60 * 1000);
        const formattedSlot = selectedSlotDate.toLocaleString(undefined, {
          weekday: 'short',
          month: 'short',
          day: 'numeric',
          hour: '2-digit',
          minute: '2-digit'
        });
        const newBooking = `1-on-1 Strategy Session - Confirmed for ${formattedSlot} (Complimentary)`;
        const updatedBookings = [newBooking, ...clientBookings];
        setClientBookings(updatedBookings);
        localStorage.setItem('clientBookings', JSON.stringify(updatedBookings));

        setShowBookingModal(false);
        setShowBookingSuccess(true);
      } else {
        setError(data?.error || 'Failed to book session.');
      }
    } catch {
      setError('Network error booking session.');
    } finally {
      setApiLoading(false);
    }
  };

  const handleAnalyzeCertifiedPortfolio = async (assessmentIdParam?: any) => {
    const targetAssessmentId = typeof assessmentIdParam === 'string' ? assessmentIdParam : activeAssessmentId;

    if (!targetAssessmentId) {
      setError(null);
      setShouldAnalyzeAfterQuiz(true);
      setQuizStep(1);
      setShowQuiz(true);
      return;
    }

    if (!existingClientData || !existingClientData.folios || existingClientData.folios.length === 0) {
      setError('No certified holdings found to analyze. Please upload your statement.');
      return;
    }

    setError(null);
    setApiLoading(true);
    setStatusMsg('Analyzing certified portfolio holdings...');

    try {
      const rows = existingClientData.folios
        .filter((f: any) => f.purchaseValue > 0 && f.aum > 0)
        .map((f: any) => ({
          fundName: f.schemeName || 'Unknown Fund',
          type: 'LUMPSUM',
          startDate: new Date().toISOString(),
          sipAmount: 0,
          invested: f.purchaseValue,
          currentValue: f.aum
        }));

      const res = await csrfFetch(`/api/portfolio/manual`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          assessmentId: targetAssessmentId,
          rows
        })
      });
      const data = await safeJson(res);

      if (res.ok && data?.success) {
        const pId = data.data.portfolioId;
        setActivePortfolioId(pId);
        await calculatePortfolioScore(pId);
        await fetchClientData();
        setShowAnalysisCompleted(true);
      } else {
        setError(data?.error || 'Failed to analyze certified portfolio');
      }
    } catch {
      setError('Network error while analyzing portfolio.');
    } finally {
      setApiLoading(false);
    }
  };

  // Upload file submit
  const handleFileUploadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!uploadedFile) {
      setUploadError('Please select a file to upload.');
      return;
    }

    setError(null);
    setUploadError(null);
    setApiLoading(true);
    setStatusMsg('Uploading & analyzing your portfolio statement...');

    try {
      let activeToken = token;
      const sendUpload = async (authTok: string | null) => {
        const formData = new FormData();
        formData.append('file', uploadedFile);
        if (activeAssessmentId) {
          formData.append('assessmentId', activeAssessmentId);
        }
        return csrfFetch(`/api/portfolio/upload`, {
          method: 'POST',
          headers: authTok ? { Authorization: `Bearer ${authTok}` } : undefined,
          body: formData
        });
      };

      let res = await sendUpload(activeToken);

      // If token expired, re-sync with Clerk and retry once
      if (res.status === 401 && clerkUser?.primaryEmailAddress?.emailAddress) {
        const syncRes = await csrfFetch('/api/auth/clerk-sync', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            email: clerkUser.primaryEmailAddress.emailAddress,
            name: clerkUser.fullName || undefined,
            clerkId: clerkUser.id,
          }),
        });
        const syncData = await safeJson(syncRes);
        if (syncRes.ok && syncData?.success && syncData?.data?.token) {
          activeToken = syncData.data.token;
          setAuthSession(syncData.data.token, syncData.data.user, true);
          setToken(syncData.data.token);
          setUserData(syncData.data.user);
          res = await sendUpload(activeToken);
        }
      }

      const data = await safeJson(res);

      if (res.ok && data?.success && data?.data?.portfolioId) {
        const pId = data.data.portfolioId;
        if (data.data.assessmentId && !activeAssessmentId) {
          setActiveAssessmentId(data.data.assessmentId);
        }
        setActivePortfolioId(pId);
        await calculatePortfolioScore(pId);
        await fetchClientData();
        setUploadedFile(null);
        setShowUploadModal(false);
        setShowAnalysisCompleted(true);
      } else {
        const msg =
          data?.error ||
          data?.detail ||
          data?.message ||
          `Failed to process file upload (HTTP ${res.status}).`;
        setUploadError(msg);
        setError(msg);
      }
    } catch {
      const msg = 'Network error while uploading file.';
      setUploadError(msg);
      setError(msg);
    } finally {
      setApiLoading(false);
    }
  };

  // Manual Portfolio submit
  const handleManualSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeAssessmentId) {
      setError('Assessment profile missing.');
      return;
    }

    for (let i = 0; i < manualRows.length; i++) {
      const row = manualRows[i]!;
      if (!row.fundName.trim()) {
        setError(`Row ${i + 1}: Fund name is required`);
        return;
      }
      if (!row.startDate) {
        setError(`Row ${i + 1}: Start date is required`);
        return;
      }
      if (row.invested <= 0 || row.currentValue <= 0) {
        setError(`Row ${i + 1}: Invested and Current Value must be positive numbers`);
        return;
      }
    }

    setError(null);
    setApiLoading(true);
    setStatusMsg('Saving manual investment details...');

    try {
      const formattedRows = manualRows.map((r) => ({
        ...r,
        startDate: new Date(r.startDate).toISOString()
      }));

      const res = await csrfFetch(`/api/portfolio/manual`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          assessmentId: activeAssessmentId,
          rows: formattedRows
        })
      });
      const data = await safeJson(res);

      if (res.ok && data?.success) {
        const pId = data.data.portfolioId;
        setActivePortfolioId(pId);
        await calculatePortfolioScore(pId);
        await fetchClientData();
        setManualRows([{ fundName: '', type: 'SIP', startDate: '', sipAmount: 0, invested: 0, currentValue: 0 }]);
        setShowManualModal(false);
        setShowAnalysisCompleted(true);
      } else {
        setError(data?.error || 'Failed to submit manual portfolio');
      }
    } catch {
      setError('Network error while submitting details.');
    } finally {
      setApiLoading(false);
    }
  };

  const handleAddManualRow = () => {
    if (manualRows.length >= 15) {
      setError('Maximum of 15 rows allowed.');
      return;
    }
    setManualRows([...manualRows, { fundName: '', type: 'SIP', startDate: '', sipAmount: 0, invested: 0, currentValue: 0 }]);
  };

  const handleRemoveManualRow = (index: number) => {
    if (manualRows.length === 1) return;
    setManualRows(manualRows.filter((_, i) => i !== index));
  };

  const downloadCsvTemplate = () => {
    const csvContent =
      'data:text/csv;charset=utf-8,' +
      'Fund Name,Investment Type,Start Date,Monthly SIP Amount,Total Invested,Current Value\n' +
      'HDFC Top 100 Fund,SIP,15/01/2022,5000,240000,295000\n' +
      'Parag Parikh Flexi Cap Fund,SIP,10/06/2021,10000,500000,680000\n' +
      'SBI Bluechip Fund,Lumpsum,20/03/2020,0,100000,165000\n';
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', 'portfolio_template.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Quiz submission
  const handleQuizSubmit = async () => {
    if (!quizAgeRange || !quizGoal || !quizLifeStage || !quizInvestmentTenure || !quizMonthlyInvestment || !quizEmergencyFund) {
      setError('Please complete all assessment fields.');
      return;
    }

    setError(null);
    setApiLoading(true);
    setStatusMsg('Updating your lifecycle targets...');

    try {
      const res = await csrfFetch(`/api/assess`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          age: Number(quizAge),
          goal: quizGoal,
          ageRange: quizAgeRange,
          lifeStage: quizLifeStage,
          investmentTenure: quizInvestmentTenure,
          monthlyInvestment: quizMonthlyInvestment,
          emergencyFund: quizEmergencyFund
        })
      });
      const resData = await safeJson(res);

      if (res.ok && resData?.success) {
        const newAssessmentId = resData.data.assessmentId;
        setActiveAssessmentId(newAssessmentId);
        setShowQuiz(false);

        if (shouldAnalyzeAfterQuiz) {
          setShouldAnalyzeAfterQuiz(false);
          await handleAnalyzeCertifiedPortfolio(newAssessmentId);
        } else {
          if (activePortfolioId) {
            await calculatePortfolioScore(activePortfolioId);
          }
          await fetchClientData();
        }
      } else {
        setError(resData?.error || 'Failed to submit assessment target');
      }
    } catch {
      setError('Could not submit assessment. Verify network connection.');
    } finally {
      setApiLoading(false);
    }
  };

  const handleSignOut = async () => {
    setApiLoading(true);
    setStatusMsg('Signing out...');
    try {
      await csrfFetch('/api/auth/logout', { method: 'POST' }).catch(() => {});
    } catch {}

    localStorage.removeItem('token');
    localStorage.removeItem('user');
    document.cookie = 'token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT';
    document.cookie = 'user=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT';
    setToken(null);
    setUserData(null);
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event('auth-change'));
    }
    if (signOut) {
      try {
        await signOut({ redirectUrl: '/onboarding?flow=existing' });
        return;
      } catch (e) {
        console.error('Clerk signOut error:', e);
      }
    }
    window.location.replace('/onboarding?flow=existing');
  };

  // Computations for portfolio totals
  const hasExistingClientData = !!(existingClientData && (existingClientData.aum || existingClientData.currentValue || 0) > 0);
  const hasActivePortfolioData = !!(activePortfolio && activePortfolio.rows && activePortfolio.rows.length > 0);

  // Check if investor has actual verified portfolio or uploaded holdings
  const hasRealPortfolioData = useMemo(() => {
    if (existingClientData?.folios && existingClientData.folios.length > 0) return true;
    if ((existingClientData?.aum || 0) > 0) return true;
    if ((existingClientData?.currentValue || 0) > 0) return true;
    if (activePortfolio?.rows && activePortfolio.rows.length > 0) return true;
    return false;
  }, [existingClientData, activePortfolio]);

  const currentVal = useMemo(() => {
    if (hasExistingClientData) {
      return existingClientData.aum || existingClientData.currentValue || 0;
    }
    if (existingClientData?.folios && existingClientData.folios.length > 0) {
      const folioTotal = existingClientData.folios.reduce((sum: number, f: any) => sum + (f.aum || 0), 0);
      if (folioTotal > 0) return folioTotal;
    }
    if (hasActivePortfolioData) {
      return activePortfolio.rows.reduce((sum: number, r: any) => sum + (r.currentValue || 0), 0);
    }
    return 0;
  }, [hasExistingClientData, existingClientData, hasActivePortfolioData, activePortfolio]);

  const investedVal = useMemo(() => {
    if (existingClientData && (existingClientData.purchaseValue || 0) > 0) {
      return existingClientData.purchaseValue;
    }
    if (existingClientData?.folios && existingClientData.folios.length > 0) {
      const folioTotal = existingClientData.folios.reduce((sum: number, f: any) => sum + (f.purchaseValue || 0), 0);
      if (folioTotal > 0) return folioTotal;
    }
    if (hasActivePortfolioData) {
      return activePortfolio.rows.reduce((sum: number, r: any) => sum + (r.invested || 0), 0);
    }
    return 0;
  }, [existingClientData, hasActivePortfolioData, activePortfolio]);

  // Unified holdings list for table
  const unifiedHoldings: SchemeHoldingItem[] = useMemo(() => {
    if (existingClientData?.folios && existingClientData.folios.length > 0) {
      return existingClientData.folios.map((f: any) => ({
        schemeName: f.schemeName || 'Mutual Fund Scheme',
        category: getSchemeCategory(f.schemeName || ''),
        invested: f.purchaseValue || 0,
        currentValue: f.aum || 0,
        units: f.units || 0,
        xirr: f.xirr || (f.purchaseValue > 0 ? ((f.aum - f.purchaseValue) / f.purchaseValue) * 100 : 0),
        startDate: f.startDate || f.purchaseDate || f.investmentDate || existingClientData.firstInvestmentDate || f.createdAt || null
      }));
    }
    if (hasActivePortfolioData) {
      return activePortfolio.rows.map((r: any) => ({
        schemeName: r.fundName || 'Investment Scheme',
        category: getSchemeCategory(r.fundName || ''),
        invested: r.invested || 0,
        currentValue: r.currentValue || 0,
        units: 0,
        xirr: r.invested > 0 ? ((r.currentValue - r.invested) / r.invested) * 100 : 0,
        startDate: r.startDate || null
      }));
    }
    return [];
  }, [existingClientData, hasActivePortfolioData, activePortfolio]);

  // Asset class & category breakdowns
  const { assetData, catData } = useMemo(() => {
    const catMap: Record<string, number> = {};
    let totalAum = 0;

    unifiedHoldings.forEach((h) => {
      const c = h.category || getSchemeCategory(h.schemeName);
      catMap[c] = (catMap[c] || 0) + (h.currentValue || 0);
      totalAum += h.currentValue || 0;
    });

    const calculatedCats = Object.entries(catMap).map(([name, val]) => ({
      label: name,
      value: totalAum > 0 ? Math.round((val / totalAum) * 100) : 0
    }));

    const assetClassPoints = [
      { label: 'Equity', value: 72 },
      { label: 'Debt / Fixed Inc.', value: 16 },
      { label: 'Hybrid Solutions', value: 7 },
      { label: 'Cash & Liquid', value: 5 },
    ];

    return {
      assetData: assetClassPoints,
      catData: calculatedCats.length >= 3 ? calculatedCats : undefined
    };
  }, [unifiedHoldings]);

  // Handle smooth scroll or tab selection from sidebar
  const handleSelectNavSection = (sectionId: string) => {
    setActiveNavSection(sectionId);
    const targetElement = document.getElementById(sectionId);
    if (targetElement) {
      targetElement.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  // Loading & Authentication Guard View
  if (!isLoaded || !token || !userData) {
    return (
      <div className="w-full min-h-screen bg-[#F8FAFC] flex flex-col items-center justify-center p-8">
        <div className="w-12 h-12 rounded-2xl bg-[#0B132B] text-white flex items-center justify-center font-clash font-extrabold text-xl shadow-lg mb-4 animate-pulse">
          F
        </div>
        <h3 className="text-base font-bold text-slate-800 font-clash">FINALYSIS</h3>
        {error ? (
          <div className="mt-4 max-w-sm text-center space-y-3">
            <p className="text-xs text-rose-600 font-sans bg-rose-50 border border-rose-200 px-4 py-2.5 rounded-xl">
              {error}
            </p>
            <button
              onClick={() => window.location.replace('/onboarding?flow=existing')}
              className="px-4 py-2 bg-[#0B132B] text-white text-xs font-bold rounded-xl cursor-pointer hover:bg-[#152249] transition"
            >
              Return to Login
            </button>
          </div>
        ) : (
          <p className="text-xs text-slate-500 font-mono mt-1 flex items-center gap-2">
            <Loader2 className="w-3.5 h-3.5 animate-spin text-blue-600" />
            Loading Client Workspace...
          </p>
        )}
      </div>
    );
  }

  // Authenticated Redesigned Dashboard View - Direct alignment with reference sketch & website DNA (No navbar, no sidebar)
  return (
    <div className="relative min-h-screen bg-white text-slate-900 font-sans selection:bg-slate-900 selection:text-white pb-16">
      
      {/* 1. Live Blue & White Ambient Background - Client Dashboard Only */}
      <div className="fixed inset-0 z-0 pointer-events-none select-none">
        <ClientDashboardBg />
      </div>

      {/* 2. Global Status Notifications */}
      {apiLoading && statusMsg && (
        <div className="fixed bottom-6 right-6 z-50 p-3.5 px-4 bg-slate-900 text-white rounded-2xl shadow-xl flex items-center gap-3 text-xs border border-slate-700 animate-in fade-in slide-in-from-bottom-2">
          <Loader2 className="w-4 h-4 text-blue-400 animate-spin" />
          <span className="font-medium font-sans">{statusMsg}</span>
        </div>
      )}

      {/* 3. Main Dashboard Workspace Content - Centered Canvas Matching Sketch Layout */}
      <main className="relative z-10 max-w-4xl lg:max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-10 space-y-6 sm:space-y-7">
        
        {/* Top Navigation Header - Aligned with FinAnalysis Homepage DNA */}
        <header className="w-full max-w-[1440px] mx-auto rounded-2xl border border-[#E6ECF4] bg-[#F8FBFF]/90 backdrop-blur-md shadow-[0_2px_16px_rgba(23,32,51,0.04)] px-4 sm:px-6 py-3 sm:py-0 sm:min-h-[80px] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          {/* Left: Brand Logo, Name & Workspace Badge */}
          <div className="flex items-center justify-between sm:justify-start gap-3">
            <div className="flex items-center gap-3">
              <img
                src="/image.png"
                alt="FinAnalysis Logo"
                className="w-10 h-10 rounded-xl object-cover shrink-0 border border-[#E6ECF4] bg-white shadow-xs"
              />
              <div className="flex flex-col">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-clash font-semibold text-[#172033] text-sm sm:text-base tracking-[0.3px]">
                    FINALYSIS
                  </span>
                  <span className="text-[10px] font-mono font-semibold uppercase tracking-wider text-[#2563EB] bg-blue-50 border border-blue-100 px-2.5 py-0.5 rounded-full">
                    CLIENT WORKSPACE
                  </span>
                </div>
                {/* Mobile Client Identity */}
                <div className="sm:hidden mt-0.5 flex items-center gap-2 text-[11px] text-[#7B8798]">
                  <span>
                    Welcome, <strong className="font-semibold text-[#172033]">{userData?.name || 'Investor'}</strong>
                  </span>
                  {(userData?.pan || existingClientData?.pan) && (() => {
                    const rawPan = String(userData?.pan || existingClientData?.pan).trim();
                    const maskedPan = rawPan.length > 4 ? `${'•'.repeat(rawPan.length - 4)}${rawPan.slice(-4)}` : rawPan;
                    return <span className="font-mono">• PAN: {maskedPan}</span>;
                  })()}
                </div>
              </div>
            </div>
          </div>

          {/* Center: Authenticated Client Identity (Desktop/Tablet) */}
          <div className="hidden sm:flex flex-col items-start md:items-center justify-center min-w-0">
            <span className="text-xs font-medium text-[#172033] truncate max-w-[240px]">
              Welcome, <strong className="font-semibold">{userData?.name || 'Investor'}</strong>
            </span>
            {(userData?.pan || existingClientData?.pan) && (() => {
              const rawPan = String(userData?.pan || existingClientData?.pan).trim();
              const maskedPan = rawPan.length > 4 ? `${'•'.repeat(rawPan.length - 4)}${rawPan.slice(-4)}` : rawPan;
              return (
                <span className="text-[11px] font-mono text-[#7B8798] tracking-wide">
                  PAN: {maskedPan}
                </span>
              );
            })()}
          </div>

          {/* Right: Primary & Secondary Actions */}
          <div className="flex items-center justify-end gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setShowBookingModal(true)}
              className="h-9 px-3.5 rounded-xl bg-[#2563EB] hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500/30 text-white font-semibold text-xs flex items-center gap-1.5 transition cursor-pointer shadow-xs whitespace-nowrap"
            >
              <Calendar className="w-3.5 h-3.5" />
              <span>Book Review</span>
            </button>

            <button
              type="button"
              onClick={fetchClientData}
              disabled={apiLoading}
              title="Refresh portfolio data"
              aria-label="Refresh portfolio data"
              className="w-9 h-9 rounded-full border border-[#E6ECF4] bg-white hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-blue-500/20 text-[#172033] flex items-center justify-center transition cursor-pointer disabled:opacity-50 shrink-0"
            >
              <RotateCw className={`w-3.5 h-3.5 ${apiLoading ? 'animate-spin text-[#2563EB]' : 'text-[#7B8798]'}`} />
            </button>

            <button
              type="button"
              onClick={() => setShowLogoutWarning(true)}
              aria-label="Sign Out"
              className="h-9 px-3 sm:px-3.5 rounded-xl border border-[#E6ECF4] bg-white hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-blue-500/20 text-[#172033] font-medium text-xs flex items-center gap-1.5 transition cursor-pointer whitespace-nowrap"
            >
              <LogOut className="w-3.5 h-3.5 text-[#7B8798]" />
              <span className="hidden sm:inline">Sign Out</span>
            </button>
          </div>
        </header>

        {/* Global Error Banner */}
        {error && (
          <div className="p-3.5 bg-rose-50 border border-rose-200 text-rose-700 rounded-2xl text-xs flex items-start justify-between">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-rose-600 shrink-0" />
              <span>{error}</span>
            </div>
            <button onClick={() => setError(null)} className="font-bold hover:text-slate-900 cursor-pointer">×</button>
          </div>
        )}

        {hasRealPortfolioData ? (
          <>
            {/* Section 1: Portfolio Overview (Left: 3-row metric card, Right: Arc gauge) */}
            <PortfolioOverviewSection
              currentVal={currentVal}
              investedVal={investedVal}
              foliosCount={unifiedHoldings.length}
              panNumber={userData?.pan || existingClientData?.pan}
              lastUpdated={existingClientData?.createdAt}
              onOpenUploadModal={() => setShowUploadModal(true)}
              onOpenManualModal={() => setShowManualModal(true)}
              onOpenReassessModal={() => { setQuizStep(1); setShowQuiz(true); }}
              scoreReport={scoreReport}
              valuationHistory={valuationHistory}
              transactions={unifiedHoldings.map((h) => ({ date: h.startDate, invested: h.invested }))}
              holdings={unifiedHoldings.map((h) => ({
                schemeName: h.schemeName,
                invested: h.invested,
                currentValue: h.currentValue,
              }))}
            />

            {/* Section 1.5: 5-Dimension Portfolio Analysis Scorecard & Insights */}
            <PortfolioScorecardSection
              scoreReport={scoreReport}
              onReassess={() => { setQuizStep(1); setShowQuiz(true); }}
            />

            {/* Section 2: Achievement Goal (Hatched bar with 10K, 1L, 10L, 1Cr, 10Cr scale) */}
            <AchievementGoalSection
              currentVal={currentVal}
              goalTitle={quizGoal.replace(/_/g, ' ')}
              targetAmount={5000000}
              onEditGoal={() => { setQuizStep(1); setShowQuiz(true); }}
            />

            {/* Section 3: Blended Benchmark vs Portfolio (10.44% vs 12.5%) */}
            <BenchmarkComparisonSection
              portfolioReturn={investedVal > 0 ? Number((((currentVal - investedVal) / investedVal) * 100).toFixed(2)) : 12.5}
              benchmarkReturn={10.44}
              benchmarkName="Blended Hybrid Benchmark (60% NIFTY 50 + 40% CRISIL Composite Bond)"
            />

            {/* Section 4: Funds (Scheme | Invest | Current | XIRR) */}
            <FundsSchemesTable
              holdings={unifiedHoldings}
              onOpenUploadModal={() => setShowUploadModal(true)}
              onOpenManualModal={() => setShowManualModal(true)}
              onDownloadTemplate={downloadCsvTemplate}
            />

            {/* Section 5: Asset Class (Hexagon) & Category (Pentagon) */}
            <AllocationRadarSection
              assetClassData={assetData}
              categoryData={catData}
            />
          </>
        ) : (
          /* Showcased when user has nothing to showcase on the client dashboard */
          <ConnectAdvisorSection
            userName={userData?.name}
            userEmail={userData?.email || clerkUser?.primaryEmailAddress?.emailAddress}
            selectedSlot={selectedSlot}
            onSlotChange={setSelectedSlot}
            onBookCall={handleClientBookCall}
            isBookingLoading={apiLoading}
            onOpenUploadModal={() => setShowUploadModal(true)}
            onStartQuiz={() => { setQuizStep(1); setShowQuiz(true); }}
          />
        )}

        {/* Section 6: Raise Query */}
        <RaiseQuerySection
          queries={supportQueries}
          onSubmitQuery={handleQuerySubmit}
          loading={fetchingQueries}
        />

        {/* Section 7: Daily Wisdom */}
        <DailyWisdomCard
          quote={quotesList[new Date().getDate() % quotesList.length]}
        />

      </main>

      {/* Section 8: FinAnalysis Footer */}
      <FinalysisFooter />

      {/* ──── MODALS ──── */}

      {/* Statement Upload Modal */}
      {showUploadModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="w-full max-w-lg bg-white rounded-3xl p-6 sm:p-8 shadow-2xl border border-slate-200 space-y-6">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-slate-100 text-slate-800 flex items-center justify-center">
                  <FileSpreadsheet className="w-5 h-5 text-blue-600" />
                </div>
                <div>
                  <h3 className="text-base font-bold font-clash text-slate-900">Upload Portfolio Statement</h3>
                  <p className="text-xs text-slate-500 font-sans">Support CAS, CAMS, Karvy or Excel/CSV</p>
                </div>
              </div>
              <button
                onClick={() => setShowUploadModal(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleFileUploadSubmit} className="space-y-4 text-xs font-sans">
              {uploadError && (
                <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl text-xs">
                  {uploadError}
                </div>
              )}
              <div className="border-2 border-dashed border-slate-200 rounded-2xl p-8 text-center space-y-3 hover:border-blue-300 transition bg-slate-50/50">
                <Upload className="w-8 h-8 text-slate-400 mx-auto" />
                <div>
                  <label htmlFor="fileInput" className="font-semibold text-slate-800 cursor-pointer hover:underline">
                    {uploadedFile ? uploadedFile.name : 'Click to select Excel or CSV file'}
                  </label>
                  <p className="text-[11px] text-slate-400 mt-1">.xlsx, .xls, .csv up to 10MB</p>
                </div>
                <input
                  id="fileInput"
                  type="file"
                  accept=".xlsx,.xls,.csv"
                  onChange={(e) => {
                    setUploadedFile(e.target.files?.[0] || null);
                    setUploadError(null);
                  }}
                  className="hidden"
                />
              </div>

              <div className="flex items-center justify-between pt-2">
                <button
                  type="button"
                  onClick={downloadCsvTemplate}
                  className="text-xs text-blue-700 hover:underline flex items-center gap-1 font-semibold cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download Sample CSV Template</span>
                </button>
              </div>

              <div className="flex gap-3 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowUploadModal(false)}
                  className="flex-1 py-3 rounded-xl border border-slate-200 text-slate-700 font-semibold cursor-pointer hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!uploadedFile || apiLoading}
                  className="flex-1 py-3 rounded-xl bg-[#0B132B] hover:bg-[#152249] text-white font-semibold cursor-pointer disabled:opacity-50"
                >
                  {apiLoading ? 'Processing...' : 'Upload & Analyze'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Manual Entry Modal */}
      {showManualModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="w-full max-w-2xl bg-white rounded-3xl p-6 sm:p-8 shadow-2xl border border-slate-200 space-y-6 max-h-[85vh] overflow-y-auto custom-scrollbar">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-base font-bold font-clash text-slate-900">Add Investment Holdings</h3>
                <p className="text-xs text-slate-500 font-sans">Input individual scheme purchase cost & valuation</p>
              </div>
              <button
                onClick={() => setShowManualModal(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleManualSubmit} className="space-y-4 text-xs font-sans">
              <div className="space-y-3">
                {manualRows.map((row, idx) => (
                  <div key={idx} className="p-4 rounded-xl border border-slate-200 bg-slate-50 space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="font-mono text-[10px] font-bold uppercase text-slate-500">
                        Scheme #{idx + 1}
                      </span>
                      {manualRows.length > 1 && (
                        <button
                          type="button"
                          onClick={() => handleRemoveManualRow(idx)}
                          className="text-rose-600 hover:text-rose-800 p-1 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="text-[10px] font-mono font-bold text-slate-600 uppercase block mb-1">
                          Fund Name
                        </label>
                        <input
                          type="text"
                          required
                          value={row.fundName}
                          onChange={(e) => {
                            const updated = [...manualRows];
                            updated[idx]!.fundName = e.target.value;
                            setManualRows(updated);
                          }}
                          placeholder="e.g. Parag Parikh Flexi Cap"
                          className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs"
                        />
                      </div>

                      <div>
                        <label className="text-[10px] font-mono font-bold text-slate-600 uppercase block mb-1">
                          Investment Start Date
                        </label>
                        <input
                          type="date"
                          required
                          value={row.startDate}
                          onChange={(e) => {
                            const updated = [...manualRows];
                            updated[idx]!.startDate = e.target.value;
                            setManualRows(updated);
                          }}
                          className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs"
                        />
                      </div>

                      <div>
                        <label className="text-[10px] font-mono font-bold text-slate-600 uppercase block mb-1">
                          Invested Amount (₹)
                        </label>
                        <input
                          type="number"
                          required
                          min={1}
                          value={row.invested || ''}
                          onChange={(e) => {
                            const updated = [...manualRows];
                            updated[idx]!.invested = Number(e.target.value);
                            setManualRows(updated);
                          }}
                          placeholder="50000"
                          className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs font-mono"
                        />
                      </div>

                      <div>
                        <label className="text-[10px] font-mono font-bold text-slate-600 uppercase block mb-1">
                          Current Value (₹)
                        </label>
                        <input
                          type="number"
                          required
                          min={1}
                          value={row.currentValue || ''}
                          onChange={(e) => {
                            const updated = [...manualRows];
                            updated[idx]!.currentValue = Number(e.target.value);
                            setManualRows(updated);
                          }}
                          placeholder="62000"
                          className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs font-mono"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <button
                type="button"
                onClick={handleAddManualRow}
                className="w-full py-2.5 rounded-xl border border-dashed border-slate-300 hover:border-slate-400 text-slate-700 font-semibold text-xs flex items-center justify-center gap-1.5 transition cursor-pointer"
              >
                <Plus className="w-4 h-4 text-blue-600" />
                <span>Add Another Scheme</span>
              </button>

              <div className="flex gap-3 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowManualModal(false)}
                  className="flex-1 py-3 rounded-xl border border-slate-200 text-slate-700 font-semibold cursor-pointer hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={apiLoading}
                  className="flex-1 py-3 rounded-xl bg-[#0B132B] hover:bg-[#152249] text-white font-semibold cursor-pointer disabled:opacity-50"
                >
                  {apiLoading ? 'Saving...' : 'Save & Calculate Score'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 1-Click Strategy Call Booking Modal */}
      {showBookingModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="w-full max-w-md bg-white rounded-3xl p-6 sm:p-8 shadow-2xl border border-slate-200 space-y-5">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                  <Calendar className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold font-clash text-slate-900">Book Portfolio Review</h3>
                  <p className="text-xs text-slate-500 font-sans">Priority strategy session with advisor</p>
                </div>
              </div>
              <button
                onClick={() => setShowBookingModal(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4 text-xs font-sans">
              <p className="text-slate-600 leading-relaxed">
                Schedule a 1-on-1 strategy call with our AMFI-registered wealth managers to discuss rebalancing, tax-harvesting, and goal alignment.
              </p>

              <div className="space-y-1.5">
                <label className="text-[10px] font-mono font-bold text-slate-600 uppercase block">
                  Select Preferred Date & Time
                </label>
                <input
                  type="datetime-local"
                  value={selectedSlot}
                  onChange={(e) => setSelectedSlot(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white text-slate-900 text-xs font-sans cursor-pointer"
                />
              </div>

              <div className="p-3 bg-blue-50 border border-blue-200 text-blue-800 rounded-xl flex items-center justify-between font-mono text-xs font-bold">
                <span>Fee for Active Clients:</span>
                <span className="text-blue-700 font-extrabold uppercase">100% Complimentary</span>
              </div>

              <button
                onClick={handleClientBookCall}
                disabled={apiLoading}
                className="w-full py-3.5 bg-[#0B132B] hover:bg-[#152249] text-white font-bold text-xs rounded-xl flex items-center justify-center gap-2 transition cursor-pointer shadow-md disabled:opacity-50"
              >
                {apiLoading ? <Loader2 className="w-4 h-4 animate-spin text-blue-400" /> : <span>Confirm Booking</span>}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Target Reassessment Quiz Modal */}
      {showQuiz && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="w-full max-w-md bg-white rounded-3xl p-6 sm:p-8 shadow-2xl border border-slate-200 space-y-6 max-h-[85vh] overflow-y-auto custom-scrollbar">
            <div className="flex justify-between items-center text-[10px] font-mono text-slate-400 uppercase tracking-widest border-b border-slate-100 pb-2">
              <span>Goal Diagnostics Quiz</span>
              <span>Step {quizStep} of 5</span>
            </div>

            {/* Step 1: Life Stage */}
            {quizStep === 1 && (
              <div className="space-y-5">
                <div className="space-y-1">
                  <h3 className="text-xl font-bold font-clash text-slate-900">Current Career Stage</h3>
                  <p className="text-xs text-slate-500 font-sans">Helps calibrate risk tolerance and horizon</p>
                </div>
                <div className="grid grid-cols-1 gap-2">
                  {LIFE_STAGE_OPTIONS.map((opt) => (
                    <button
                      key={opt.value}
                      onClick={() => setQuizLifeStage(opt.value)}
                      className={`w-full p-3 rounded-xl border text-xs font-medium text-left transition cursor-pointer ${
                        quizLifeStage === opt.value
                          ? 'bg-slate-900 text-white border-slate-900'
                          : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
                <button
                  onClick={() => { if (!quizLifeStage) { setError('Select a life stage'); return; } setError(null); setQuizStep(2); }}
                  className="w-full py-3 bg-[#0B132B] text-white font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  Continue <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            {/* Step 2: Goal */}
            {quizStep === 2 && (
              <div className="space-y-5">
                <div className="space-y-1">
                  <h3 className="text-xl font-bold font-clash text-slate-900">Primary Financial Target</h3>
                  <p className="text-xs text-slate-500 font-sans">What are you building this wealth for?</p>
                </div>
                <div className="grid grid-cols-1 gap-2 max-h-64 overflow-y-auto pr-1 custom-scrollbar">
                  {GOAL_OPTIONS.map((g) => (
                    <button
                      key={g.value}
                      onClick={() => setQuizGoal(g.value)}
                      className={`w-full p-3 rounded-xl border text-xs text-left transition cursor-pointer ${
                        quizGoal === g.value
                          ? 'bg-slate-900 text-white border-slate-900'
                          : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      <div className="font-bold">{g.label}</div>
                      <div className={`text-[10px] mt-0.5 ${quizGoal === g.value ? 'text-slate-300' : 'text-slate-400'}`}>
                        {g.desc}
                      </div>
                    </button>
                  ))}
                </div>
                <div className="flex gap-2">
                  <button onClick={() => setQuizStep(1)} className="flex-1 py-3 border border-slate-200 rounded-xl text-xs font-semibold cursor-pointer">Back</button>
                  <button onClick={() => setQuizStep(3)} className="flex-1 py-3 bg-[#0B132B] text-white font-bold text-xs rounded-xl cursor-pointer">Continue</button>
                </div>
              </div>
            )}

            {/* Step 3: Tenure */}
            {quizStep === 3 && (
              <div className="space-y-5">
                <div className="space-y-1">
                  <h3 className="text-xl font-bold font-clash text-slate-900">Investment Tenure</h3>
                  <p className="text-xs text-slate-500 font-sans">When do you expect to use this corpus?</p>
                </div>
                <div className="grid grid-cols-1 gap-2">
                  {INVESTMENT_TENURE_OPTIONS.map((opt) => (
                    <button
                      key={opt.value}
                      onClick={() => setQuizInvestmentTenure(opt.value)}
                      className={`w-full p-3 rounded-xl border text-xs font-medium text-left transition cursor-pointer ${
                        quizInvestmentTenure === opt.value
                          ? 'bg-slate-900 text-white border-slate-900'
                          : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
                <div className="flex gap-2">
                  <button onClick={() => setQuizStep(2)} className="flex-1 py-3 border border-slate-200 rounded-xl text-xs font-semibold cursor-pointer">Back</button>
                  <button onClick={() => setQuizStep(4)} className="flex-1 py-3 bg-[#0B132B] text-white font-bold text-xs rounded-xl cursor-pointer">Continue</button>
                </div>
              </div>
            )}

            {/* Step 4: Monthly Capacity */}
            {quizStep === 4 && (
              <div className="space-y-5">
                <div className="space-y-1">
                  <h3 className="text-xl font-bold font-clash text-slate-900">Monthly SIP Capacity</h3>
                  <p className="text-xs text-slate-500 font-sans">Monthly surplus available for disciplined investing</p>
                </div>
                <div className="grid grid-cols-1 gap-2">
                  {MONTHLY_INVESTMENT_OPTIONS.map((opt) => (
                    <button
                      key={opt.value}
                      onClick={() => setQuizMonthlyInvestment(opt.value)}
                      className={`w-full p-3 rounded-xl border text-xs font-medium text-left transition cursor-pointer ${
                        quizMonthlyInvestment === opt.value
                          ? 'bg-slate-900 text-white border-slate-900'
                          : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
                <div className="flex gap-2">
                  <button onClick={() => setQuizStep(3)} className="flex-1 py-3 border border-slate-200 rounded-xl text-xs font-semibold cursor-pointer">Back</button>
                  <button onClick={() => setQuizStep(5)} className="flex-1 py-3 bg-[#0B132B] text-white font-bold text-xs rounded-xl cursor-pointer">Continue</button>
                </div>
              </div>
            )}

            {/* Step 5: Emergency Fund & Finalize */}
            {quizStep === 5 && (
              <div className="space-y-5">
                <div className="space-y-1">
                  <h3 className="text-xl font-bold font-clash text-slate-900">Emergency Liquidity Reserve</h3>
                  <p className="text-xs text-slate-500 font-sans">Do you have an emergency fund for 3-6 months?</p>
                </div>
                <div className="grid grid-cols-1 gap-2">
                  {EMERGENCY_FUND_OPTIONS.map((opt) => (
                    <button
                      key={opt.value}
                      onClick={() => setQuizEmergencyFund(opt.value)}
                      className={`w-full p-3 rounded-xl border text-xs font-medium text-left transition cursor-pointer ${
                        quizEmergencyFund === opt.value
                          ? 'bg-slate-900 text-white border-slate-900'
                          : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
                <div className="flex gap-2 pt-2">
                  <button onClick={() => setQuizStep(4)} className="flex-1 py-3 border border-slate-200 rounded-xl text-xs font-semibold cursor-pointer">Back</button>
                  <button
                    onClick={handleQuizSubmit}
                    disabled={apiLoading || !quizEmergencyFund}
                    className="flex-1 py-3 bg-[#0B132B] text-white font-bold text-xs rounded-xl cursor-pointer disabled:opacity-50"
                  >
                    {apiLoading ? 'Saving...' : 'Update Targets'}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Booking Success Modal */}
      {showBookingSuccess && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="w-full max-w-md bg-white rounded-3xl p-8 shadow-2xl border border-slate-200 text-center space-y-5">
            <div className="w-16 h-16 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mx-auto border border-blue-200/80">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <div className="space-y-1.5">
              <h3 className="text-2xl font-bold font-clash text-slate-900">Session Scheduled</h3>
              <p className="text-xs text-slate-500 font-sans leading-relaxed">
                Your 1-on-1 strategy call with our SEBI-registered advisor has been registered. An invitation has been sent to your contact details.
              </p>
            </div>
            <button
              onClick={() => setShowBookingSuccess(false)}
              className="w-full py-3 bg-[#0B132B] text-white font-bold text-xs rounded-xl cursor-pointer"
            >
              Back to Dashboard
            </button>
          </div>
        </div>
      )}

      {/* Analysis Completed Modal */}
      {showAnalysisCompleted && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="w-full max-w-md bg-white rounded-3xl p-8 shadow-2xl border border-slate-200 text-center space-y-5">
            <div className="w-16 h-16 rounded-2xl bg-sky-50 text-sky-600 flex items-center justify-center mx-auto border border-sky-200/80">
              <Sparkles className="w-8 h-8" />
            </div>
            <div className="space-y-1.5">
              <h3 className="text-2xl font-bold font-clash text-slate-900">Analysis Telemetry Ready</h3>
              <p className="text-xs text-slate-500 font-sans leading-relaxed">
                Your portfolio health metrics, asset class spread, and return telemetry have been recalculated with official distributor benchmark indices.
              </p>
            </div>
            <button
              onClick={() => setShowAnalysisCompleted(false)}
              className="w-full py-3 bg-[#0B132B] text-white font-bold text-xs rounded-xl cursor-pointer"
            >
              Explore Insights
            </button>
          </div>
        </div>
      )}

      {/* Sign Out Warning Modal */}
      {showLogoutWarning && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="w-full max-w-md bg-white rounded-3xl p-8 shadow-2xl border border-slate-200 text-center space-y-5">
            <div className="w-14 h-14 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center mx-auto border border-rose-200/80">
              <LogOut className="w-6 h-6" />
            </div>
            <div className="space-y-1.5">
              <h3 className="text-xl font-bold font-clash text-slate-900">Sign Out of FINALYSIS</h3>
              <p className="text-xs text-slate-500 font-sans leading-relaxed">
                Are you sure you want to sign out of your FinAnalysis workspace?
              </p>
            </div>
            <div className="flex gap-3 w-full">
              <button
                type="button"
                onClick={() => setShowLogoutWarning(false)}
                className="flex-1 py-3 text-xs font-semibold border border-slate-200 text-slate-700 hover:bg-slate-50 rounded-xl cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => { setShowLogoutWarning(false); handleSignOut(); }}
                className="flex-1 py-3 text-xs font-bold text-white bg-slate-900 hover:bg-slate-800 rounded-xl cursor-pointer"
              >
                Sign Out
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Floating Chatbot Widget */}
      <ChatbotWidget />

    </div>
  );
}
