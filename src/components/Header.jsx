import React from 'react';
import { 
  FileText, 
  BookOpen, 
  ListChecks, 
  Database, 
  Eye, 
  RotateCcw,
  Sparkles,
  Zap,
  ShieldCheck,
  Users,
  LogOut
} from 'lucide-react';
import { getStoredProvider, PROVIDERS } from '../services/aiService';

export default function Header({ 
  activeMode,
  setActiveMode,
  currentStep, 
  setCurrentStep, 
  onReset, 
  onLoadSample,
  onOpenKeyModal,
  _apiKeyActive,
  onOpenLicenseModal,
  lmsUser,
  onLogout
}) {
  const steps = [
    { num: 1, label: 'Exam & School', icon: FileText },
    { num: 2, label: 'Books & Chapters', icon: BookOpen },
    { num: 3, label: 'Question Types', icon: ListChecks },
    { num: 4, label: 'Question Bank', icon: Database },
    { num: 5, label: 'Paper & Finalize', icon: Eye },
  ];

  const currentProvider = getStoredProvider();

  return (
    <header className="bg-white/90 backdrop-blur-md border-b border-slate-200/80 sticky top-0 z-40 shadow-xs no-print">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-14 sm:h-16 gap-2">
          {/* Logo & Brand */}
          <div className="flex items-center gap-2.5 sm:gap-3 flex-shrink-0 min-w-0">
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-tr from-indigo-600 via-indigo-600 to-violet-600 flex items-center justify-center text-white shadow-md shadow-indigo-200/70 flex-shrink-0">
              <FileText className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
            <div className="min-w-0">
              <span className="font-extrabold text-base sm:text-lg text-slate-900 tracking-tight flex items-center gap-1.5">
                ExamCraft
                <span className="hidden sm:inline-block text-[10px] uppercase font-bold tracking-widest px-1.5 py-0.5 rounded-md bg-indigo-50 text-indigo-700 border border-indigo-200/80">
                  Teacher Studio
                </span>
              </span>
              <p className="hidden md:block text-xs text-slate-500 font-medium truncate">
                Question Paper &amp; Answer Booklet Creator
              </p>
            </div>
          </div>

          {/* Center Mode Switcher (Desktop) */}
          <div className="hidden lg:flex items-center bg-slate-100/90 p-1 rounded-xl border border-slate-200/80">
            <button
              type="button"
              onClick={() => setActiveMode('manual')}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all ${
                activeMode === 'manual'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <FileText className="w-3.5 h-3.5 text-indigo-600" />
              <span>Standard Paper Creator</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveMode('ai')}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all ${
                activeMode === 'ai'
                  ? 'bg-gradient-to-r from-amber-500 via-orange-500 to-purple-600 text-white shadow-xs'
                  : 'text-slate-700 hover:text-purple-700'
              }`}
            >
              <Sparkles className={`w-3.5 h-3.5 ${activeMode === 'ai' ? 'text-amber-200' : 'text-amber-500'}`} />
              <span>Generate by AI</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveMode('classrooms')}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all ${
                activeMode === 'classrooms'
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'text-slate-700 hover:text-indigo-700'
              }`}
            >
              <Users className="w-3.5 h-3.5" />
              <span>Classrooms</span>
            </button>
          </div>

          {/* Quick Actions & AI Config */}
          <div className="flex items-center gap-1.5 sm:gap-2 flex-shrink-0">
            {/* School License & Enterprise Security Shield */}
            <button
              type="button"
              onClick={onOpenLicenseModal}
              className="flex items-center gap-1.5 px-2 sm:px-2.5 py-1.5 min-h-[36px] text-xs font-semibold rounded-xl bg-emerald-50 text-emerald-900 border border-emerald-200 hover:bg-emerald-100 transition shadow-2xs"
              title="School Tenant License & Enterprise Threat Shield"
            >
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
              <span className="hidden sm:inline font-bold text-emerald-800">Shield</span>
            </button>

            {/* AI Engine & Model Selector */}
            <button
              type="button"
              onClick={onOpenKeyModal}
              className="flex items-center gap-1.5 px-2.5 py-1.5 min-h-[36px] text-xs font-semibold rounded-xl bg-indigo-50 text-indigo-950 border border-indigo-200 hover:bg-indigo-100 transition shadow-2xs"
              title="Select AI Engine & Model (Groq / Gemini with Auto-Fallback)"
            >
              <Zap className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
              <span className="hidden md:inline font-bold">
                {currentProvider === PROVIDERS.GROQ ? 'Groq ⚡ Llama' : 'Gemini ✦ Flash'}
              </span>
              <span className="md:hidden font-bold">
                {currentProvider === PROVIDERS.GROQ ? 'Groq' : 'Gemini'}
              </span>
            </button>

            <button
              type="button"
              onClick={onLoadSample}
              className="hidden sm:flex items-center gap-1 px-2.5 py-1.5 min-h-[36px] text-xs font-semibold rounded-xl text-indigo-700 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 transition"
              title="Preload Class 10 Science Sample Exam"
            >
              <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
              <span>Sample</span>
            </button>

            <button
              type="button"
              onClick={onReset}
              className="flex items-center justify-center p-2 min-h-[36px] min-w-[36px] text-xs font-medium rounded-xl text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition"
              title="Reset data"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>

            {onLogout && (
              <button
                type="button"
                onClick={onLogout}
                className="flex items-center gap-1 px-2.5 py-1.5 min-h-[36px] text-xs font-semibold rounded-xl text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 transition"
                title={lmsUser ? `Logged in as ${lmsUser.fullName || lmsUser.username}` : 'Log Out'}
              >
                <LogOut className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Log Out</span>
              </button>
            )}
          </div>
        </div>

        {/* Mobile / Tablet Dedicated Mode Switcher Bar */}
        <div className="lg:hidden pb-2.5 pt-0.5">
          <div className="grid grid-cols-3 gap-1 bg-slate-100/90 p-1 rounded-xl border border-slate-200/80">
            <button
              type="button"
              onClick={() => setActiveMode('ai')}
              className={`flex items-center justify-center gap-1.5 py-2 px-2 rounded-lg text-xs font-bold transition-all ${
                activeMode === 'ai'
                  ? 'bg-gradient-to-r from-amber-500 to-purple-600 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5 flex-shrink-0" />
              <span className="truncate">AI Studio</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveMode('manual')}
              className={`flex items-center justify-center gap-1.5 py-2 px-2 rounded-lg text-xs font-bold transition-all ${
                activeMode === 'manual'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <FileText className="w-3.5 h-3.5 text-indigo-600 flex-shrink-0" />
              <span className="truncate">Manual</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveMode('classrooms')}
              className={`flex items-center justify-center gap-1.5 py-2 px-2 rounded-lg text-xs font-bold transition-all ${
                activeMode === 'classrooms'
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Users className="w-3.5 h-3.5 flex-shrink-0" />
              <span className="truncate">Classrooms</span>
            </button>
          </div>
        </div>

        {/* Step Progression Bar: Visible in Standard Manual Creator */}
        {activeMode === 'manual' && (
          <div className="py-2 border-t border-slate-100 overflow-x-auto touch-scroll scrollbar-none">
            <nav className="flex items-center justify-between min-w-[560px] px-1">
              {steps.map((s, idx) => {
                const Icon = s.icon;
                const isActive = currentStep === s.num;
                const isPassed = currentStep > s.num;

                return (
                  <button
                    key={s.num}
                    type="button"
                    onClick={() => setCurrentStep(s.num)}
                    className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                      isActive
                        ? 'bg-indigo-600 text-white shadow-xs font-semibold'
                        : isPassed
                        ? 'text-indigo-900 bg-indigo-50/70 hover:bg-indigo-100'
                        : 'text-slate-400 hover:text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[11px] font-bold ${
                      isActive ? 'bg-white text-indigo-700' : isPassed ? 'bg-indigo-200 text-indigo-800' : 'bg-slate-200 text-slate-500'
                    }`}>
                      {s.num}
                    </span>
                    <Icon className="w-3.5 h-3.5" />
                    <span>{s.label}</span>
                    {idx < steps.length - 1 && (
                      <span className="text-slate-300 ml-2 font-normal">›</span>
                    )}
                  </button>
                );
              })}
            </nav>
          </div>
        )}
      </div>
    </header>
  );
}
