'use client';

import { useState, useEffect } from 'react';
import {
  User,
  Lock,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Eye,
  EyeOff,
  Save,
  KeyRound,
  Mail,
  Phone,
  Calendar,
} from 'lucide-react';
import { csrfFetch, safeJson } from '@/lib/csrf';
import { cn } from '@/lib/utils';

interface AdminProfile {
  id: string;
  name: string | null;
  email: string;
  phone: string | null;
  role: string;
  createdAt: string;
  hasPassword: boolean;
}

export function SettingsTab() {
  const [profile, setProfile] = useState<AdminProfile | null>(null);
  const [loadingProfile, setLoadingProfile] = useState(true);
  const [profileError, setProfileError] = useState<string | null>(null);

  // Profile form state
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileFeedback, setProfileFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // Password form state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);
  const [passwordFeedback, setPasswordFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  useEffect(() => {
    let mounted = true;
    const fetchProfile = async () => {
      setLoadingProfile(true);
      setProfileError(null);
      try {
        const res = await csrfFetch('/api/admin/settings/profile', { method: 'GET' });
        const json = await safeJson<{ success: boolean; data?: AdminProfile; error?: string }>(res);
        if (!res.ok || !json?.success || !json.data) {
          throw new Error(json?.error || 'Failed to load admin profile');
        }
        if (mounted) {
          setProfile(json.data);
          setName(json.data.name || '');
          setEmail(json.data.email || '');
          setPhone(json.data.phone || '');
        }
      } catch (err: unknown) {
        if (mounted) {
          setProfileError(err instanceof Error ? err.message : 'Failed to load admin profile');
        }
      } finally {
        if (mounted) setLoadingProfile(false);
      }
    };
    fetchProfile();
    return () => {
      mounted = false;
    };
  }, []);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileFeedback(null);

    if (!name.trim()) {
      setProfileFeedback({ type: 'error', message: 'Name is required.' });
      return;
    }
    if (!email.trim()) {
      setProfileFeedback({ type: 'error', message: 'Email is required.' });
      return;
    }

    setSavingProfile(true);
    try {
      const res = await csrfFetch('/api/admin/settings/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          phone: phone.trim() || null,
        }),
      });
      const json = await safeJson<{ success: boolean; data?: AdminProfile; error?: string }>(res);
      if (!res.ok || !json?.success || !json.data) {
        throw new Error(json?.error || 'Failed to update profile');
      }
      setProfile(json.data);
      setName(json.data.name || '');
      setEmail(json.data.email || '');
      setPhone(json.data.phone || '');
      setProfileFeedback({ type: 'success', message: 'Profile updated successfully.' });
    } catch (err: unknown) {
      setProfileFeedback({
        type: 'error',
        message: err instanceof Error ? err.message : 'Failed to update profile',
      });
    } finally {
      setSavingProfile(false);
    }
  };

  const passwordRules = {
    minLength: newPassword.length >= 8,
    hasUpper: /[A-Z]/.test(newPassword),
    hasNumber: /[0-9]/.test(newPassword),
    matches: newPassword.length > 0 && newPassword === confirmPassword,
  };

  const canSubmitPassword =
    (!profile?.hasPassword || currentPassword.length > 0) &&
    passwordRules.minLength &&
    passwordRules.hasUpper &&
    passwordRules.hasNumber &&
    passwordRules.matches;

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordFeedback(null);

    if (!canSubmitPassword) {
      setPasswordFeedback({ type: 'error', message: 'Please satisfy all password requirements.' });
      return;
    }

    setSavingPassword(true);
    try {
      const res = await csrfFetch('/api/admin/settings/password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          currentPassword: profile?.hasPassword ? currentPassword : undefined,
          newPassword,
        }),
      });
      const json = await safeJson<{ success: boolean; data?: { message: string }; error?: string }>(res);
      if (!res.ok || !json?.success) {
        throw new Error(json?.error || 'Failed to update password');
      }
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setProfile((prev) => (prev ? { ...prev, hasPassword: true } : prev));
      setPasswordFeedback({ type: 'success', message: 'Password updated successfully.' });
    } catch (err: unknown) {
      setPasswordFeedback({
        type: 'error',
        message: err instanceof Error ? err.message : 'Failed to update password',
      });
    } finally {
      setSavingPassword(false);
    }
  };

  if (loadingProfile) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold font-clash text-neutral-900">Settings</h1>
          <p className="text-neutral-500 mt-1">Manage your admin profile and security settings</p>
        </div>
        <div className="bg-white border border-neutral-200 rounded-2xl p-12 flex items-center justify-center">
          <Loader2 className="w-6 h-6 animate-spin text-neutral-500 mr-2" />
          <span className="text-sm text-neutral-500">Loading settings...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold font-clash text-neutral-900">Settings</h1>
          <p className="text-neutral-500 mt-1">Manage your admin profile and security credentials</p>
        </div>
        {profile && (
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-neutral-900 text-white text-xs font-semibold self-start">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Role: {profile.role}</span>
          </div>
        )}
      </div>

      {profileError && (
        <div className="bg-red-50 border border-red-200 text-red-700 rounded-2xl p-4 flex items-center gap-3 text-sm">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <span>{profileError}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Admin Profile Card */}
        <form onSubmit={handleSaveProfile} className="bg-white border border-neutral-200 rounded-2xl p-6 space-y-5">
          <div className="flex items-center gap-3 pb-4 border-b border-neutral-100">
            <div className="w-10 h-10 rounded-xl bg-neutral-900 text-white flex items-center justify-center">
              <User className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold font-clash text-neutral-900">Admin Profile</h2>
              <p className="text-xs text-neutral-500">Update your display name, email, and contact number</p>
            </div>
          </div>

          {profileFeedback && (
            <div
              className={cn(
                'rounded-xl p-3 flex items-center gap-2.5 text-xs font-medium border',
                profileFeedback.type === 'success'
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                  : 'bg-red-50 border-red-200 text-red-700'
              )}
            >
              {profileFeedback.type === 'success' ? (
                <CheckCircle2 className="w-4 h-4 shrink-0" />
              ) : (
                <AlertCircle className="w-4 h-4 shrink-0" />
              )}
              <span>{profileFeedback.message}</span>
            </div>
          )}

          <div className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-neutral-700 mb-1.5">Full Name</label>
              <div className="relative">
                <User className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Admin Name"
                  className="w-full pl-10 pr-4 py-2.5 text-sm border border-neutral-200 rounded-xl bg-white focus:outline-none focus:ring-1 focus:ring-neutral-900 text-neutral-900"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-neutral-700 mb-1.5">Email Address</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@finanalysis.com"
                  className="w-full pl-10 pr-4 py-2.5 text-sm border border-neutral-200 rounded-xl bg-white focus:outline-none focus:ring-1 focus:ring-neutral-900 text-neutral-900"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-neutral-700 mb-1.5">Phone Number</label>
              <div className="relative">
                <Phone className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 98765 43210"
                  className="w-full pl-10 pr-4 py-2.5 text-sm border border-neutral-200 rounded-xl bg-white focus:outline-none focus:ring-1 focus:ring-neutral-900 text-neutral-900"
                />
              </div>
            </div>

            {profile?.createdAt && (
              <div className="flex items-center gap-2 text-xs text-neutral-500 pt-1">
                <Calendar className="w-3.5 h-3.5" />
                <span>
                  Account created on{' '}
                  {new Date(profile.createdAt).toLocaleDateString(undefined, {
                    year: 'numeric',
                    month: 'short',
                    day: 'numeric',
                  })}
                </span>
              </div>
            )}
          </div>

          <div className="pt-2 flex justify-end">
            <button
              type="submit"
              disabled={savingProfile}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-neutral-900 text-white rounded-xl text-sm font-semibold hover:bg-neutral-800 transition disabled:opacity-50 cursor-pointer"
            >
              {savingProfile ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              <span>{savingProfile ? 'Saving...' : 'Save Profile'}</span>
            </button>
          </div>
        </form>

        {/* Security & Password Card */}
        <form onSubmit={handleUpdatePassword} className="bg-white border border-neutral-200 rounded-2xl p-6 space-y-5">
          <div className="flex items-center gap-3 pb-4 border-b border-neutral-100">
            <div className="w-10 h-10 rounded-xl bg-neutral-900 text-white flex items-center justify-center">
              <Lock className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold font-clash text-neutral-900">Security &amp; Password</h2>
              <p className="text-xs text-neutral-500">
                {profile?.hasPassword
                  ? 'Change your administrator login password'
                  : 'Set a password for your administrator account'}
              </p>
            </div>
          </div>

          {passwordFeedback && (
            <div
              className={cn(
                'rounded-xl p-3 flex items-center gap-2.5 text-xs font-medium border',
                passwordFeedback.type === 'success'
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                  : 'bg-red-50 border-red-200 text-red-700'
              )}
            >
              {passwordFeedback.type === 'success' ? (
                <CheckCircle2 className="w-4 h-4 shrink-0" />
              ) : (
                <AlertCircle className="w-4 h-4 shrink-0" />
              )}
              <span>{passwordFeedback.message}</span>
            </div>
          )}

          <div className="space-y-4">
            {profile?.hasPassword && (
              <div>
                <label className="block text-xs font-semibold text-neutral-700 mb-1.5">Current Password</label>
                <div className="relative">
                  <KeyRound className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type={showCurrentPassword ? 'text' : 'password'}
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    placeholder="Enter current password"
                    className="w-full pl-10 pr-10 py-2.5 text-sm border border-neutral-200 rounded-xl bg-white focus:outline-none focus:ring-1 focus:ring-neutral-900 text-neutral-900"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-700 cursor-pointer"
                    aria-label={showCurrentPassword ? 'Hide current password' : 'Show current password'}
                  >
                    {showCurrentPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-neutral-700 mb-1.5">New Password</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type={showNewPassword ? 'text' : 'password'}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Enter new password"
                  className="w-full pl-10 pr-10 py-2.5 text-sm border border-neutral-200 rounded-xl bg-white focus:outline-none focus:ring-1 focus:ring-neutral-900 text-neutral-900"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowNewPassword(!showNewPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-700 cursor-pointer"
                  aria-label={showNewPassword ? 'Hide new password' : 'Show new password'}
                >
                  {showNewPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-neutral-700 mb-1.5">Confirm New Password</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type={showConfirmPassword ? 'text' : 'password'}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter new password"
                  className="w-full pl-10 pr-10 py-2.5 text-sm border border-neutral-200 rounded-xl bg-white focus:outline-none focus:ring-1 focus:ring-neutral-900 text-neutral-900"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-700 cursor-pointer"
                  aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                >
                  {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Password strength rules */}
            <div className="bg-neutral-50 border border-neutral-200 rounded-xl p-3 space-y-1.5 text-xs">
              <p className="font-semibold text-neutral-700 mb-1">Password requirements:</p>
              <p className={cn('flex items-center gap-1.5', passwordRules.minLength ? 'text-emerald-700' : 'text-neutral-500')}>
                <CheckCircle2 className="w-3.5 h-3.5" /> At least 8 characters
              </p>
              <p className={cn('flex items-center gap-1.5', passwordRules.hasUpper ? 'text-emerald-700' : 'text-neutral-500')}>
                <CheckCircle2 className="w-3.5 h-3.5" /> At least one uppercase letter (A-Z)
              </p>
              <p className={cn('flex items-center gap-1.5', passwordRules.hasNumber ? 'text-emerald-700' : 'text-neutral-500')}>
                <CheckCircle2 className="w-3.5 h-3.5" /> At least one number (0-9)
              </p>
              <p className={cn('flex items-center gap-1.5', passwordRules.matches ? 'text-emerald-700' : 'text-neutral-500')}>
                <CheckCircle2 className="w-3.5 h-3.5" /> Passwords match
              </p>
            </div>
          </div>

          <div className="pt-2 flex justify-end">
            <button
              type="submit"
              disabled={savingPassword || !canSubmitPassword}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-neutral-900 text-white rounded-xl text-sm font-semibold hover:bg-neutral-800 transition disabled:opacity-50 cursor-pointer"
            >
              {savingPassword ? <Loader2 className="w-4 h-4 animate-spin" /> : <KeyRound className="w-4 h-4" />}
              <span>{savingPassword ? 'Updating...' : 'Update Password'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default SettingsTab;
