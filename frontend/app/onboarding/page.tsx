'use client';

import { useState, useEffect, useRef } from 'react';
import { useSignIn, useSignUp } from '@clerk/nextjs/legacy';
import { useUser } from '@clerk/nextjs';
import { csrfFetch } from '@/lib/csrf';
import SoftBoxBlurBg from '@/components/SoftBoxBlurBg';
import PasswordStrengthMeter from '@/components/PasswordStrengthMeter';
import {
  ArrowLeft,
  UserPlus,
  ShieldAlert,
  Key,
  Mail,
  Lock,
  User,
  Sparkles,
  Eye,
  EyeOff,
} from 'lucide-react';
import Navbar from '@/components/Navbar';

type FlowState = 'SELECT' | 'NEW_USER' | 'OTP_VERIFY' | 'EXISTING_CLIENT';

export default function Onboarding() {
  const [isLoaded, setIsLoaded] = useState(false);

  // Clerk Authentication Hooks
  const { isLoaded: isSignInLoaded, signIn, setActive } = useSignIn();
  const { isLoaded: isSignUpLoaded, signUp } = useSignUp();
  const { isLoaded: isUserLoaded, user: clerkUser } = useUser();

  // Navigation Flow State
  const [flow, setFlow] = useState<FlowState>('SELECT');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // Form Fields
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [otp, setOtp] = useState('');

  const [otpSentMsg, setOtpSentMsg] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isAdminLogin, setIsAdminLogin] = useState(false);
  const [adminMode, setAdminMode] = useState<'PASSWORD' | 'OTP'>('PASSWORD');
  const [isUserLogin, setIsUserLogin] = useState(false);

  // Client passwordless login state
  const [clientStep, setClientStep] = useState<
    'EMAIL' | 'OTP_VERIFY' | 'ACCOUNT_SELECT' | 'PAN_VERIFY'
  >('EMAIL');
  const [clientEmail, setClientEmail] = useState('');
  const [clientOtp, setClientOtp] = useState('');
  const [clientSuccessMsg, setClientSuccessMsg] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [clientAccounts, setClientAccounts] = useState<any[]>([]);
  const [clientTempToken, setClientTempToken] = useState('');
  const [selectedAccount, setSelectedAccount] = useState<any>(null);
  const [enteredPan, setEnteredPan] = useState('');
  const [isSignUpFallback, setIsSignUpFallback] = useState(false);

  const syncedRef = useRef(false);

  const setAuthSession = (token: string, user: any, remember: boolean) => {
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(user));

    const expiry = remember ? `max-age=${30 * 24 * 60 * 60}` : '';
    const isSecure = typeof window !== 'undefined' && window.location.protocol === 'https:';
    const secureFlag = isSecure ? '; Secure' : '';
    document.cookie = `token=${token}; path=/; ${expiry}; SameSite=Lax${secureFlag}`;
    document.cookie = `user=${encodeURIComponent(JSON.stringify(user))}; path=/; ${expiry}; SameSite=Lax${secureFlag}`;
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event('auth-change'));
    }
  };

  // Synchronize Clerk user identity with PostgreSQL User and ExistingClient models
  const syncWithBackend = async (
    targetEmail: string,
    fullName?: string,
    clerkId?: string,
  ) => {
    try {
      const res = await csrfFetch('/api/auth/clerk-sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: targetEmail.trim().toLowerCase(),
          name: fullName || undefined,
          clerkId: clerkId || undefined,
        }),
      });

      const data = await res.json();
      if (res.ok && data.success && data.data) {
        setAuthSession(data.data.token, data.data.user, true);
        if (data.data.user?.role === 'ADMIN') {
          window.location.href = '/dashboard/admin';
        } else {
          window.location.href = '/dashboard/client';
        }
      } else {
        setError(data.error || 'Failed to synchronize user session.');
        setLoading(false);
      }
    } catch (syncErr) {
      console.error('Error synchronizing with backend:', syncErr);
      setError('Unable to synchronize user session with the backend.');
      setLoading(false);
    }
  };

  // Handle post-redirect Clerk OAuth detection (e.g. Google Sign-In)
  useEffect(() => {
    if (isUserLoaded && clerkUser && !syncedRef.current) {
      syncedRef.current = true;
      const primaryEmail = clerkUser.primaryEmailAddress?.emailAddress;
      if (primaryEmail) {
        syncWithBackend(
          primaryEmail,
          clerkUser.fullName || undefined,
          clerkUser.id,
        );
      }
    }
  }, [isUserLoaded, clerkUser]);

  // Mount animation & query param parsing
  useEffect(() => {
    document.title = 'Book a Call | FinAnalysis - Arijit De';

    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const urlFlow = params.get('flow');
      if (urlFlow === 'login' || urlFlow === 'existing') {
        setFlow('EXISTING_CLIENT');
      } else if (urlFlow === 'new' || urlFlow === 'signup') {
        setFlow('NEW_USER');
      }
    }

    const timer = setTimeout(() => {
      setIsLoaded(true);
    }, 100);
    return () => clearTimeout(timer);
  }, []);

  // Clerk Google Sign-In redirect
  const handleGoogleSignIn = async () => {
    if (clerkUser) {
      const primaryEmail = clerkUser.primaryEmailAddress?.emailAddress;
      if (primaryEmail) {
        setError(null);
        setLoading(true);
        await syncWithBackend(
          primaryEmail,
          clerkUser.fullName || undefined,
          clerkUser.id,
        );
        return;
      }
    }

    if (!isSignInLoaded || !signIn) {
      setError('Authentication is initializing. Please wait a moment.');
      return;
    }
    setError(null);
    setLoading(true);

    try {
      await signIn.authenticateWithRedirect({
        strategy: 'oauth_google',
        redirectUrl: '/sso-callback',
        redirectUrlComplete: '/onboarding',
      });
    } catch (err: any) {
      console.error('Google Sign-In error:', err);
      setError(
        err?.errors?.[0]?.message || 'Google Authentication failed. Please try again.',
      );
      setLoading(false);
    }
  };

  // Submit Send OTP (New User Flow / Admin)
  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Admin password sign-in uses existing admin credentials endpoint
    if (isAdminLogin && adminMode === 'PASSWORD') {
      if (!email || !password) {
        setError('Please enter your administrator email and password.');
        return;
      }

      setError(null);
      setLoading(true);

      try {
        const res = await csrfFetch(`/api/auth/admin/login`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password }),
        });
        const data = await res.json();

        if (data.success) {
          setAuthSession(
            data.data.token,
            {
              ...data.data.user,
              name: data.data.user.name || 'Administrator',
            },
            rememberMe,
          );
          window.location.href = '/dashboard/admin';
          return;
        }

        setError(data.error || 'Invalid administrator email or password.');
      } catch {
        setError(
          'Unable to connect to authentication server. Is the backend running?',
        );
      } finally {
        setLoading(false);
      }
      return;
    }

    // New user signup via Clerk
    const trimmedEmail = email.trim().toLowerCase();
    if (!trimmedEmail) {
      setError('Please enter your email address.');
      return;
    }

    if (!isSignUpLoaded || !signUp) {
      setError('Authentication service is initializing. Please try again.');
      return;
    }

    setError(null);
    setLoading(true);

    try {
      await signUp.create({
        emailAddress: trimmedEmail,
        password: password || undefined,
        firstName: name || undefined,
      });

      await signUp.prepareEmailAddressVerification({
        strategy: 'email_code',
      });

      setOtpSentMsg(`Verification OTP has been sent to ${trimmedEmail}`);
      setFlow('OTP_VERIFY');
    } catch (err: any) {
      console.error('Registration error:', err);
      // If user already exists in Clerk, route to existing client login
      if (err?.errors?.[0]?.code === 'form_identifier_exists') {
        setClientEmail(trimmedEmail);
        setFlow('EXISTING_CLIENT');
        setClientStep('EMAIL');
        setError('An account already exists for this email. Please log in.');
      } else {
        setError(
          err?.errors?.[0]?.message || 'Failed to initiate account registration.',
        );
      }
    } finally {
      setLoading(false);
    }
  };

  // Verify OTP (New User Flow)
  const handleOtpVerifySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!otp || otp.length !== 6) {
      setError('Please enter a valid 6-digit OTP code.');
      return;
    }

    if (!isSignUpLoaded || !signUp) return;

    setError(null);
    setLoading(true);

    try {
      const completeSignUp = await signUp.attemptEmailAddressVerification({
        code: otp.trim(),
      });

      if (completeSignUp.status === 'complete') {
        if (setActive) {
          await setActive({ session: completeSignUp.createdSessionId });
        }
        await syncWithBackend(email, name);
      } else {
        setError('Verification incomplete. Please check the OTP code.');
        setLoading(false);
      }
    } catch (err: any) {
      console.error('OTP verification error:', err);
      setError(
        err?.errors?.[0]?.message || 'Incorrect or expired OTP verification code.',
      );
      setLoading(false);
    }
  };

  // Client Passwordless Login – Send OTP via Clerk
  const handleClientSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedEmail = clientEmail.trim().toLowerCase();

    if (!trimmedEmail) {
      setError('Please enter your registered email address.');
      return;
    }

    if (!isSignInLoaded || !signIn) {
      setError('Authentication service is initializing. Please try again.');
      return;
    }

    setError(null);
    setClientSuccessMsg('');
    setLoading(true);
    setIsSignUpFallback(false);

    try {
      const si = await signIn.create({
        identifier: trimmedEmail,
      });

      // Prepare email verification code
      const emailFactor = si.supportedFirstFactors?.find(
        (f: any) => f.strategy === 'email_code',
      ) as any;

      if (emailFactor) {
        await si.prepareFirstFactor({
          strategy: 'email_code',
          emailAddressId: emailFactor.emailAddressId,
        });

        setClientSuccessMsg(`Verification code sent to ${trimmedEmail}`);
        setClientStep('OTP_VERIFY');
      } else {
        // Fallback: email link or password if enabled
        setClientSuccessMsg(`Verification code sent to ${trimmedEmail}`);
        setClientStep('OTP_VERIFY');
      }
    } catch (err: any) {
      console.warn('Sign-in create attempt:', err);
      const isNotFound =
        err?.errors?.[0]?.code === 'form_identifier_not_found';

      if (isNotFound && isSignUpLoaded && signUp) {
        // Automatically allow client registration if not yet in Clerk
        try {
          await signUp.create({
            emailAddress: trimmedEmail,
          });

          await signUp.prepareEmailAddressVerification({
            strategy: 'email_code',
          });

          setIsSignUpFallback(true);
          setClientSuccessMsg(`Verification code sent to ${trimmedEmail}`);
          setClientStep('OTP_VERIFY');
        } catch (signUpErr: any) {
          setError(
            signUpErr?.errors?.[0]?.message ||
              'Unable to send verification code. Please check your email.',
          );
        }
      } else {
        setError(
          err?.errors?.[0]?.message || 'Failed to send verification code.',
        );
      }
    } finally {
      setLoading(false);
    }
  };

  // Client Passwordless Login – Verify OTP via Clerk
  const handleClientVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedOtp = clientOtp.trim();

    if (!trimmedOtp || trimmedOtp.length !== 6) {
      setError('Please enter a valid 6-digit verification code.');
      return;
    }

    setError(null);
    setClientSuccessMsg('');
    setLoading(true);

    try {
      if (isSignUpFallback && signUp) {
        const completeSignUp = await signUp.attemptEmailAddressVerification({
          code: trimmedOtp,
        });

        if (completeSignUp.status === 'complete') {
          if (setActive) {
            await setActive({ session: completeSignUp.createdSessionId });
          }
          await syncWithBackend(clientEmail);
          return;
        }
      } else if (signIn) {
        const result = await signIn.attemptFirstFactor({
          strategy: 'email_code',
          code: trimmedOtp,
        });

        if (result.status === 'complete') {
          if (setActive) {
            await setActive({ session: result.createdSessionId });
          }
          await syncWithBackend(clientEmail);
          return;
        }
      }

      setError('Verification could not be completed. Please try again.');
      setLoading(false);
    } catch (err: any) {
      console.error('Verify OTP error:', err);
      setError(
        err?.errors?.[0]?.message || 'Verification failed. Please try again.',
      );
      setLoading(false);
    }
  };

  // Client Legacy PAN Verification Fallback (if applicable)
  const handleClientPanVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedPan = enteredPan.trim().toUpperCase();

    if (!trimmedPan || trimmedPan.length !== 10) {
      setError('Please enter a valid 10-character PAN number.');
      return;
    }

    setError(null);
    setLoading(true);

    try {
      const res = await csrfFetch(`/api/auth/client/pan/verify`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tempToken: clientTempToken,
          accountId: selectedAccount?.id,
          pan: trimmedPan,
        }),
      });
      const data = await res.json();

      if (res.ok && data.success) {
        setAuthSession(data.data.token, data.data.user, rememberMe);
        window.location.href = '/dashboard/client';
      } else {
        setError(
          data.error ||
            'PAN verification failed. Please check the number and try again.',
        );
      }
    } catch {
      setError('Error connecting to server. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="relative min-h-screen w-full bg-transparent text-foreground flex flex-col font-clash">
      {/* Fixed Background container with User's Gradient Theme */}
      <div className="page-backdrop fixed inset-0 z-0 select-none pointer-events-none">
        <SoftBoxBlurBg />
      </div>

      {/* Reusable Navbar */}
      <Navbar isLoaded={isLoaded} activePath="/onboarding" />

      {/* Main Form/Content Section */}
      <div className="relative z-10 flex-1 flex flex-col justify-center items-center px-6 pt-36 pb-24 max-w-5xl mx-auto w-full">
        {/* Back Button */}
        {flow !== 'SELECT' && (
          <button
            onClick={() => {
              setFlow('SELECT');
              setError(null);
              setOtp('');
              setIsAdminLogin(false);
              setAdminMode('PASSWORD');
              setPassword('');
              setClientStep('EMAIL');
              setClientOtp('');
              setClientSuccessMsg('');
            }}
            className="self-start flex items-center gap-2 text-xs font-mono text-muted-foreground hover:text-primary mb-8 transition-colors duration-200 bg-white/30 border border-white/30 backdrop-blur-xl rounded-xl px-4 py-2 hover:bg-white/50 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Selection
          </button>
        )}

        {/* 1. SELECT FLOW */}
        {flow === 'SELECT' && (
          <div
            className={`w-full text-center flex flex-col items-center justify-center transition-all duration-[1200ms] ease-out ${
              isLoaded ? 'opacity-100 scale-100' : 'opacity-0 scale-95'
            }`}
          >
            <h1 className="text-4xl md:text-6xl font-normal leading-tight text-foreground mb-4 font-clash">
              Book a Call
            </h1>
            <p className="text-muted-foreground text-sm md:text-base max-w-lg mb-12 font-sans">
              Choose your profile below to enter your customized AMFI-registered
              Mutual Fund distribution dashboard.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 w-full max-w-3xl mt-4">
              {/* Existing Client Card */}
              <button
                onClick={() => setFlow('EXISTING_CLIENT')}
                className="relative text-left rounded-3xl border border-white/30 bg-white/30 p-8 flex flex-col justify-between group hover:border-primary/30 transition-all duration-300 backdrop-blur-xl hover:shadow-md cursor-pointer"
              >
                <div className="flex flex-col gap-6">
                  <div className="w-12 h-12 rounded-2xl bg-white/40 border border-white/30 flex items-center justify-center text-primary group-hover:text-primary/80 group-hover:border-primary/40 transition-all duration-300">
                    <Key className="w-6 h-6 stroke-[1.5]" />
                  </div>
                  <div>
                    <h3 className="text-2xl font-semibold text-foreground group-hover:text-primary transition-colors">
                      Existing Client
                    </h3>
                    <p className="text-muted-foreground text-xs leading-relaxed font-sans mt-2 pr-4">
                      Registered portfolios under Arindam De or Arijit De. Log
                      in using your email address.
                    </p>
                  </div>
                </div>
                <div className="mt-8 text-xs font-mono text-primary opacity-60 group-hover:opacity-100 flex items-center gap-1.5 transition-all">
                  Access Portal &rarr;
                </div>
              </button>

              {/* New User Card */}
              <button
                onClick={() => setFlow('NEW_USER')}
                className="relative text-left rounded-3xl border border-white/30 bg-white/30 p-8 flex flex-col justify-between group hover:border-primary/30 transition-all duration-300 backdrop-blur-xl hover:shadow-md cursor-pointer"
              >
                <div className="flex flex-col gap-6">
                  <div className="w-12 h-12 rounded-2xl bg-white/40 border border-white/30 flex items-center justify-center text-primary group-hover:text-primary/80 group-hover:border-primary/40 transition-all duration-300">
                    <UserPlus className="w-6 h-6 stroke-[1.5]" />
                  </div>
                  <div>
                    <h3 className="text-2xl font-semibold text-foreground">
                      New User
                    </h3>
                    <p className="text-muted-foreground text-xs leading-relaxed font-sans mt-2 pr-4">
                      Create an account to start analyzing, optimizing, and
                      tracking your assets under management.
                    </p>
                  </div>
                </div>
                <div className="mt-8 text-xs font-mono text-primary opacity-60 group-hover:opacity-100 flex items-center gap-1.5 transition-all">
                  Register Account &rarr;
                </div>
              </button>
            </div>

            {/* Admin Login Prompts */}
            <div className="mt-12 text-xs text-muted-foreground font-sans">
              Are you an administrator?{' '}
              <button
                onClick={() => {
                  setIsAdminLogin(true);
                  setAdminMode('PASSWORD');
                  setPassword('');
                  setFlow('NEW_USER');
                  setError(null);
                }}
                className="text-primary font-semibold hover:underline cursor-pointer"
              >
                Click here to login
              </button>
            </div>
          </div>
        )}

        {/* 2. NEW USER FORM */}
        {flow === 'NEW_USER' && (
          <div className="w-full max-w-md bg-white/30 border border-white/20 rounded-3xl p-8 shadow-2xl backdrop-blur-xl relative overflow-hidden">
            <h2 className="text-2xl font-semibold text-foreground mb-2 font-clash">
              {isAdminLogin
                ? 'Admin Sign In'
                : isUserLogin
                  ? 'User Sign In'
                  : 'Create Account'}
            </h2>
            <p className="text-muted-foreground text-xs font-sans mb-6">
              {isAdminLogin
                ? adminMode === 'PASSWORD'
                  ? 'Enter your administrator email and password to sign in.'
                  : 'Enter your administrator email to receive a 6-digit OTP code.'
                : isUserLogin
                  ? 'Enter your email to receive a 6-digit OTP code.'
                  : 'Complete details to receive an OTP and register your workspace.'}
            </p>

            {/* Error Message */}
            {error && (
              <div className="mb-5 p-3.5 bg-red-50 border border-red-200 text-red-700 rounded-xl text-xs flex gap-2 items-start text-left font-sans">
                <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <form
              onSubmit={handleRegisterSubmit}
              className="space-y-4 text-left"
            >
              {!isAdminLogin && !isUserLogin && (
                <div>
                  <label className="block text-[11px] font-mono uppercase tracking-wider text-muted-foreground mb-1.5">
                    Full Name
                  </label>
                  <div className="relative">
                    <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <input
                      type="text"
                      required
                      placeholder="Enter your name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full pl-10 pr-4 py-3 text-sm bg-white/40 border border-white/20 rounded-xl text-foreground placeholder-slate-500 focus:outline-none focus:border-primary focus:bg-white/60 font-sans transition-all"
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="block text-[11px] font-mono uppercase tracking-wider text-muted-foreground mb-1.5">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <input
                    type="email"
                    required
                    placeholder="name@email.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 text-sm bg-white/40 border border-white/20 rounded-xl text-foreground placeholder-slate-500 focus:outline-none focus:border-primary focus:bg-white/60 font-sans transition-all"
                  />
                </div>
              </div>

              {((isAdminLogin && adminMode === 'PASSWORD') ||
                (!isAdminLogin && !isUserLogin)) && (
                <div>
                  <label className="block text-[11px] font-mono uppercase tracking-wider text-muted-foreground mb-1.5">
                    Password
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      placeholder={
                        isAdminLogin
                          ? 'Enter your password'
                          : 'Create account password'
                      }
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full pl-10 pr-10 py-3 text-sm bg-white/40 border border-white/20 rounded-xl text-foreground placeholder-slate-500 focus:outline-none focus:border-primary focus:bg-white/60 font-sans transition-all"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-primary transition-colors p-1 cursor-pointer"
                    >
                      {showPassword ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                  {!isAdminLogin && (
                    <p className="text-[10px] text-muted-foreground mt-1.5 font-sans">
                      Must be at least 8 characters with 1 uppercase letter and
                      1 number.
                    </p>
                  )}
                  {/* Password Strength Meter */}
                  {!isAdminLogin && password && (
                    <div className="mt-3">
                      <PasswordStrengthMeter password={password} />
                    </div>
                  )}
                </div>
              )}

              {/* Admin: switch between password sign-in and email OTP fallback */}
              {isAdminLogin && (
                <div className="text-right">
                  <button
                    type="button"
                    onClick={() => {
                      setAdminMode(
                        adminMode === 'PASSWORD' ? 'OTP' : 'PASSWORD',
                      );
                      setPassword('');
                      setError(null);
                    }}
                    className="text-[11px] text-primary font-semibold hover:underline cursor-pointer font-sans"
                  >
                    {adminMode === 'PASSWORD'
                      ? 'Forgot password? Login with email OTP'
                      : 'Back to password sign in'}
                  </button>
                </div>
              )}

              {/* Remember Me Checkbox */}
              <div className="flex items-center gap-2 mt-1">
                <input
                  type="checkbox"
                  id="userRememberMe"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="w-4 h-4 rounded border-border text-primary focus:ring-primary accent-primary cursor-pointer"
                />
                <label
                  htmlFor="userRememberMe"
                  className="text-xs text-muted-foreground select-none cursor-pointer font-sans"
                >
                  Remember me on this device
                </label>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full mt-4 py-3.5 rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground font-bold text-xs flex items-center justify-center gap-2 transition duration-200 cursor-pointer disabled:opacity-50"
              >
                {isAdminLogin && adminMode === 'PASSWORD'
                  ? loading
                    ? 'Signing In...'
                    : 'Sign In'
                  : loading
                    ? 'Sending OTP...'
                    : 'Send OTP Code'}
              </button>
            </form>

            {!isAdminLogin && (
              <>
                <div className="relative my-6 flex items-center justify-center">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-white/20"></div>
                  </div>
                  <span className="relative z-10 px-3 bg-white/50 backdrop-blur-md text-[10px] font-mono text-muted-foreground uppercase tracking-widest rounded-full">
                    Or Continue With
                  </span>
                </div>

                {/* Google OAuth Button Container */}
                <button
                  type="button"
                  onClick={handleGoogleSignIn}
                  disabled={loading}
                  className="w-full py-3 px-4 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 font-semibold text-xs rounded-full flex items-center justify-center gap-3 transition-all duration-200 shadow-sm cursor-pointer disabled:opacity-50"
                >
                  <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
                    <path
                      fill="#4285F4"
                      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                    />
                    <path
                      fill="#EA4335"
                      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                    />
                  </svg>
                  <span>Sign in with Google</span>
                </button>

                <div className="mt-6 text-center text-xs text-muted-foreground font-sans">
                  {isUserLogin ? (
                    <>
                      New to FinAnalysis?{' '}
                      <button
                        type="button"
                        onClick={() => {
                          setIsUserLogin(false);
                          setError(null);
                        }}
                        className="text-primary font-semibold hover:underline cursor-pointer"
                      >
                        Register here
                      </button>
                    </>
                  ) : (
                    <>
                      Already registered as user?{' '}
                      <button
                        type="button"
                        onClick={() => {
                          setIsUserLogin(true);
                          setError(null);
                        }}
                        className="text-primary font-semibold hover:underline cursor-pointer"
                      >
                        Login here
                      </button>
                    </>
                  )}
                </div>
              </>
            )}
          </div>
        )}

        {/* 3. OTP VERIFICATION */}
        {flow === 'OTP_VERIFY' && (
          <div className="w-full max-w-md bg-white/30 border border-white/20 rounded-3xl p-8 shadow-2xl backdrop-blur-xl relative text-center">
            <div className="w-12 h-12 rounded-2xl bg-white/40 border border-white/30 flex items-center justify-center text-primary mx-auto mb-6">
              <Sparkles className="w-6 h-6" />
            </div>

            <h2 className="text-2xl font-semibold text-foreground mb-2 font-clash">
              Verify Email
            </h2>
            <p className="text-muted-foreground text-xs font-sans mb-6">
              {otpSentMsg ||
                'We sent a 6-digit OTP code to your registered email.'}
            </p>

            {/* Error Message */}
            {error && (
              <div className="mb-5 p-3.5 bg-red-50 border border-red-200 text-red-700 rounded-xl text-xs flex gap-2 items-start text-left font-sans">
                <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <form
              onSubmit={handleOtpVerifySubmit}
              className="space-y-6 text-left"
            >
              <div>
                <label className="block text-[11px] font-mono uppercase tracking-wider text-muted-foreground mb-1.5 text-center">
                  6-Digit OTP Code
                </label>
                <input
                  type="text"
                  required
                  maxLength={6}
                  placeholder="000000"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                  className="w-full tracking-[1.5em] text-center py-4 text-xl bg-white/40 border border-white/20 rounded-xl text-foreground placeholder-slate-500 focus:outline-none focus:border-primary focus:bg-white/60 font-mono transition-all"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground font-bold text-xs flex items-center justify-center gap-2 transition duration-200 cursor-pointer disabled:opacity-50"
              >
                {loading ? 'Verifying...' : 'Complete Verification'}
              </button>
            </form>
          </div>
        )}

        {/* 4. EXISTING CLIENT FORM – Passwordless Email OTP & Google */}
        {flow === 'EXISTING_CLIENT' && (
          <div className="w-full max-w-md bg-white/30 border border-white/20 rounded-3xl p-8 shadow-2xl backdrop-blur-xl relative text-left">
            <h2 className="text-2xl font-semibold text-foreground mb-2 font-clash">
              {clientStep === 'EMAIL' && 'Client Log In'}
              {clientStep === 'OTP_VERIFY' && 'Verify Your Email'}
              {clientStep === 'ACCOUNT_SELECT' && 'Select Profile'}
              {clientStep === 'PAN_VERIFY' && 'Verify Identity'}
            </h2>
            <p className="text-muted-foreground text-xs font-sans mb-6">
              {clientStep === 'EMAIL' &&
                'Enter your registered email address to receive a secure one-time verification code.'}
              {clientStep === 'OTP_VERIFY' &&
                `Enter the 6-digit code sent to ${clientEmail}`}
              {clientStep === 'ACCOUNT_SELECT' &&
                `Multiple portfolios found under ${clientEmail}. Select yours to proceed:`}
              {clientStep === 'PAN_VERIFY' &&
                `Enter the PAN card number associated with ${selectedAccount?.name || 'your profile'}`}
            </p>

            {/* Error Message */}
            {error && (
              <div className="mb-5 p-3.5 bg-red-50 border border-red-200 text-red-700 rounded-xl text-xs flex gap-2 items-start text-left font-sans animate-in fade-in slide-in-from-top-2">
                <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            {/* Success Message */}
            {clientSuccessMsg && (
              <div className="mb-5 p-3.5 bg-emerald-50 border border-emerald-200 text-emerald-700 rounded-xl text-xs flex gap-2 items-start text-left font-sans animate-in fade-in slide-in-from-top-2">
                <span className="font-bold shrink-0 mt-0.5">✓</span>
                <span>{clientSuccessMsg}</span>
              </div>
            )}

            {clientStep === 'EMAIL' && (
              <>
                <form onSubmit={handleClientSendOtp} className="space-y-4">
                  <div>
                    <label className="block text-[11px] font-mono uppercase tracking-wider text-muted-foreground mb-1.5">
                      Registered Email Address
                    </label>
                    <div className="relative">
                      <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                      <input
                        type="email"
                        required
                        placeholder="e.g. client@example.com"
                        value={clientEmail}
                        onChange={(e) => setClientEmail(e.target.value)}
                        className="w-full pl-10 pr-4 py-3 text-sm bg-white/40 border border-white/20 rounded-xl text-foreground placeholder-slate-500 focus:outline-none focus:border-primary focus:bg-white/60 font-sans transition-all"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full mt-4 py-3.5 rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground font-bold text-xs flex items-center justify-center gap-2 transition duration-200 cursor-pointer disabled:opacity-50"
                  >
                    {loading ? 'Sending Code...' : 'Send Verification Code'}
                  </button>
                </form>

                <div className="relative my-6 flex items-center justify-center">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-white/20"></div>
                  </div>
                  <span className="relative z-10 px-3 bg-white/50 backdrop-blur-md text-[10px] font-mono text-muted-foreground uppercase tracking-widest rounded-full">
                    Or Continue With
                  </span>
                </div>

                {/* Google OAuth Button Container */}
                <button
                  type="button"
                  onClick={handleGoogleSignIn}
                  disabled={loading}
                  className="w-full py-3 px-4 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 font-semibold text-xs rounded-full flex items-center justify-center gap-3 transition-all duration-200 shadow-sm cursor-pointer disabled:opacity-50"
                >
                  <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
                    <path
                      fill="#4285F4"
                      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                    />
                    <path
                      fill="#EA4335"
                      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                    />
                  </svg>
                  <span>Sign in with Google</span>
                </button>
              </>
            )}

            {clientStep === 'OTP_VERIFY' && (
              <form onSubmit={handleClientVerifyOtp} className="space-y-4">
                <div>
                  <label className="block text-[11px] font-mono uppercase tracking-wider text-muted-foreground mb-1.5 text-center">
                    6-Digit Verification Code
                  </label>
                  <input
                    type="text"
                    maxLength={6}
                    required
                    placeholder="000000"
                    value={clientOtp}
                    onChange={(e) =>
                      setClientOtp(e.target.value.replace(/\D/g, ''))
                    }
                    className="w-full tracking-[1.5em] text-center py-3.5 text-lg bg-white/40 border border-white/20 rounded-xl text-foreground placeholder-slate-500 focus:outline-none focus:border-primary focus:bg-white/60 font-mono transition-all"
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full mt-4 py-3.5 rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground font-bold text-xs flex items-center justify-center gap-2 transition duration-200 cursor-pointer disabled:opacity-50"
                >
                  {loading ? 'Verifying...' : 'Verify Code'}
                </button>

                <div className="text-center mt-4">
                  <button
                    type="button"
                    onClick={() => {
                      setClientStep('EMAIL');
                      setError(null);
                      setClientSuccessMsg('');
                      setClientOtp('');
                    }}
                    className="text-xs text-neutral-600 hover:text-primary font-semibold font-sans cursor-pointer"
                  >
                    &larr; Use a different email
                  </button>
                </div>
              </form>
            )}

            {clientStep === 'ACCOUNT_SELECT' && (
              <div className="space-y-4">
                <div className="space-y-2.5 max-h-[220px] overflow-y-auto pr-1">
                  {clientAccounts.map((acc) => (
                    <button
                      key={acc.id}
                      onClick={() => {
                        setSelectedAccount(acc);
                        setClientStep('PAN_VERIFY');
                        setError(null);
                      }}
                      className="w-full text-left p-4 rounded-2xl border border-white/20 bg-white/40 hover:bg-white/60 hover:border-primary/20 hover:shadow-sm transition-all duration-200 cursor-pointer flex items-center gap-3.5 group text-left"
                    >
                      <div className="w-10 h-10 rounded-xl bg-white/60 border border-white/40 flex items-center justify-center text-primary group-hover:border-primary/20 transition-all shrink-0">
                        <User className="w-5 h-5 stroke-[1.5]" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="font-semibold text-sm text-neutral-900 group-hover:text-primary transition-colors leading-tight truncate">
                          {acc.name}
                        </div>
                        <div className="text-[10px] text-neutral-500 font-mono tracking-wider mt-0.5">
                          PAN: {acc.panMasked}
                        </div>
                      </div>
                    </button>
                  ))}
                </div>

                <div className="text-center mt-4 border-t border-white/10 pt-4">
                  <button
                    type="button"
                    onClick={() => {
                      setClientStep('EMAIL');
                      setError(null);
                      setClientSuccessMsg('');
                      setClientOtp('');
                      setClientAccounts([]);
                    }}
                    className="text-xs text-neutral-600 hover:text-primary font-semibold font-sans cursor-pointer"
                  >
                    &larr; Use a different email
                  </button>
                </div>
              </div>
            )}

            {clientStep === 'PAN_VERIFY' && (
              <form onSubmit={handleClientPanVerify} className="space-y-4">
                <div>
                  <label className="block text-[11px] font-mono uppercase tracking-wider text-muted-foreground mb-1.5">
                    PAN Card Number
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <input
                      type="text"
                      maxLength={10}
                      required
                      placeholder="e.g. ABCDE1234F"
                      value={enteredPan}
                      onChange={(e) =>
                        setEnteredPan(e.target.value.toUpperCase())
                      }
                      className="w-full pl-10 pr-4 py-3 text-sm bg-white/40 border border-white/20 rounded-xl text-foreground placeholder-slate-500 focus:outline-none focus:border-primary focus:bg-white/60 font-mono tracking-wider transition-all"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full mt-4 py-3.5 rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground font-bold text-xs flex items-center justify-center gap-2 transition duration-200 cursor-pointer disabled:opacity-50"
                >
                  {loading ? 'Verifying...' : 'Verify & Sign In'}
                </button>

                <div className="flex justify-between items-center mt-4 border-t border-white/10 pt-4">
                  <button
                    type="button"
                    onClick={() => {
                      setClientStep('ACCOUNT_SELECT');
                      setError(null);
                      setEnteredPan('');
                    }}
                    className="text-xs text-neutral-600 hover:text-primary font-semibold font-sans cursor-pointer"
                  >
                    &larr; Back to Profiles
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setClientStep('EMAIL');
                      setError(null);
                      setClientSuccessMsg('');
                      setClientOtp('');
                      setClientAccounts([]);
                      setEnteredPan('');
                    }}
                    className="text-xs text-neutral-600 hover:text-primary font-semibold font-sans cursor-pointer"
                  >
                    Use different email
                  </button>
                </div>
              </form>
            )}
          </div>
        )}
      </div>
    </main>
  );
}
