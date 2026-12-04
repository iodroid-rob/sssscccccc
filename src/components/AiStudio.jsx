import React, { useState, useEffect } from 'react';
import { 
  Building2, 
  Image as ImageIcon, 
  Trash2, 
  CheckCircle2, 
  BookOpen, 
  Sliders, 
  Sparkles, 
  Loader2, 
  Zap, 
  Plus, 
  Minus,
  RotateCcw,
  FolderLock,
  Lock,
  Search,
  Clock,
  Languages,
  FolderOpen,
  Copy,
  Layers,
  ClipboardPaste
} from 'lucide-react';
import LogoPickerModal from './LogoPickerModal';
import Step5PreviewPaper from './Step5PreviewPaper';
import PrivateLibrarySection from './PrivateLibrarySection';
import { 
  generateFullPaperWithAi, 
  regenerateSingleQuestionWithAi,
  getStoredApiKey, 
  getStoredSchoolLicense,
  getStoredProvider, 
  getStoredModel, 
  PROVIDERS 
} from '../services/aiService';
import { getBooksForClass } from '../data/curriculumData';
import { getCurrentLibraryUser, listPrivateBooks } from '../services/privateLibraryService';
import {
  listSavedPapers,
  deleteSavedPaper,
  duplicateSavedPaper,
  mergeSavedPapers
} from '../services/paperStorageService';
import {
  estimateBreakdownMinutes,
  parseTimeAllowedMinutes,
  parseSyllabusTextToChapters
} from '../utils/examExtras';

