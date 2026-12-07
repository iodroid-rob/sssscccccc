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
    <div className="min-h-screen bg-[#F7F6F2] text-stone-900 flex flex-col items-center justify-center p-4 sm:p-6">
      {/* Editorial Brand Header */}
      <div className="text-center mb-6 sm:mb-8 space-y-2 max-w-md">
        <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-stone-500">
          <BookOpen className="w-3.5 h-3.5 text-stone-700" />
          <span>ExamCraft Assessment Studio</span>
        </div>
        <h1 className="font-editorial text-3xl sm:text-4xl font-semibold text-stone-900 tracking-tight">
          {!org ? 'Select your institution' : 'Sign in to your portal'}
        </h1>
        <p className="text-xs sm:text-sm text-stone-600 leading-relaxed">
          {!org
            ? 'Enter your school or institute license key to open its dedicated workspace.'
            : 'Access the Teacher Studio to author papers and manage classrooms, or the Student Portal to take assigned tests.'}
        </p>
      </div>

      {/* Main Card */}
      <div className="w-full max-w-lg bg-white rounded-xl shadow-xs border border-stone-200 overflow-hidden">
        {!org ? (
          /* ================= LAYER 1: ORGANISATION LICENSE ================= */
          <div className="p-5 sm:p-8 space-y-6">
            <div className="flex items-center gap-3 pb-4 border-b border-stone-200">
              <div className="w-10 h-10 rounded-lg bg-stone-100 border border-stone-200 flex items-center justify-center text-stone-700">
                <Building2 className="w-5 h-5" />
              </div>
              <div>
                <h2 className="font-semibold text-base text-stone-900">Institution License</h2>
                <p className="text-xs text-stone-500">Verify your organisation key to continue</p>
              </div>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleVerifyOrg();
              }}
              className="space-y-3"
            >
              <label className="block text-[11px] font-semibold text-stone-600 uppercase tracking-wider">
                Organisation License Key
              </label>
              <div className="flex flex-col sm:flex-row gap-2.5">
                <div className="relative flex-1">
                  <KeyRound className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={licenseInput}
                    onChange={(e) => setLicenseInput(e.target.value)}
                    placeholder="e.g. SCH-DPS-2026-X9A"
                    className="w-full pl-10 pr-3.5 py-2.5 border border-stone-300 rounded-lg text-base sm:text-sm font-mono font-medium bg-white focus:border-stone-900 outline-none"
                  />
                </div>
                <button
                  type="submit"
                  disabled={orgLoading}
                  className="px-5 py-2.5 bg-stone-900 hover:bg-stone-800 disabled:opacity-60 text-stone-50 rounded-lg text-sm font-semibold flex items-center justify-center gap-2 transition"
                >
                  {orgLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <ArrowRight className="w-4 h-4" />}
                  <span>Continue</span>
                </button>
              </div>
              {orgError && (
                <p className="text-xs font-medium text-rose-700 bg-rose-50 border border-rose-200 rounded-lg px-3 py-2">
                  {orgError}
                </p>
              )}
            </form>

            {/* Quick Select Licensed Demo Organisations */}
            <div className="space-y-2.5 pt-3 border-t border-stone-200">
              <p className="text-[11px] font-semibold text-stone-500 uppercase tracking-wider">
                Partner Institutions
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
                    className="text-left p-3 rounded-lg border border-stone-200 hover:border-stone-400 hover:bg-stone-50 transition group"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-xs text-stone-900 truncate">
                        {item.name}
                      </span>
                      <span className="text-[10px] font-medium px-1.5 py-0.5 rounded bg-stone-100 text-stone-600 border border-stone-200 flex-shrink-0">
                        {item.tier}
                      </span>
                    </div>
                    <p className="text-[11px] font-mono text-stone-500 mt-1">{item.token}</p>
                  </button>
                ))}
              </div>
            </div>
          </div>
        ) : (
          /* ================= LAYER 2: TEACHER OR STUDENT LOGIN ================= */
          <div className="p-5 sm:p-8 space-y-5 sm:space-y-6">
            {/* Selected Organisation Banner */}
            <div className="p-3.5 rounded-lg bg-stone-50 border border-stone-200 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <ShieldCheck className="w-4 h-4 text-emerald-700 flex-shrink-0" />
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-stone-900 truncate">{org.name}</p>
                  <p className="text-[11px] text-stone-500 font-mono">
                    {org.token} · {org.tier}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setOrg(null);
                  saveOrgSession(null);
                }}
                className="text-xs font-semibold text-stone-700 hover:text-stone-900 underline underline-offset-2 flex items-center gap-1 flex-shrink-0"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Change</span>
              </button>
            </div>

            {/* Role Picker */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setRole('teacher');
                  setAuthError('');
                }}
                className={`p-3.5 rounded-lg border text-left transition ${
                  role === 'teacher'
                    ? 'border-stone-900 bg-stone-50 ring-1 ring-stone-900'
                    : 'border-stone-200 hover:border-stone-300'
                }`}
              >
                <div className="flex items-center justify-between">
                  <GraduationCap className={`w-5 h-5 ${role === 'teacher' ? 'text-stone-900' : 'text-stone-400'}`} />
                  {role === 'teacher' && <CheckCircle2 className="w-4 h-4 text-stone-900" />}
                </div>
                <p className="font-semibold text-sm text-stone-900 mt-2">Teacher</p>
                <p className="text-[11px] text-stone-500 mt-0.5">Author papers, classrooms &amp; tests</p>
              </button>

              <button
                type="button"
                onClick={() => {
                  setRole('student');
                  setAuthError('');
                }}
                className={`p-3.5 rounded-lg border text-left transition ${
                  role === 'student'
                    ? 'border-stone-900 bg-stone-50 ring-1 ring-stone-900'
                    : 'border-stone-200 hover:border-stone-300'
                }`}
              >
                <div className="flex items-center justify-between">
                  <Users className={`w-5 h-5 ${role === 'student' ? 'text-stone-900' : 'text-stone-400'}`} />
                  {role === 'student' && <CheckCircle2 className="w-4 h-4 text-stone-900" />}
                </div>
                <p className="font-semibold text-sm text-stone-900 mt-2">Student</p>
                <p className="text-[11px] text-stone-500 mt-0.5">Join classrooms &amp; attend tests</p>
              </button>
            </div>

            {/* Login / Register Toggle */}
            <div className="flex bg-stone-100 p-1 rounded-lg border border-stone-200">
              <button
                type="button"
                onClick={() => {
                  setAuthMode('login');
                  setAuthError('');
                }}
                className={`flex-1 py-2 rounded-md text-xs font-semibold transition ${
                  authMode === 'login' ? 'bg-white text-stone-900 shadow-2xs' : 'text-stone-600 hover:text-stone-900'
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
                className={`flex-1 py-2 rounded-md text-xs font-semibold transition ${
                  authMode === 'register' ? 'bg-white text-stone-900 shadow-2xs' : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                Create Account
              </button>
            </div>

            {/* Credentials Form */}
            <form onSubmit={handleAuthSubmit} className="space-y-3.5">
              {authMode === 'register' && (
                <div>
                  <label className="block text-[11px] font-semibold text-stone-600 uppercase tracking-wider mb-1">
                    Full Name
                  </label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder={role === 'teacher' ? 'e.g. Mrs. Anita Sharma' : 'e.g. Rohan Verma'}
                    className="w-full px-3.5 py-2.5 border border-stone-300 rounded-lg text-base sm:text-sm focus:border-stone-900 outline-none"
                  />
                </div>
              )}

              <div>
                <label className="block text-[11px] font-semibold text-stone-600 uppercase tracking-wider mb-1">
                  Username
                </label>
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder={role === 'teacher' ? 'e.g. anita_physics' : 'e.g. rohan_10a'}
                  className="w-full px-3.5 py-2.5 border border-stone-300 rounded-lg text-base sm:text-sm focus:border-stone-900 outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-stone-600 uppercase tracking-wider mb-1">
                  Password
                </label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password"
                  className="w-full px-3.5 py-2.5 border border-stone-300 rounded-lg text-base sm:text-sm focus:border-stone-900 outline-none"
                />
              </div>

              {authError && (
                <p className="text-xs font-medium text-rose-700 bg-rose-50 border border-rose-200 rounded-lg px-3 py-2">
                  {authError}
                </p>
              )}

              <button
                type="submit"
                disabled={authLoading}
                className="w-full py-2.5 bg-stone-900 hover:bg-stone-800 disabled:opacity-60 text-stone-50 rounded-lg text-sm font-semibold flex items-center justify-center gap-2 transition"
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
