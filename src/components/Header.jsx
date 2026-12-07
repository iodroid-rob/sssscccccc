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
    <header className="bg-[#F7F6F2]/90 backdrop-blur-md border-b border-stone-200 sticky top-0 z-40 no-print">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-14 sm:h-16 gap-2">
          {/* Logo & Brand */}
          <div className="flex items-center gap-2.5 sm:gap-3 flex-shrink-0 min-w-0">
            <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg bg-stone-900 flex items-center justify-center text-stone-50 flex-shrink-0">
              <FileText className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <span className="font-editorial font-bold text-lg sm:text-xl text-stone-900 tracking-tight flex items-center gap-2">
                ExamCraft
                <span className="hidden sm:inline-block font-sans text-[10px] uppercase font-semibold tracking-widest px-1.5 py-0.5 rounded bg-stone-200/70 text-stone-700">
                  Studio
                </span>
              </span>
            </div>
          </div>

          {/* Center Mode Switcher (Desktop) */}
          <div className="hidden lg:flex items-center bg-stone-200/70 p-1 rounded-lg border border-stone-200">
            <button
              type="button"
              onClick={() => setActiveMode('manual')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-all ${
                activeMode === 'manual'
                  ? 'bg-white text-stone-900 shadow-2xs'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              <FileText className="w-3.5 h-3.5" />
              <span>Paper Builder</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveMode('ai')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-all ${
                activeMode === 'ai'
                  ? 'bg-white text-stone-900 shadow-2xs'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>AI Generator</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveMode('classrooms')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-all ${
                activeMode === 'classrooms'
                  ? 'bg-white text-stone-900 shadow-2xs'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              <Users className="w-3.5 h-3.5" />
              <span>Classrooms</span>
            </button>
          </div>

          {/* Quick Actions & Config */}
          <div className="flex items-center gap-1.5 flex-shrink-0">
            <button
              type="button"
              onClick={onOpenLicenseModal}
              className="flex items-center gap-1.5 px-2.5 py-1.5 min-h-[34px] text-xs font-medium rounded-lg bg-white text-stone-700 border border-stone-200 hover:border-stone-300 hover:text-stone-900 transition"
              title="School License & Security"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-700" />
              <span className="hidden sm:inline">License</span>
            </button>

            <button
              type="button"
              onClick={onOpenKeyModal}
              className="flex items-center gap-1.5 px-2.5 py-1.5 min-h-[34px] text-xs font-medium rounded-lg bg-white text-stone-700 border border-stone-200 hover:border-stone-300 hover:text-stone-900 transition"
              title="Select AI Engine & Model"
            >
              <Zap className="w-3.5 h-3.5 text-stone-600" />
              <span className="font-semibold">
                {currentProvider === PROVIDERS.GROQ ? 'Groq' : 'Gemini'}
              </span>
            </button>

            <button
              type="button"
              onClick={onLoadSample}
              className="hidden sm:flex items-center gap-1 px-2.5 py-1.5 min-h-[34px] text-xs font-medium rounded-lg text-stone-700 bg-white hover:bg-stone-50 border border-stone-200 transition"
              title="Load Class 10 Science Sample"
            >
              <span>Sample</span>
            </button>

            <button
              type="button"
              onClick={onReset}
              className="flex items-center justify-center p-2 min-h-[34px] min-w-[34px] text-xs rounded-lg text-stone-500 hover:text-stone-900 hover:bg-stone-200/60 transition"
              title="Reset paper"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>

            {onLogout && (
              <button
                type="button"
                onClick={onLogout}
                className="flex items-center gap-1 px-2.5 py-1.5 min-h-[34px] text-xs font-medium rounded-lg text-stone-700 bg-white hover:bg-stone-50 border border-stone-200 transition"
                title={lmsUser ? `Logged in as ${lmsUser.fullName || lmsUser.username}` : 'Log Out'}
              >
                <LogOut className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Log out</span>
              </button>
            )}
          </div>
        </div>

        {/* Mobile / Tablet Mode Switcher Bar */}
        <div className="lg:hidden pb-2.5 pt-0.5">
          <div className="grid grid-cols-3 gap-1 bg-stone-200/70 p-1 rounded-lg border border-stone-200">
            <button
              type="button"
              onClick={() => setActiveMode('ai')}
              className={`flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-md text-xs font-semibold transition-all ${
                activeMode === 'ai'
                  ? 'bg-white text-stone-900 shadow-2xs'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5 flex-shrink-0" />
              <span className="truncate">AI Studio</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveMode('manual')}
              className={`flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-md text-xs font-semibold transition-all ${
                activeMode === 'manual'
                  ? 'bg-white text-stone-900 shadow-2xs'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              <FileText className="w-3.5 h-3.5 flex-shrink-0" />
              <span className="truncate">Builder</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveMode('classrooms')}
              className={`flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-md text-xs font-semibold transition-all ${
                activeMode === 'classrooms'
                  ? 'bg-white text-stone-900 shadow-2xs'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              <Users className="w-3.5 h-3.5 flex-shrink-0" />
              <span className="truncate">Classrooms</span>
            </button>
          </div>
        </div>

        {/* Step Progression Bar: Visible in Standard Manual Creator */}
        {activeMode === 'manual' && (
          <div className="py-2 border-t border-stone-200 overflow-x-auto touch-scroll scrollbar-none">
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
                    className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-xs font-medium transition-all ${
                      isActive
                        ? 'bg-stone-900 text-stone-50 font-semibold'
                        : isPassed
                        ? 'text-stone-900 bg-stone-200/70 hover:bg-stone-200'
                        : 'text-stone-500 hover:text-stone-900 hover:bg-stone-100'
                    }`}
                  >
                    <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[11px] font-bold ${
                      isActive ? 'bg-stone-700 text-white' : isPassed ? 'bg-stone-300 text-stone-900' : 'bg-stone-200 text-stone-600'
                    }`}>
                      {s.num}
                    </span>
                    <Icon className="w-3.5 h-3.5" />
                    <span>{s.label}</span>
                    {idx < steps.length - 1 && (
                      <span className="text-stone-300 ml-2 font-normal">/</span>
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