export default function AiStudio({
  books,
  paperInfo,
  setPaperInfo,
  paperQuestions,
  setPaperQuestions,
  onOpenKeyModal
}) {
  const [aiSectionTab, setAiSectionTab] = useState('generator'); // 'generator' | 'library'
  const [libraryUser, setLibraryUser] = useState(() => getCurrentLibraryUser());
  const [privateBooks, setPrivateBooks] = useState([]);
  const [bookSourceMode, setBookSourceMode] = useState('standard'); // 'standard' | 'private'

  const [isLogoModalOpen, setIsLogoModalOpen] = useState(false);
  const [hasGeneratedPaper, setHasGeneratedPaper] = useState(false);

  // Load private books for logged-in user
  const refreshPrivateBooks = async (username) => {
    if (!username) {
      setPrivateBooks([]);
      return;
    }
    const list = await listPrivateBooks(username);
    setPrivateBooks(list);
  };

  useEffect(() => {
    refreshPrivateBooks(libraryUser?.username);
  }, [libraryUser?.username]);

  // Available books for the selected class
  const standardClassBooks = getBooksForClass(paperInfo.classLevel, books);
  const activeBookList = bookSourceMode === 'private' ? privateBooks : standardClassBooks;

  const [selectedBookId, setSelectedBookId] = useState(standardClassBooks[0]?.id || 'book-phy-12');
  const [selectedChapterIds, setSelectedChapterIds] = useState(
    standardClassBooks[0]?.chapters.map((c) => c.id) || []
  );

  const [difficulty, setDifficulty] = useState('Balanced');
  const [targetMarks, setTargetMarks] = useState(80);
  const [specialNotes, setSpecialNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [loadingStage, setLoadingStage] = useState('');
  const [chapterSearch, setChapterSearch] = useState('');
  const [customChapterInput, setCustomChapterInput] = useState('');
  const [customChaptersByBook, setCustomChaptersByBook] = useState({});
  const [language, setLanguage] = useState('English');
  const [showSyllabusImporter, setShowSyllabusImporter] = useState(false);
  const [syllabusText, setSyllabusText] = useState('');
  const [savedPapers, setSavedPapers] = useState(() => listSavedPapers());
  const [mergeSelectedIds, setMergeSelectedIds] = useState([]);

  // When class or source mode changes, automatically update available books and chapters!
  useEffect(() => {
    const updatedList = bookSourceMode === 'private' ? privateBooks : getBooksForClass(paperInfo.classLevel, books);
    if (updatedList.length > 0) {
      const stillExists = updatedList.find((b) => b.id === selectedBookId);
      if (!stillExists) {
        const targetBook = updatedList[0];
        setSelectedBookId(targetBook.id);
        setSelectedChapterIds((targetBook.chapters || []).map((c) => c.id));
      }
    } else {
      setSelectedBookId('');
      setSelectedChapterIds([]);
    }
  }, [paperInfo.classLevel, books, bookSourceMode, privateBooks]);

  // Question Blueprint breakdown
  const [breakdown, setBreakdown] = useState({
    mcq: { count: 14, marks: 1, label: 'Multiple Choice (MCQ)' },
    assertion_reason: { count: 2, marks: 1, label: 'Assertion & Reason' },
    fillups: { count: 5, marks: 1, label: 'Fill in the Blanks' },
    true_false: { count: 4, marks: 1, label: 'True / False' },
    matching: { count: 1, marks: 4, label: 'Match the Following (4 pairs)' },
    vsa: { count: 5, marks: 2, label: 'Very Short Answers (VSA)' },
    sa: { count: 6, marks: 3, label: 'Short Answers (SA)' },
    la: { count: 3, marks: 5, label: 'Long Answers (LA)' },
    case_study: { count: 2, marks: 4, label: 'Case Study / Passage Based (4 marks)' }
  });

  const baseBook = activeBookList.find((b) => b.id === selectedBookId) || activeBookList[0] || { chapters: [], subject: 'General', title: 'No Book Selected' };
  const customChaptersForBook = customChaptersByBook[baseBook.id] || [];
  const activeBook = {
    ...baseBook,
    chapters: [...(baseBook.chapters || []), ...customChaptersForBook]
  };

  // Calculate current marks tally
  const totalAllocatedMarks = Object.values(breakdown).reduce(
    (sum, item) => sum + item.count * item.marks,
    0
  );

  const totalQuestionsCount = Object.values(breakdown).reduce(
    (sum, item) => sum + item.count,
    0
  );
  const estimatedMinutes = estimateBreakdownMinutes(breakdown);
  const allowedMinutes = parseTimeAllowedMinutes(paperInfo.timeAllowed);

  const updateCount = (type, delta) => {
    setBreakdown((prev) => ({
      ...prev,
      [type]: {
        ...prev[type],
        count: Math.max(0, prev[type].count + delta)
      }
    }));
  };

  const applyPreset = (preset) => {
    if (preset === '80_marks') {
      setTargetMarks(80);
      setBreakdown({
        mcq: { count: 14, marks: 1, label: 'Multiple Choice (MCQ)' },
        assertion_reason: { count: 2, marks: 1, label: 'Assertion & Reason' },
        fillups: { count: 5, marks: 1, label: 'Fill in the Blanks' },
        true_false: { count: 4, marks: 1, label: 'True / False' },
        matching: { count: 1, marks: 4, label: 'Match the Following (4 pairs)' },
        vsa: { count: 5, marks: 2, label: 'Very Short Answers (VSA)' },
        sa: { count: 6, marks: 3, label: 'Short Answers (SA)' },
        la: { count: 3, marks: 5, label: 'Long Answers (LA)' },
        case_study: { count: 2, marks: 4, label: 'Case Study / Passage Based (4 marks)' }
      });
    } else if (preset === '50_marks') {
      setTargetMarks(50);
      setBreakdown({
        mcq: { count: 8, marks: 1, label: 'Multiple Choice (MCQ)' },
        assertion_reason: { count: 2, marks: 1, label: 'Assertion & Reason' },
        fillups: { count: 4, marks: 1, label: 'Fill in the Blanks' },
        true_false: { count: 3, marks: 1, label: 'True / False' },
        matching: { count: 1, marks: 4, label: 'Match the Following (4 pairs)' },
        vsa: { count: 3, marks: 2, label: 'Very Short Answers (VSA)' },
        sa: { count: 3, marks: 3, label: 'Short Answers (SA)' },
        la: { count: 2, marks: 5, label: 'Long Answers (LA)' },
        case_study: { count: 1, marks: 4, label: 'Case Study / Passage Based (4 marks)' }
      });
    } else if (preset === '25_marks') {
      setTargetMarks(25);
      setBreakdown({
        mcq: { count: 4, marks: 1, label: 'Multiple Choice (MCQ)' },
        assertion_reason: { count: 1, marks: 1, label: 'Assertion & Reason' },
        fillups: { count: 4, marks: 1, label: 'Fill in the Blanks' },
        true_false: { count: 2, marks: 1, label: 'True / False' },
        matching: { count: 0, marks: 4, label: 'Match the Following (4 pairs)' },
        vsa: { count: 2, marks: 2, label: 'Very Short Answers (VSA)' },
        sa: { count: 2, marks: 3, label: 'Short Answers (SA)' },
        la: { count: 0, marks: 5, label: 'Long Answers (LA)' },
        case_study: { count: 1, marks: 4, label: 'Case Study / Passage Based (4 marks)' }
      });
    }
  };

  const handleSelectAllChapters = () => {
    setSelectedChapterIds(activeBook.chapters.map((c) => c.id));
  };

  const handleDeselectAllChapters = () => {
    setSelectedChapterIds([]);
  };

  const handleToggleChapter = (id) => {
    if (selectedChapterIds.includes(id)) {
      setSelectedChapterIds(selectedChapterIds.filter((c) => c !== id));
    } else {
      setSelectedChapterIds([...selectedChapterIds, id]);
    }
  };

  const handleAddCustomChapter = (e) => {
    e.preventDefault();
    const trimmed = customChapterInput.trim();
    if (!trimmed || !activeBook.id) return;

    const newChapter = {
      id: `ch-custom-${Date.now()}`,
      title: trimmed.startsWith('Chapter') ? trimmed : `Custom: ${trimmed}`
    };

    setCustomChaptersByBook((prev) => ({
      ...prev,
      [activeBook.id]: [...(prev[activeBook.id] || []), newChapter]
    }));
    setSelectedChapterIds((prev) => [...prev, newChapter.id]);
    setCustomChapterInput('');
  };

  // Trigger Full AI Generation
  const handleGeneratePaper = async () => {
    const key = getStoredApiKey();
    const schoolLicense = getStoredSchoolLicense();

    if (!key && !schoolLicense) {
      onOpenKeyModal();
      return;
    }

    if (selectedChapterIds.length === 0) {
      alert(`Please select at least one chapter from ${activeBook.title}.`);
      return;
    }

    setLoading(true);
    setLoadingStage('Connecting to AI Engine...');

    const chosenChapters = activeBook.chapters.filter((c) => selectedChapterIds.includes(c.id));

    try {
      const sourceMaterial =
        bookSourceMode === 'private'
          ? chosenChapters
              .map((ch) => `--- ${ch.title} ---\n${ch.extractedText || ''}`)
              .join('\n\n')
          : '';

      setLoadingStage(
        bookSourceMode === 'private'
          ? `Reading ${chosenChapters.length} uploaded PDF chapter(s) & synthesizing questions...`
          : `Reading ${chosenChapters.length} chapters & synthesizing questions...`
      );

      const questions = await generateFullPaperWithAi({
        apiKey: key,
        providerChoice: getStoredProvider(),
        modelChoice: getStoredModel(),
        subject: activeBook.subject,
        classLevel: bookSourceMode === 'private' ? activeBook.classLevel || paperInfo.classLevel : paperInfo.classLevel,
        chapters: chosenChapters,
        difficulty,
        targetMarks,
        typeBreakdown: breakdown,
        specialInstructions: specialNotes,
        sourceMaterial,
        language
      });

      setLoadingStage('Structuring paper layout, answer booklet lines, and solutions...');

      const updatedPaperInfo = {
        ...paperInfo,
        maxMarks: targetMarks
      };
      setPaperInfo(updatedPaperInfo);

      const enriched = questions.map((q) => ({
        ...q,
        bookId: activeBook.id,
        chapterId: chosenChapters[0]?.id || 'ai-ch'
      }));

      setPaperQuestions(enriched);
      setHasGeneratedPaper(true);
      setLoading(false);
    } catch (err) {
      alert(`AI Generation error: ${err.message}`);
      setLoading(false);
    }
  };

  const handleRegenerateSingleQuestion = async (questionToReplace) => {
    const chosenChapters = activeBook.chapters.filter((c) => selectedChapterIds.includes(c.id));
    const sourceMaterial =
      bookSourceMode === 'private'
        ? chosenChapters
            .map((ch) => `--- ${ch.title} ---\n${ch.extractedText || ''}`)
            .join('\n\n')
        : '';

    return regenerateSingleQuestionWithAi({
      question: questionToReplace,
      subject: activeBook.subject,
      classLevel:
        bookSourceMode === 'private'
          ? activeBook.classLevel || paperInfo.classLevel
          : paperInfo.classLevel,
      chapters: chosenChapters,
      difficulty,
      sourceMaterial,
      language
    });
  };

  const currentProvider = getStoredProvider();

  // If paper has already been generated by AI, show the completed paper view directly inside AI Studio!
  if (hasGeneratedPaper) {
    return (
      <div className="max-w-5xl mx-auto space-y-6 pb-16">
        {/* Success Banner */}
        <div className="bg-gradient-to-r from-emerald-900 to-teal-950 p-4 rounded-2xl border border-emerald-700/60 text-white flex flex-col sm:flex-row items-center justify-between gap-3 shadow-md no-print">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center flex-shrink-0">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-bold text-sm">
                AI Exam Paper Generated Successfully ({paperQuestions.length} Questions • {paperInfo.maxMarks} Marks)
              </h3>
              <p className="text-xs text-emerald-200">
                Created for <strong>{paperInfo.classLevel} {activeBook.subject}</strong> with full answer booklet lines and marking scheme.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setHasGeneratedPaper(false)}
            className="px-3.5 py-2 bg-white/10 hover:bg-white/20 text-white rounded-xl text-xs font-semibold border border-white/20 transition flex items-center gap-1.5 flex-shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Change Blueprint / Re-generate</span>
          </button>
        </div>

        {/* Realistic Question Paper Sheet */}
        <Step5PreviewPaper
          paperInfo={paperInfo}
          setPaperInfo={setPaperInfo}
          questions={paperQuestions}
          setQuestions={setPaperQuestions}
          onBack={() => setHasGeneratedPaper(false)}
          onRegenerateQuestion={handleRegenerateSingleQuestion}
        />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-16">
      {/* AI Hero Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-purple-950 rounded-2xl p-4 sm:p-6 md:p-8 text-white shadow-lg border border-indigo-900/50">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-2xl bg-amber-500/20 text-amber-400 flex items-center justify-center flex-shrink-0 border border-amber-400/30">
              <Zap className="w-5 h-5 sm:w-6 sm:h-6" />
            </div>
            <div>
              <h1 className="text-lg sm:text-2xl font-bold tracking-tight">AI Exam Paper Studio</h1>
              <p className="text-xs text-indigo-200 mt-0.5">
                Automatically adapts syllabus for <strong>{paperInfo.classLevel}</strong> across Physics, Chemistry, Math, Science & Humanities.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 self-start sm:self-auto">
            <span className="px-3 py-1 rounded-full text-xs font-bold bg-white/10 border border-white/20 text-amber-300 flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
              {currentProvider === PROVIDERS.GROQ ? 'Groq LPU' : 'Gemini Flash'}
            </span>
            <button
              type="button"
              onClick={onOpenKeyModal}
              className="px-2.5 py-1 text-xs text-slate-300 hover:text-white underline font-medium"
            >
              Engine Settings
            </button>
          </div>
        </div>
      </div>

      {/* AI Sub-Section Switcher: Paper Generator vs My Private Books (PDF Library) */}
      <div className="bg-white rounded-2xl p-1.5 shadow-sm border border-slate-200 grid grid-cols-1 sm:grid-cols-3 gap-1.5">
        <button
          type="button"
          onClick={() => setAiSectionTab('generator')}
          className={`py-2.5 px-3 sm:px-4 rounded-xl text-xs sm:text-sm font-bold transition-all flex items-center justify-center gap-2 ${
            aiSectionTab === 'generator'
              ? 'bg-indigo-600 text-white shadow-xs'
              : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
          }`}
        >
          <Sparkles className="w-4 h-4 flex-shrink-0" />
          <span>AI Paper Generator</span>
        </button>

        <button
          type="button"
          onClick={() => setAiSectionTab('library')}
          className={`py-2.5 px-3 sm:px-4 rounded-xl text-xs sm:text-sm font-bold transition-all flex items-center justify-center gap-2 ${
            aiSectionTab === 'library'
              ? 'bg-indigo-600 text-white shadow-xs'
              : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
          }`}
        >
          <FolderLock className="w-4 h-4 flex-shrink-0" />
          <span className="truncate">Private PDFs</span>
          {libraryUser ? (
            <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold flex-shrink-0 ${aiSectionTab === 'library' ? 'bg-white/20 text-white' : 'bg-indigo-100 text-indigo-700'}`}>
              {privateBooks.length}
            </span>
          ) : (
            <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold flex-shrink-0 ${aiSectionTab === 'library' ? 'bg-white/20 text-white' : 'bg-amber-100 text-amber-800'}`}>
              Login
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={() => {
            setSavedPapers(listSavedPapers());
            setAiSectionTab('saved');
          }}
          className={`py-2.5 px-3 sm:px-4 rounded-xl text-xs sm:text-sm font-bold transition-all flex items-center justify-center gap-2 ${
            aiSectionTab === 'saved'
              ? 'bg-indigo-600 text-white shadow-xs'
              : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
          }`}
        >
          <FolderOpen className="w-4 h-4 flex-shrink-0" />
          <span className="truncate">Saved &amp; Merge</span>
          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold flex-shrink-0 ${aiSectionTab === 'saved' ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-700'}`}>
            {savedPapers.length}
          </span>
        </button>
      </div>

      {aiSectionTab === 'saved' ? (
        <div className="bg-white rounded-2xl p-5 sm:p-6 shadow-sm border border-slate-200 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-200">
            <div>
              <h2 className="font-bold text-base text-slate-900 flex items-center gap-2">
                <FolderOpen className="w-5 h-5 text-indigo-600" />
                <span>Saved Exam Papers &amp; Merge Studio</span>
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Reopen saved exams, duplicate templates, or select 2+ unit tests to merge into one combined paper.
              </p>
            </div>
            {mergeSelectedIds.length >= 2 && (
              <button
                type="button"
                onClick={() => {
                  try {
                    const merged = mergeSavedPapers(mergeSelectedIds);
                    setPaperInfo(merged.paperInfo);
                    setPaperQuestions(merged.questions);
                    setMergeSelectedIds([]);
                    setHasGeneratedPaper(true);
                  } catch (err) {
                    alert(err.message);
                  }
                }}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-xs"
              >
                <Layers className="w-4 h-4" />
                <span>Merge {mergeSelectedIds.length} Selected Papers</span>
              </button>
            )}
          </div>

          {savedPapers.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-500 border border-dashed border-slate-300 rounded-xl">
              No saved papers yet. Generate a paper and click <strong>Save Paper</strong> in the preview toolbar!
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {savedPapers.map((sp) => {
                const isPicked = mergeSelectedIds.includes(sp.id);
                return (
                  <div key={sp.id} className={`p-4 rounded-xl border space-y-3 ${isPicked ? 'border-indigo-400 bg-indigo-50/60' : 'border-slate-200 bg-slate-50'}`}>
                    <div className="flex items-start justify-between gap-2">
                      <label className="flex items-start gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={isPicked}
                          onChange={() =>
                            setMergeSelectedIds((prev) =>
                              prev.includes(sp.id) ? prev.filter((id) => id !== sp.id) : [...prev, sp.id]
                            )
                          }
                          className="mt-1 w-4 h-4 text-indigo-600 rounded"
                        />
                        <div>
                          <p className="font-bold text-sm text-slate-900">{sp.title}</p>
                          <p className="text-[11px] text-slate-500">
                            {sp.paperInfo?.classLevel} • {sp.questions?.length || 0} Questions • {sp.paperInfo?.maxMarks} Marks
                          </p>
                        </div>
                      </label>
                      <button
                        type="button"
                        onClick={() => setSavedPapers(deleteSavedPaper(sp.id))}
                        className="p-1 text-slate-400 hover:text-rose-600"
                        title="Delete"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setPaperInfo(sp.paperInfo);
                          setPaperQuestions(sp.questions);
                          setHasGeneratedPaper(true);
                        }}
                        className="flex-1 px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-bold"
                      >
                        Open Paper
                      </button>
                      <button
                        type="button"
                        onClick={() => setSavedPapers(duplicateSavedPaper(sp.id))}
                        className="px-3 py-1.5 bg-white border border-slate-300 hover:bg-slate-100 text-slate-700 rounded-lg text-xs font-bold flex items-center gap-1"
                      >
                        <Copy className="w-3.5 h-3.5" />
                        <span>Duplicate</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      ) : aiSectionTab === 'library' ? (
        <PrivateLibrarySection
          user={libraryUser}
          onUserChange={(nextUser) => setLibraryUser(nextUser)}
          privateBooks={privateBooks}
          onRefreshBooks={refreshPrivateBooks}
          onUseBookInGenerator={(book, chosenChapterIds) => {
            setBookSourceMode('private');
            setSelectedBookId(book.id);
            setSelectedChapterIds(
              Array.isArray(chosenChapterIds) && chosenChapterIds.length > 0
                ? chosenChapterIds
                : (book.chapters || []).map((c) => c.id)
            );
            if (book.classLevel) {
              setPaperInfo((prev) => ({ ...prev, classLevel: book.classLevel }));
            }
            setAiSectionTab('generator');
          }}
        />
      ) : (
        <>
      {/* 1. School & Examination Details Card */}
      <div className="bg-white rounded-2xl p-4 sm:p-6 shadow-sm border border-slate-200 space-y-5">
        <div className="flex items-center gap-2 pb-3 border-b border-slate-200">
          <Building2 className="w-5 h-5 text-indigo-600" />
          <h2 className="font-bold text-base text-slate-900">1. School & Examination Credentials</h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
              School / Institution Name
            </label>
            <input
              type="text"
              value={paperInfo.schoolName}
              onChange={(e) => setPaperInfo({ ...paperInfo, schoolName: e.target.value })}
              placeholder="e.g. St. Xavier's International School"
              className="w-full px-3.5 py-2 border border-slate-300 rounded-xl text-sm font-medium focus:ring-2 focus:ring-indigo-500 outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
              Examination Name
            </label>
            <input
              type="text"
              value={paperInfo.examName}
              onChange={(e) => setPaperInfo({ ...paperInfo, examName: e.target.value })}
              placeholder="e.g. Annual Board / Pre-Board Examination"
              className="w-full px-3.5 py-2 border border-slate-300 rounded-xl text-sm font-medium focus:ring-2 focus:ring-indigo-500 outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {/* Class Selector */}
          <div>
            <label className="block text-xs font-bold text-indigo-700 uppercase tracking-wider mb-1 flex items-center justify-between">
              <span>Class Level</span>
              <span className="text-[10px] bg-indigo-100 text-indigo-800 px-1.5 rounded font-bold">Auto-updates</span>
            </label>
            <select
              value={paperInfo.classLevel}
              onChange={(e) => setPaperInfo({ ...paperInfo, classLevel: e.target.value })}
              className="w-full px-3 py-2 border-2 border-indigo-400 bg-indigo-50/50 rounded-xl text-sm font-bold text-indigo-950 focus:ring-2 focus:ring-indigo-500 outline-none"
            >
              {[...Array(12)].map((_, i) => (
                <option key={i + 1} value={`Class ${i + 1}`}>
                  Class {i + 1}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
              Paper Set
            </label>
            <select
              value={paperInfo.set}
              onChange={(e) => setPaperInfo({ ...paperInfo, set: e.target.value })}
              className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm font-semibold focus:ring-2 focus:ring-indigo-500 outline-none"
            >
              <option value="Set A">Set A</option>
              <option value="Set B">Set B</option>
              <option value="Set C">Set C</option>
              <option value="Set D">Set D</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
              Time Allowed
            </label>
            <input
              type="text"
              value={paperInfo.timeAllowed}
              onChange={(e) => setPaperInfo({ ...paperInfo, timeAllowed: e.target.value })}
              placeholder="3 Hours"
              className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
              Academic Session
            </label>
            <input
              type="text"
              value={paperInfo.session}
              onChange={(e) => setPaperInfo({ ...paperInfo, session: e.target.value })}
              placeholder="2025-2026"
              className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm"
            />
          </div>
        </div>

        {/* Logo and Paper Format */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
          {/* Logo Picker */}
          <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 flex items-center justify-between">
            <div className="flex items-center gap-3">
              {paperInfo.logoUrl ? (
                <img src={paperInfo.logoUrl} alt="Logo" className="w-10 h-10 object-contain rounded border" />
              ) : (
                <div className="w-10 h-10 rounded-lg bg-slate-200 flex items-center justify-center text-slate-400">
                  <ImageIcon className="w-5 h-5" />
                </div>
              )}
              <div>
                <p className="text-xs font-bold text-slate-800">School Logo</p>
                <p className="text-[11px] text-slate-500">{paperInfo.logoUrl ? 'Active on paper' : 'Optional'}</p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setIsLogoModalOpen(true)}
                className="px-2.5 py-1 text-xs font-semibold bg-white border border-slate-300 rounded-lg hover:bg-slate-100"
              >
                {paperInfo.logoUrl ? 'Change' : 'Select Logo'}
              </button>
              {paperInfo.logoUrl && (
                <button
                  type="button"
                  onClick={() => setPaperInfo({ ...paperInfo, logoUrl: '', hasLogo: false })}
                  className="p-1 text-slate-400 hover:text-rose-600"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          {/* Paper Format Choice */}
          <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 flex items-center justify-between">
            <div>
              <p className="text-xs font-bold text-slate-800">Layout Format</p>
              <p className="text-[11px] text-slate-500">
                {paperInfo.paperFormat === 'answer_booklet' ? 'With ruled answer spaces' : 'Compact question only'}
              </p>
            </div>
            <div className="flex items-center gap-1 bg-white p-1 rounded-lg border border-slate-300 text-xs font-semibold">
              <button
                type="button"
                onClick={() => setPaperInfo({ ...paperInfo, paperFormat: 'question_only' })}
                className={`px-2 py-1 rounded ${paperInfo.paperFormat === 'question_only' ? 'bg-indigo-600 text-white' : 'text-slate-600'}`}
              >
                Question Only
              </button>
              <button
                type="button"
                onClick={() => setPaperInfo({ ...paperInfo, paperFormat: 'answer_booklet' })}
                className={`px-2 py-1 rounded ${paperInfo.paperFormat === 'answer_booklet' ? 'bg-indigo-600 text-white' : 'text-slate-600'}`}
              >
                Answer Booklet
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* 2. Subject & Chapters Selection */}
      <div className="bg-white rounded-2xl p-4 sm:p-6 shadow-sm border border-slate-200 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-200">
          <div className="flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-indigo-600 flex-shrink-0" />
            <h2 className="font-bold text-sm sm:text-base text-slate-900">
              2. {paperInfo.classLevel} Subject & Chapters for AI to Cover
            </h2>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleSelectAllChapters}
              className="text-xs text-indigo-600 font-bold hover:underline"
            >
              Select All Chapters
            </button>
            <span className="text-slate-300">|</span>
            <button
              type="button"
              onClick={handleDeselectAllChapters}
              className="text-xs text-slate-500 hover:text-slate-700"
            >
              Deselect All
            </button>
          </div>
        </div>

        {/* Source Toggle: Standard Curriculum vs Private Library */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-2.5 bg-slate-50 rounded-xl border border-slate-200">
          <span className="text-xs font-bold text-slate-700">Book Source:</span>
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setBookSourceMode('standard')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                bookSourceMode === 'standard'
                  ? 'bg-indigo-600 text-white shadow-2xs'
                  : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
              }`}
            >
              Standard Curriculum Books
            </button>
            <button
              type="button"
              onClick={() => setBookSourceMode('private')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1.5 ${
                bookSourceMode === 'private'
                  ? 'bg-indigo-600 text-white shadow-2xs'
                  : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
              }`}
            >
              <Lock className="w-3 h-3" />
              <span>Private Library ({privateBooks.length})</span>
            </button>
          </div>
        </div>

        {bookSourceMode === 'private' && (!libraryUser || privateBooks.length === 0) ? (
          <div className="p-5 rounded-xl bg-amber-50 border border-amber-200 text-center space-y-2.5">
            <p className="text-xs sm:text-sm font-semibold text-amber-900">
              {!libraryUser
                ? 'Log in to your Private Books Library to use your own uploaded school PDFs.'
                : 'You have not uploaded any private books yet.'}
            </p>
            <button
              type="button"
              onClick={() => setAiSectionTab('library')}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition"
            >
              {!libraryUser ? 'Go to Login & Upload PDFs' : 'Upload a Private Book PDF'}
            </button>
          </div>
        ) : (
          <>
            {/* Book Selector */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                {bookSourceMode === 'private'
                  ? 'Select Your Uploaded Private Textbook'
                  : `Select ${paperInfo.classLevel} Subject / Textbook`}
              </label>
              <select
                value={selectedBookId}
                onChange={(e) => {
                  setSelectedBookId(e.target.value);
                  setChapterSearch('');
                  const found = activeBookList.find((b) => b.id === e.target.value);
                  if (found) {
                    const custom = customChaptersByBook[found.id] || [];
                    setSelectedChapterIds([...(found.chapters || []), ...custom].map((c) => c.id));
                  }
                }}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs sm:text-sm font-bold text-slate-900 focus:ring-2 focus:ring-indigo-500 outline-none"
              >
                {activeBookList.map((b) => (
                  <option key={b.id} value={b.id}>
                    [{b.classLevel || paperInfo.classLevel} • {b.subject}] {b.title} ({(b.chapters || []).length} Chapters)
                  </option>
                ))}
              </select>
            </div>

            {/* Chapters Grid */}
            <div className="pt-2 space-y-2.5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                  {activeBook.title} Chapters ({selectedChapterIds.length} of {(activeBook.chapters || []).length} Selected)
                </label>
                <div className="flex items-center gap-2">
                  {(activeBook.chapters || []).length > 6 && (
                    <div className="relative">
                      <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={chapterSearch}
                        onChange={(e) => setChapterSearch(e.target.value)}
                        placeholder="Filter chapters..."
                        className="pl-7 pr-2.5 py-1 text-xs border border-slate-300 rounded-lg bg-slate-50 focus:bg-white focus:ring-1 focus:ring-indigo-500 outline-none w-40 sm:w-48"
                      />
                    </div>
                  )}
                  <span className="text-xs font-bold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded">
                    {activeBook.subject}
                  </span>
                </div>
              </div>
              {(activeBook.chapters || []).length === 0 ? (
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-600 text-center">
                  No chapters uploaded for this book yet.{' '}
                  <button
                    type="button"
                    onClick={() => setAiSectionTab('library')}
                    className="text-indigo-600 font-bold underline"
                  >
                    Upload Chapter PDFs
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-72 overflow-y-auto touch-scroll pr-1">
                  {(activeBook.chapters || [])
                    .filter((ch) =>
                      !chapterSearch.trim() ||
                      ch.title.toLowerCase().includes(chapterSearch.trim().toLowerCase())
                    )
                    .map((ch) => {
                      const isChecked = selectedChapterIds.includes(ch.id);
                      return (
                        <label
                          key={ch.id}
                          className={`flex items-start gap-2.5 p-2.5 rounded-xl border text-xs cursor-pointer transition ${
                            isChecked
                              ? 'bg-indigo-50/70 border-indigo-400 font-semibold text-slate-900 ring-1 ring-indigo-200'
                              : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={() => handleToggleChapter(ch.id)}
                            className="mt-0.5 w-4 h-4 text-indigo-600 rounded"
                          />
                          <span>{ch.title}</span>
                        </label>
                      );
                    })}
                </div>
              )}

              {/* Quick Add Custom Chapter / Topic & Syllabus Importer */}
              {bookSourceMode === 'standard' && activeBook.id && (
                <div className="space-y-2 pt-1">
                  <form onSubmit={handleAddCustomChapter} className="flex flex-col sm:flex-row sm:items-center gap-2">
                    <input
                      type="text"
                      value={customChapterInput}
                      onChange={(e) => setCustomChapterInput(e.target.value)}
                      placeholder="Add custom chapter or topic..."
                      className="flex-1 px-3 py-2 sm:py-1.5 text-sm sm:text-xs border border-slate-300 rounded-xl bg-slate-50 focus:bg-white focus:ring-2 focus:ring-indigo-500 outline-none"
                    />
                    <div className="flex items-center gap-2">
                      <button
                        type="submit"
                        disabled={!customChapterInput.trim()}
                        className="flex-1 sm:flex-initial flex items-center justify-center gap-1 px-3 py-2 sm:py-1.5 bg-indigo-50 hover:bg-indigo-100 disabled:opacity-50 text-indigo-700 border border-indigo-200 rounded-xl text-xs font-bold transition whitespace-nowrap"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Add Chapter</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setShowSyllabusImporter(!showSyllabusImporter)}
                        className="flex-1 sm:flex-initial flex items-center justify-center gap-1 px-3 py-2 sm:py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-300 rounded-xl text-xs font-bold transition whitespace-nowrap"
                      >
                        <ClipboardPaste className="w-3.5 h-3.5" />
                        <span>Paste Syllabus</span>
                      </button>
                    </div>
                  </form>

                  {showSyllabusImporter && (
                    <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                      <p className="text-[11px] font-bold text-slate-700">
                        Paste syllabus circular or chapter list (one topic/chapter per line):
                      </p>
                      <textarea
                        rows={4}
                        value={syllabusText}
                        onChange={(e) => setSyllabusText(e.target.value)}
                        placeholder={"1. Chemical Reactions and Equations\n2. Acids, Bases and Salts\n3. Metals and Non-metals"}
                        className="w-full p-2.5 text-xs border border-slate-300 rounded-lg bg-white outline-none focus:ring-2 focus:ring-indigo-500"
                      />
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setShowSyllabusImporter(false)}
                          className="px-3 py-1 text-xs text-slate-600 hover:text-slate-900"
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            const parsed = parseSyllabusTextToChapters(syllabusText);
                            if (parsed.length === 0) return;
                            setCustomChaptersByBook((prev) => ({
                              ...prev,
                              [activeBook.id]: [...(prev[activeBook.id] || []), ...parsed]
                            }));
                            setSelectedChapterIds((prev) => [...prev, ...parsed.map((c) => c.id)]);
                            setSyllabusText('');
                            setShowSyllabusImporter(false);
                          }}
                          className="px-3 py-1 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-bold"
                        >
                          Import Chapters
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </>
        )}
      </div>

      {/* 3. AI Exam Blueprint & Target Marks Breakdown */}
      <div className="bg-white rounded-2xl p-4 sm:p-6 shadow-sm border border-slate-200 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-200">
          <div className="flex items-center gap-2">
            <Sliders className="w-5 h-5 text-indigo-600 flex-shrink-0" />
            <h2 className="font-bold text-sm sm:text-base text-slate-900">3. Exam Blueprint & Question Distribution</h2>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-xs text-slate-500 font-semibold">Presets:</span>
            <button
              type="button"
              onClick={() => applyPreset('80_marks')}
              className="px-2.5 py-1 text-xs font-bold bg-indigo-50 text-indigo-700 border border-indigo-200 rounded-lg hover:bg-indigo-100 transition"
            >
              80 Marks Full Exam
            </button>
            <button
              type="button"
              onClick={() => applyPreset('50_marks')}
              className="px-2.5 py-1 text-xs font-bold bg-slate-100 text-slate-700 border border-slate-300 rounded-lg hover:bg-slate-200 transition"
            >
              50 Marks
            </button>
            <button
              type="button"
              onClick={() => applyPreset('25_marks')}
              className="px-2.5 py-1 text-xs font-bold bg-slate-100 text-slate-700 border border-slate-300 rounded-lg hover:bg-slate-200 transition"
            >
              25 Marks
            </button>
          </div>
        </div>

        {/* Target Marks, Difficulty & Language */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
              Target Maximum Marks
            </label>
            <input
              type="number"
              min="10"
              max="200"
              value={targetMarks}
              onChange={(e) => setTargetMarks(Number(e.target.value))}
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-base sm:text-lg font-bold text-indigo-700 focus:bg-white focus:ring-2 focus:ring-indigo-500 outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
              Test Difficulty Level
            </label>
            <select
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs sm:text-sm font-semibold focus:bg-white focus:ring-2 focus:ring-indigo-500 outline-none"
            >
              <option value="Balanced">Balanced (Standard Board Mix - Easy, Medium, Application)</option>
              <option value="Easy">Easy (Recall & Fundamentals)</option>
              <option value="Moderate">Moderate (Conceptual Reasoning & Numerical)</option>
              <option value="HOTS">Challenging / HOTS (Higher Order Thinking)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1 flex items-center gap-1">
              <Languages className="w-3.5 h-3.5 text-indigo-600" />
              <span>Paper Language</span>
            </label>
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs sm:text-sm font-semibold focus:bg-white focus:ring-2 focus:ring-indigo-500 outline-none"
            >
              <option value="English">English</option>
              <option value="Hindi (हिन्दी)">Hindi (हिन्दी)</option>
              <option value="Sanskrit (संस्कृतम्)">Sanskrit (संस्कृतम्)</option>
              <option value="Bilingual (English + Hindi)">Bilingual (English + Hindi)</option>
            </select>
          </div>
        </div>

        {/* Live Blueprint Summary Bar */}
        <div className="p-4 rounded-xl bg-slate-900 text-white flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <div className="flex items-center justify-between sm:justify-start gap-4 sm:gap-6">
            <div>
              <p className="text-[10px] sm:text-[11px] text-slate-400 uppercase font-semibold">Allocated Marks</p>
              <p className="text-lg sm:text-xl font-bold">
                {totalAllocatedMarks} <span className="text-xs sm:text-sm font-normal text-slate-400">/ {targetMarks} M</span>
              </p>
            </div>
            <div className="h-8 w-px bg-slate-700 hidden sm:block"></div>
            <div>
              <p className="text-[10px] sm:text-[11px] text-slate-400 uppercase font-semibold">Total Questions</p>
              <p className="text-lg sm:text-xl font-bold">{totalQuestionsCount}</p>
            </div>
            <div className="h-8 w-px bg-slate-700 hidden sm:block"></div>
            <div>
              <p className="text-[10px] sm:text-[11px] text-slate-400 uppercase font-semibold flex items-center gap-1">
                <Clock className="w-3 h-3" /> Est. Time
              </p>
              <p className={`text-lg sm:text-xl font-bold ${estimatedMinutes > allowedMinutes ? 'text-amber-400' : 'text-emerald-400'}`}>
                ~{estimatedMinutes}m <span className="text-xs font-normal text-slate-400">/ {allowedMinutes}m</span>
              </p>
            </div>
          </div>

          <div className="self-end sm:self-center">
            {totalAllocatedMarks === targetMarks ? (
              <span className="px-3 py-1 bg-emerald-900/60 border border-emerald-500/50 text-emerald-300 text-xs font-bold rounded-lg flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" /> Exact {targetMarks}M Match
              </span>
            ) : totalAllocatedMarks < targetMarks ? (
              <span className="px-3 py-1 bg-amber-900/60 border border-amber-500/50 text-amber-300 text-xs font-bold rounded-lg">
                Add {targetMarks - totalAllocatedMarks} more marks
              </span>
            ) : (
              <span className="px-3 py-1 bg-rose-900/60 border border-rose-500/50 text-rose-300 text-xs font-bold rounded-lg">
                Exceeds by {totalAllocatedMarks - targetMarks} marks
              </span>
            )}
          </div>
        </div>

        {/* Set of Questions Breakdown Grid */}
        <div className="space-y-2.5 pt-2">
          <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
            Specify Question Types & Quantities
          </label>

          {Object.entries(breakdown).map(([typeKey, cfg]) => (
            <div
              key={typeKey}
              className="p-3 bg-slate-50 rounded-xl border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5"
            >
              <div>
                <p className="font-bold text-xs text-slate-900">{cfg.label}</p>
                <p className="text-[11px] text-slate-500">{cfg.marks} Mark{cfg.marks > 1 ? 's' : ''} each</p>
              </div>

              <div className="flex items-center justify-between sm:justify-end gap-3 w-full sm:w-auto">
                <div className="flex items-center border border-slate-300 rounded-lg bg-white overflow-hidden shadow-2xs">
                  <button
                    type="button"
                    onClick={() => updateCount(typeKey, -1)}
                    className="p-2 sm:px-2.5 sm:py-1 text-slate-600 hover:bg-slate-100 transition"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="w-8 text-center font-bold text-xs text-slate-900">
                    {cfg.count}
                  </span>
                  <button
                    type="button"
                    onClick={() => updateCount(typeKey, 1)}
                    className="p-2 sm:px-2.5 sm:py-1 text-slate-600 hover:bg-slate-100 transition"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="w-16 text-right">
                  <span className="text-xs font-bold text-indigo-700 bg-indigo-100 px-2 py-0.5 rounded">
                    {cfg.count * cfg.marks} M
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Optional Notes */}
        <div>
          <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
            Teacher Notes / Custom Focus Topics (Optional)
          </label>
          <input
            type="text"
            value={specialNotes}
            onChange={(e) => setSpecialNotes(e.target.value)}
            placeholder="e.g. Include numerical problems and balancing equations"
            className="w-full px-3.5 py-2 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-indigo-500 outline-none"
          />
        </div>
      </div>

      {/* 4. Action Button */}
      <div className="p-6 bg-white rounded-2xl border border-slate-200 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <h3 className="font-bold text-sm text-slate-900">Ready to Generate {paperInfo.classLevel} Exam</h3>
          <p className="text-xs text-slate-500">
            AI will synthesize all {totalQuestionsCount} questions ({totalAllocatedMarks} Marks) covering {activeBook.subject}.
          </p>
        </div>

        <button
          type="button"
          disabled={loading || selectedChapterIds.length === 0}
          onClick={handleGeneratePaper}
          className="w-full sm:w-auto px-8 py-3.5 bg-gradient-to-r from-amber-500 via-indigo-600 to-purple-600 hover:from-amber-600 hover:to-purple-700 text-white rounded-xl font-bold text-sm shadow-md hover:shadow-lg transition flex items-center justify-center gap-2 disabled:opacity-50"
        >
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>{loadingStage || 'Generating Paper...'}</span>
            </>
          ) : (
            <>
              <Sparkles className="w-4 h-4 text-amber-300" />
              <span>Generate Complete {targetMarks} Marks Exam Paper</span>
            </>
          )}
        </button>
      </div>

      {/* Logo Modal */}
      <LogoPickerModal
        isOpen={isLogoModalOpen}
        onClose={() => setIsLogoModalOpen(false)}
        selectedLogo={paperInfo.logoUrl}
        onSelectLogo={(url) => {
          setPaperInfo({ ...paperInfo, logoUrl: url, hasLogo: true });
        }}
      />
        </>
      )}
    </div>
  );
}
