import React, { useState } from 'react';
import {
  Building2,
  KeyRound,
  GraduationCap,
  Users,
  ArrowRight,
  ArrowLeft,
  ShieldCheck,
  Loader2,
  CheckCircle2,
  BookOpen
} from 'lucide-react';
import { verifySchoolLicenseOnServer, saveStoredSchoolLicense } from '../services/aiService';
import {
  authenticateLmsUser,
  saveOrgSession
} from '../services/lmsService';

const DEMO_ORGS = [
  { name: 'Delhi Public School (DPS RK Puram)', token: 'SCH-DPS-2026-X9A', tier: 'Enterprise' },
  { name: 'DAV Public School', token: 'SCH-DAV-2026-B4Z', tier: 'Standard' },
  { name: "St. Xavier's Collegiate School", token: 'SCH-STX-2026-M8K', tier: 'Enterprise' },
  { name: 'Kendriya Vidyalaya (KV Sangathan)', token: 'SCH-KV-2026-Q1R', tier: 'Institutional' }
];

export default function LayeredAuthPage({ initialOrg, onAuthenticated }) {
  const [org, setOrg] = useState(initialOrg || null);
  const [licenseInput, setLicenseInput] = useState(initialOrg?.token || '');
  const [orgError, setOrgError] = useState('');
  const [orgLoading, setOrgLoading] = useState(false);

  // Layer 2: Role + Login/Register
  const [role, setRole] = useState('teacher'); // 'teacher' | 'student'
  const [authMode, setAuthMode] = useState('login'); // 'login' | 'register'
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [authError, setAuthError] = useState('');
  const [authLoading, setAuthLoading] = useState(false);

  const handleVerifyOrg = async (tokenToVerify) => {
    const clean = (tokenToVerify || licenseInput).trim();
    if (!clean) {
      setOrgError('Please enter your Organisation License Key.');
      return;
    }
    setOrgError('');
    setOrgLoading(true);
    try {
      const res = await verifySchoolLicenseOnServer(clean);
      if (!res.success || !res.school) {
        throw new Error(res.error || 'Invalid Organisation License Key.');
      }
      const nextOrg = {
        token: res.school.token || clean,
        name: res.school.name,
        tier: res.school.tier,
        validUntil: res.school.validUntil
      };
      saveStoredSchoolLicense(nextOrg.token);
      saveOrgSession(nextOrg);
      setOrg(nextOrg);
    } catch (err) {
      setOrgError(err.message || 'Could not verify organisation license.');
    } finally {
      setOrgLoading(false);
    }
  };

  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    if (!org) return;
    setAuthError('');
    setAuthLoading(true);
    try {
      const user = await authenticateLmsUser({
        mode: authMode,
        orgToken: org.token,
        orgName: org.name,
        role,
        username,
        password,
        fullName
      });
      onAuthenticated({ org, user });
    } catch (err) {
      setAuthError(err.message || 'Authentication failed.');
    } finally {
      setAuthLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-indigo-950 to-slate-900 flex flex-col items-center justify-center p-3.5 sm:p-6 relative overflow-hidden">
      {/* Subtle decorative radial glow */}
      <div className="pointer-events-none absolute -top-24 -left-24 w-72 h-72 rounded-full bg-indigo-500/20 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 -right-24 w-72 h-72 rounded-full bg-purple-500/20 blur-3xl" />
      {/* Brand Header */}
      <div className="text-center mb-6 space-y-2">
        <div className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-white/10 border border-white/15 text-indigo-200 text-xs font-semibold">
          <BookOpen className="w-4 h-4 text-amber-300" />
          <span>ExamCraft • School Assessment &amp; Classroom Platform</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
          {!org ? 'Step 1: Select Your Organisation' : 'Step 2: Sign In to Your Portal'}
        </h1>
        <p className="text-xs sm:text-sm text-indigo-200/80 max-w-md mx-auto">
          {!org
            ? 'Every school or coaching institute operates in its own licensed workspace.'
            : 'Choose Teacher Studio to create classrooms & tests, or Student Portal to attend assigned tests.'}
        </p>
      </div>

      {/* Main Card */}
      <div className="w-full max-w-xl bg-white/95 backdrop-blur-md rounded-2xl sm:rounded-3xl shadow-2xl border border-white/20 overflow-hidden relative z-10">
        {!org ? (
          /* ================= LAYER 1: ORGANISATION LICENSE ================= */
          <div className="p-5 sm:p-8 space-y-5 sm:space-y-6">
            <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
              <div className="w-11 h-11 rounded-2xl bg-indigo-50 border border-indigo-200 flex items-center justify-center text-indigo-600">
                <Building2 className="w-6 h-6" />
              </div>
              <div>
                <h2 className="font-bold text-lg text-slate-900">Organisation License Gate</h2>
                <p className="text-xs text-slate-500">Enter your purchased organisation license key to continue</p>
              </div>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleVerifyOrg();
              }}
              className="space-y-3"
            >
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                Organisation License Key
              </label>
              <div className="flex flex-col sm:flex-row gap-2.5">
                <div className="relative flex-1">
                  <KeyRound className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={licenseInput}
                    onChange={(e) => setLicenseInput(e.target.value)}
                    placeholder="e.g. SCH-DPS-2026-X9A"
                    className="w-full pl-10 pr-3.5 py-2.5 border border-slate-300 rounded-xl text-base sm:text-sm font-mono font-semibold focus:ring-2 focus:ring-indigo-500 outline-none"
                  />
                </div>
                <button
                  type="submit"
                  disabled={orgLoading}
                  className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white rounded-xl text-sm font-bold flex items-center justify-center gap-2 transition shadow-sm"
                >
                  {orgLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <ArrowRight className="w-4 h-4" />}
                  <span>Verify &amp; Continue</span>
                </button>
              </div>
              {orgError && (
                <p className="text-xs font-semibold text-rose-600 bg-rose-50 border border-rose-200 rounded-lg px-3 py-2">
                  {orgError}
                </p>
              )}
            </form>

            {/* Quick Select Licensed Demo Organisations */}
            <div className="space-y-2.5 pt-2 border-t border-slate-100">
              <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                Licensed Partner Organisations (Quick Select)
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {DEMO_ORGS.map((item) => (
                  <button
                    key={item.token}
                    type="button"
                    onClick={() => {
                      setLicenseInput(item.token);
                      handleVerifyOrg(item.token);
                    }}
                    className="text-left p-3 rounded-xl border border-slate-200 hover:border-indigo-400 hover:bg-indigo-50/50 transition group"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-xs text-slate-900 group-hover:text-indigo-700 truncate">
                        {item.name}
                      </span>
                      <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200 flex-shrink-0">
                        {item.tier}
                      </span>
                    </div>
                    <p className="text-[11px] font-mono text-slate-500 mt-1">{item.token}</p>
                  </button>
                ))}
              </div>
            </div>
          </div>
        ) : (
          /* ================= LAYER 2: TEACHER OR STUDENT LOGIN ================= */
          <div className="p-5 sm:p-8 space-y-5 sm:space-y-6">
            {/* Selected Organisation Banner */}
            <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <ShieldCheck className="w-5 h-5 text-emerald-600 flex-shrink-0" />
                <div className="min-w-0">
                  <p className="text-xs font-bold text-emerald-950 truncate">{org.name}</p>
                  <p className="text-[11px] text-emerald-700 font-mono">
                    {org.token} • {org.tier}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setOrg(null);
                  saveOrgSession(null);
                }}
                className="text-xs font-bold text-indigo-700 hover:underline flex items-center gap-1 flex-shrink-0"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Change Org</span>
              </button>
            </div>

            {/* Role Picker */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-3">
              <button
                type="button"
                onClick={() => {
                  setRole('teacher');
                  setAuthError('');
                }}
                className={`p-4 rounded-2xl border-2 text-left transition ${
                  role === 'teacher'
                    ? 'border-indigo-600 bg-indigo-50/70 ring-2 ring-indigo-200'
                    : 'border-slate-200 hover:border-slate-300'
                }`}
              >
                <div className="flex items-center justify-between">
                  <GraduationCap className={`w-6 h-6 ${role === 'teacher' ? 'text-indigo-600' : 'text-slate-500'}`} />
                  {role === 'teacher' && <CheckCircle2 className="w-4 h-4 text-indigo-600" />}
                </div>
                <p className="font-bold text-sm text-slate-900 mt-2">Login as Teacher</p>
                <p className="text-[11px] text-slate-500 mt-0.5">Create classrooms, papers &amp; assign tests</p>
              </button>

              <button
                type="button"
                onClick={() => {
                  setRole('student');
                  setAuthError('');
                }}
                className={`p-4 rounded-2xl border-2 text-left transition ${
                  role === 'student'
                    ? 'border-indigo-600 bg-indigo-50/70 ring-2 ring-indigo-200'
                    : 'border-slate-200 hover:border-slate-300'
                }`}
              >
                <div className="flex items-center justify-between">
                  <Users className={`w-6 h-6 ${role === 'student' ? 'text-indigo-600' : 'text-slate-500'}`} />
                  {role === 'student' && <CheckCircle2 className="w-4 h-4 text-indigo-600" />}
                </div>
                <p className="font-bold text-sm text-slate-900 mt-2">Login as Student</p>
                <p className="text-[11px] text-slate-500 mt-0.5">Join classroom by code &amp; attend tests</p>
              </button>
            </div>

            {/* Login / Register Toggle */}
            <div className="flex bg-slate-100 p-1 rounded-xl">
              <button
                type="button"
                onClick={() => {
                  setAuthMode('login');
                  setAuthError('');
                }}
                className={`flex-1 py-2 rounded-lg text-xs font-bold transition ${
                  authMode === 'login' ? 'bg-white text-indigo-700 shadow-xs' : 'text-slate-600'
                }`}
              >
                Sign In ({role === 'teacher' ? 'Teacher' : 'Student'})
              </button>
              <button
                type="button"
                onClick={() => {
                  setAuthMode('register');
                  setAuthError('');
                }}
                className={`flex-1 py-2 rounded-lg text-xs font-bold transition ${
                  authMode === 'register' ? 'bg-white text-indigo-700 shadow-xs' : 'text-slate-600'
                }`}
              >
                Create New {role === 'teacher' ? 'Teacher' : 'Student'} Account
              </button>
            </div>

            {/* Credentials Form */}
            <form onSubmit={handleAuthSubmit} className="space-y-3.5">
              {authMode === 'register' && (
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Full Name
                  </label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder={role === 'teacher' ? 'e.g. Mrs. Anita Sharma' : 'e.g. Rohan Verma'}
                    className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-base sm:text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Username
                </label>
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder={role === 'teacher' ? 'e.g. anita_physics' : 'e.g. rohan_10a'}
                  className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-base sm:text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Password
                </label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password"
                  className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-base sm:text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                />
              </div>

              {authError && (
                <p className="text-xs font-semibold text-rose-600 bg-rose-50 border border-rose-200 rounded-lg px-3 py-2">
                  {authError}
                </p>
              )}

              <button
                type="submit"
                disabled={authLoading}
                className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white rounded-xl text-sm font-bold flex items-center justify-center gap-2 transition shadow-md"
              >
                {authLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <ArrowRight className="w-4 h-4" />}
                <span>
                  {authMode === 'login'
                    ? `Enter ${role === 'teacher' ? 'Teacher Studio' : 'Student Portal'}`
                    : `Register & Enter ${role === 'teacher' ? 'Teacher Studio' : 'Student Portal'}`}
                </span>
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
