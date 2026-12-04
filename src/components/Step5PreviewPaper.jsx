import React, { useState } from 'react';
import { 
  Printer, 
  FileDown, 
  Lock, 
  Edit3, 
  Trash2, 
  MoveUp, 
  MoveDown, 
  FileText, 
  ArrowLeft,
  Eye,
  CheckCircle2,
  Copy,
  RefreshCw,
  Save,
  Shuffle,
  Columns2,
  Stamp,
  BookOpenCheck,
  Gamepad2,
  PackageOpen,
  Image as ImageIcon,
  Clock,
  Send
} from 'lucide-react';
import { saveAs } from 'file-saver';
import { exportPaperToDocx, generateDocxBlob } from '../utils/docxExport';
import { exportPaperToPdf } from '../utils/pdfExport';
import { regenerateSingleQuestionWithAi } from '../services/aiService';
import { savePaperToStorage } from '../services/paperStorageService';
import {
  getStoredLmsUser,
  getStoredOrgSession,
  listTeacherClassrooms,
  publishTestToClassroom
} from '../services/lmsService';
import { BLOOM_LEVELS } from '../data/curriculumData';
import {
  shuffleQuestionsForSet,
  estimatePaperDurationMinutes,
  parseTimeAllowedMinutes,
  exportInteractiveQuizHtml,
  createZipBlob
} from '../utils/examExtras';

export default function Step5PreviewPaper({
  paperInfo,
  setPaperInfo,
  questions,
  setQuestions,
  onBack,
  onRegenerateQuestion
}) {
  const [isFinalized, setIsFinalized] = useState(false);
  const [showFinalizeConfirmModal, setShowFinalizeConfirmModal] = useState(false);
  const [editingQuestionId, setEditingQuestionId] = useState(null);
  const [regeneratingQuestionId, setRegeneratingQuestionId] = useState(null);
  const [showAnswerKey, setShowAnswerKey] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [showBoardCover, setShowBoardCover] = useState(false);
  const [showWatermark, setShowWatermark] = useState(false);
  const [compactTwoColumn, setCompactTwoColumn] = useState(false);
  const [customSectionTitles, setCustomSectionTitles] = useState({});
  const [customSectionNotes, setCustomSectionNotes] = useState({});
  const [editingSectionKey, setEditingSectionKey] = useState(null);
  const [setVariants, setSetVariants] = useState(null);
  const [activeSetLabel, setActiveSetLabel] = useState(paperInfo.set || 'Set A');
  const [savedNotice, setSavedNotice] = useState('');
  const [showPublishModal, setShowPublishModal] = useState(false);
  const [teacherClassrooms, setTeacherClassrooms] = useState([]);
  const [publishClassroomId, setPublishClassroomId] = useState('');
  const [publishTitle, setPublishTitle] = useState(paperInfo.examName || 'Classroom Test');
  const [publishMinutes, setPublishMinutes] = useState(parseTimeAllowedMinutes(paperInfo.timeAllowed));
  const [publishStatus, setPublishStatus] = useState('');

  const isBooklet = paperInfo.paperFormat === 'answer_booklet';

  // Total marks tally & estimated time
  const totalAllocatedMarks = questions.reduce((sum, q) => sum + (Number(q.marks) || 1), 0);
  const estimatedMinutes = estimatePaperDurationMinutes(questions);
  const allowedMinutes = parseTimeAllowedMinutes(paperInfo.timeAllowed);

  // Bloom's Taxonomy breakdown
  const bloomCounts = BLOOM_LEVELS.reduce((acc, lvl) => {
    acc[lvl] = questions.filter((q) => (q.bloomLevel || '').toLowerCase() === lvl.toLowerCase()).length;
    return acc;
  }, {});
  const totalBloomTagged = Object.values(bloomCounts).reduce((s, c) => s + c, 0);

  // Group questions by type order
  const typeOrder = ['mcq', 'assertion_reason', 'fillups', 'true_false', 'matching', 'vsa', 'sa', 'la', 'case_study'];
  const typeLabels = {
    mcq: 'Section A: Multiple Choice Questions',
    assertion_reason: 'Section B: Assertion & Reason Questions',
    fillups: 'Section C: Fill in the Blanks',
    true_false: 'Section D: True / False Statements',
    matching: 'Section E: Match the Following',
    vsa: 'Section F: Very Short Answer Questions',
    sa: 'Section G: Short Answer Questions',
    la: 'Section H: Long Answer Questions',
    case_study: 'Section I: Case Study / Source-Based Questions'
  };

  // Pre-calculate sequential numbering matching section-by-section order
  let runningNumber = 1;
  const questionNumberMap = {};
  const orderedQuestions = [];
  typeOrder.forEach((currType) => {
    const list = questions.filter((q) => q.type === currType);
    list.forEach((q) => {
      questionNumberMap[q.id] = runningNumber++;
      orderedQuestions.push(q);
    });
  });

  // Reorder questions safely within their section
  const moveQuestionInSection = (sectionQuestions, currQuestionId, direction) => {
    if (isFinalized) return;
    const sIdx = sectionQuestions.findIndex((item) => item.id === currQuestionId);
    const targetIdx = sIdx + direction;
    if (targetIdx < 0 || targetIdx >= sectionQuestions.length) return;

    const masterIdx1 = questions.findIndex((q) => q.id === currQuestionId);
    const targetQuestionId = sectionQuestions[targetIdx].id;
    const masterIdx2 = questions.findIndex((q) => q.id === targetQuestionId);

    const nextList = [...questions];
    const temp = nextList[masterIdx1];
    nextList[masterIdx1] = nextList[masterIdx2];
    nextList[masterIdx2] = temp;
    setQuestions(nextList);
  };

  // Delete question
  const deleteQuestion = (id) => {
    if (isFinalized) return;
    setQuestions(questions.filter((q) => q.id !== id));
  };

  // Update question inline
  const updateQuestion = (id, field, value) => {
    if (isFinalized) return;
    setQuestions(questions.map((q) => (q.id === id ? { ...q, [field]: value } : q)));
  };

  // Regenerate a single question via AI without losing the rest of the paper
  const handleRegenerateSingle = async (questionToReplace) => {
    if (isFinalized || regeneratingQuestionId) return;
    setRegeneratingQuestionId(questionToReplace.id);
    if (editingQuestionId === questionToReplace.id) {
      setEditingQuestionId(null);
    }

    try {
      const replacement = onRegenerateQuestion
        ? await onRegenerateQuestion(questionToReplace)
        : await regenerateSingleQuestionWithAi({
            question: questionToReplace,
            subject: paperInfo.subject || 'General',
            classLevel: paperInfo.classLevel || 'Class 10'
          });

      setQuestions((prev) =>
        prev.map((q) => (q.id === questionToReplace.id ? replacement : q))
      );
    } catch (err) {
      alert(`Could not regenerate question: ${err.message}`);
    } finally {
      setRegeneratingQuestionId(null);
    }
  };

  // Finalize confirmation
  const handleFinalize = () => {
    setIsFinalized(true);
    setEditingQuestionId(null);
    setShowFinalizeConfirmModal(false);
  };

  // Export to Word (.docx)
  const handleExportWord = async () => {
    setIsExporting(true);
    try {
      await exportPaperToDocx({
        paperInfo,
        questions,
        isAnswerBooklet: isBooklet,
        includeAnswerKey: showAnswerKey,
        customSectionTitles
      });
    } catch (err) {
      console.error('Word export error:', err);
      alert('Error exporting to Word file. Please try again.');
    } finally {
      setIsExporting(false);
    }
  };

  const handleSavePaper = () => {
    savePaperToStorage({
      title: `${paperInfo.classLevel || ''} ${paperInfo.examName || 'Exam'}`,
      paperInfo,
      questions
    });
    setSavedNotice('Saved!');
    setTimeout(() => setSavedNotice(''), 2500);
  };

  const handleOpenPublishModal = async () => {
    const user = getStoredLmsUser();
    const org = getStoredOrgSession();
    setPublishTitle(paperInfo.examName || 'Classroom Test');
    setPublishMinutes(parseTimeAllowedMinutes(paperInfo.timeAllowed));
    setPublishStatus('');
    setShowPublishModal(true);
    if (user?.id) {
      const list = await listTeacherClassrooms(user.id, org?.token).catch(() => []);
      setTeacherClassrooms(list);
      if (list.length > 0) setPublishClassroomId(list[0].id);
    }
  };

  const handlePublishTest = async (e) => {
    e.preventDefault();
    const user = getStoredLmsUser();
    if (!user?.id || !publishClassroomId) return;
    try {
      const test = await publishTestToClassroom({
        classroomId: publishClassroomId,
        teacherId: user.id,
        title: publishTitle,
        paperInfo,
        questions,
        timeAllowedMinutes: publishMinutes
      });
      setPublishStatus(`Published "${test.title}" to ${test.classroomName} (${test.classroomCode})!`);
    } catch (err) {
      setPublishStatus(`Error: ${err.message}`);
    }
  };

  const handleGenerateSets = () => {
    const variants = {
      'Set A': questions,
      'Set B': shuffleQuestionsForSet(questions),
      'Set C': shuffleQuestionsForSet(questions),
      'Set D': shuffleQuestionsForSet(questions)
    };
    setSetVariants(variants);
    setActiveSetLabel('Set A');
    if (setPaperInfo) {
      setPaperInfo((prev) => ({ ...prev, set: 'Set A' }));
    }
  };

  const handleSelectSet = (label) => {
    if (!setVariants?.[label]) return;
    setActiveSetLabel(label);
    setQuestions(setVariants[label]);
    if (setPaperInfo) {
      setPaperInfo((prev) => ({ ...prev, set: label }));
    }
  };

  const handleBatchZipDownload = async () => {
    setIsExporting(true);
    try {
      const variants = setVariants || {
        'Set A': questions,
        'Set B': shuffleQuestionsForSet(questions)
      };
      const setADocx = await generateDocxBlob({
        paperInfo: { ...paperInfo, set: 'Set A' },
        questions: variants['Set A'],
        isAnswerBooklet: isBooklet,
        includeAnswerKey: false,
        customSectionTitles
      });
      const setBDocx = await generateDocxBlob({
        paperInfo: { ...paperInfo, set: 'Set B' },
        questions: variants['Set B'],
        isAnswerBooklet: isBooklet,
        includeAnswerKey: false,
        customSectionTitles
      });
      const answerKeyDocx = await generateDocxBlob({
        paperInfo: { ...paperInfo, set: 'Set A (Marking Scheme)' },
        questions: variants['Set A'],
        isAnswerBooklet: false,
        includeAnswerKey: true,
        customSectionTitles
      });
      const { buildInteractiveQuizHtml } = await import('../utils/examExtras');
      const quizHtml = buildInteractiveQuizHtml({ paperInfo, questions: variants['Set A'] });
      const zipBlob = await createZipBlob([
        { name: 'Question_Paper_Set_A.docx', data: setADocx },
        { name: 'Question_Paper_Set_B.docx', data: setBDocx },
        { name: 'Teacher_Answer_Key.docx', data: answerKeyDocx },
        { name: 'Student_Practice_Quiz.html', data: quizHtml },
        { name: 'ExamCraft_Backup.json', data: JSON.stringify({ paperInfo, questions: variants['Set A'] }, null, 2) }
      ]);
      const baseName = (paperInfo.examName || 'ExamCraft_Bundle').replace(/[^a-zA-Z0-9_-]/g, '_');
      saveAs(zipBlob, `${baseName}_Print_Bundle.zip`);
    } catch (err) {
      alert(`Batch ZIP export error: ${err.message}`);
    } finally {
      setIsExporting(false);
    }
  };

  // Export to PDF
  const handleExportPdf = async () => {
    setIsExporting(true);
    const fileName = `${(paperInfo.examName || 'Paper').replace(/\s+/g, '_')}_${paperInfo.classLevel || 'Class'}_Set_${paperInfo.set || 'A'}.pdf`;
    try {
      await exportPaperToPdf('printable-paper-sheet', fileName);
    } finally {
      setIsExporting(false);
    }
  };

  // Print paper directly
  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6 pb-20">
      {/* Top Action Control Toolbar */}
      <div className="bg-white rounded-2xl p-4 sm:p-6 shadow-sm border border-slate-200 no-print">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2 sm:gap-3">
              <h2 className="text-lg sm:text-xl font-bold text-slate-900">
                Step 5: Question Paper View & Finalization
              </h2>
              {isFinalized ? (
                <span className="px-3 py-1 bg-emerald-100 text-emerald-800 border border-emerald-300 rounded-full text-xs font-bold flex items-center gap-1.5 shadow-2xs">
                  <Lock className="w-3.5 h-3.5" />
                  FINALIZED & LOCKED
                </span>
              ) : (
                <span className="px-3 py-1 bg-amber-100 text-amber-800 border border-amber-300 rounded-full text-xs font-bold flex items-center gap-1.5">
                  <Edit3 className="w-3.5 h-3.5" />
                  DRAFT (EDITABLE)
                </span>
              )}
            </div>
            <p className="text-xs text-slate-500 mt-1">
              {isFinalized
                ? "Paper is locked. Teachers cannot edit once finalized. Ready to print or export to Word / PDF."
                : "You can edit questions, reorder, adjust marks, or finalize when ready."}
            </p>
          </div>

          {/* Action Buttons */}
          <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2 w-full lg:w-auto">
            {/* Finalize Button / Status */}
            {!isFinalized ? (
              <button
                type="button"
                onClick={() => setShowFinalizeConfirmModal(true)}
                className="flex-1 sm:flex-initial px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-md hover:shadow-lg transition flex items-center justify-center gap-2"
              >
                <Lock className="w-4 h-4" />
                <span>Finalize Exam</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  if (confirm('Create an editable revision copy of this question paper?')) {
                    setIsFinalized(false);
                  }
                }}
                className="flex-1 sm:flex-initial px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold border border-slate-300 flex items-center justify-center gap-1.5 transition"
                title="Unlock as new draft revision"
              >
                <Copy className="w-3.5 h-3.5" />
                <span>Duplicate Draft</span>
              </button>
            )}

            {/* Answer Key Toggle */}
            <button
              type="button"
              onClick={() => setShowAnswerKey(!showAnswerKey)}
              className={`flex-1 sm:flex-initial px-3 py-2 rounded-xl text-xs font-semibold border transition flex items-center justify-center gap-1.5 ${
                showAnswerKey
                  ? 'bg-indigo-50 border-indigo-300 text-indigo-700'
                  : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-50'
              }`}
            >
              <Eye className="w-3.5 h-3.5" />
              <span>{showAnswerKey ? 'Hide Key' : 'Answer Key'}</span>
            </button>

            {/* Print Button */}
            <button
              type="button"
              onClick={handlePrint}
              className="flex-1 sm:flex-initial px-3.5 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold shadow-xs transition flex items-center justify-center gap-1.5"
            >
              <Printer className="w-4 h-4" />
              <span>Print</span>
            </button>

            {/* Save as Word File (.docx) */}
            <button
              type="button"
              onClick={handleExportWord}
              disabled={isExporting}
              className="flex-1 sm:flex-initial px-3.5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-xs transition flex items-center justify-center gap-1.5 disabled:opacity-60"
            >
              <FileDown className="w-4 h-4" />
              <span>Word (.docx)</span>
            </button>

            {/* Save as PDF */}
            <button
              type="button"
              onClick={handleExportPdf}
              disabled={isExporting}
              className="flex-1 sm:flex-initial px-3.5 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold shadow-xs transition flex items-center justify-center gap-1.5 disabled:opacity-60"
            >
              <FileText className="w-4 h-4" />
              <span>PDF</span>
            </button>

            {/* Save Paper to Library */}
            <button
              type="button"
              onClick={handleSavePaper}
              className="flex-1 sm:flex-initial px-3 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold shadow-xs transition flex items-center justify-center gap-1.5"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{savedNotice || 'Save Paper'}</span>
            </button>

            {/* Interactive Quiz HTML */}
            <button
              type="button"
              onClick={() => exportInteractiveQuizHtml({ paperInfo, questions })}
              className="flex-1 sm:flex-initial px-3 py-2 bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-300 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5"
              title="Download self-grading HTML student quiz"
            >
              <Gamepad2 className="w-3.5 h-3.5" />
              <span>Quiz HTML</span>
            </button>

            {/* Batch ZIP Download */}
            <button
              type="button"
              onClick={handleBatchZipDownload}
              disabled={isExporting}
              className="flex-1 sm:flex-initial px-3 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-xl text-xs font-bold shadow-xs transition flex items-center justify-center gap-1.5 disabled:opacity-60"
              title="Download Set A + Set B + Answer Key + Quiz HTML + JSON in a single ZIP"
            >
              <PackageOpen className="w-3.5 h-3.5" />
              <span>Batch ZIP</span>
            </button>

            {/* Publish Test to Classroom */}
            <button
              type="button"
              onClick={handleOpenPublishModal}
              className="flex-1 sm:flex-initial px-3 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-xs transition flex items-center justify-center gap-1.5"
              title="Publish this test directly to a classroom for students to attend"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Publish to Class</span>
            </button>
          </div>
        </div>

        {/* Layout, Multi-Set & Visual Options Bar */}
        <div className="mt-3 pt-3 border-t border-slate-100 flex flex-wrap items-center gap-2 text-xs">
          <button
            type="button"
            onClick={handleGenerateSets}
            className="px-2.5 py-1.5 rounded-lg border border-indigo-200 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold flex items-center gap-1.5 transition"
          >
            <Shuffle className="w-3.5 h-3.5" />
            <span>{setVariants ? 'Re-shuffle Sets A–D' : 'Generate Sets A/B/C/D'}</span>
          </button>

          {setVariants && (
            <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-lg">
              {['Set A', 'Set B', 'Set C', 'Set D'].map((lbl) => (
                <button
                  key={lbl}
                  type="button"
                  onClick={() => handleSelectSet(lbl)}
                  className={`px-2 py-0.5 rounded text-[11px] font-bold transition ${
                    activeSetLabel === lbl ? 'bg-indigo-600 text-white' : 'text-slate-600 hover:bg-white'
                  }`}
                >
                  {lbl}
                </button>
              ))}
            </div>
          )}

          <button
            type="button"
            onClick={() => setShowBoardCover(!showBoardCover)}
            className={`px-2.5 py-1.5 rounded-lg border font-semibold flex items-center gap-1.5 transition ${
              showBoardCover ? 'bg-slate-900 text-white border-slate-900' : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
            }`}
          >
            <BookOpenCheck className="w-3.5 h-3.5" />
            <span>Board Cover</span>
          </button>

          <button
            type="button"
            onClick={() => setShowWatermark(!showWatermark)}
            className={`px-2.5 py-1.5 rounded-lg border font-semibold flex items-center gap-1.5 transition ${
              showWatermark ? 'bg-slate-900 text-white border-slate-900' : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
            }`}
          >
            <Stamp className="w-3.5 h-3.5" />
            <span>Watermark</span>
          </button>

          <button
            type="button"
            onClick={() => setCompactTwoColumn(!compactTwoColumn)}
            className={`px-2.5 py-1.5 rounded-lg border font-semibold flex items-center gap-1.5 transition ${
              compactTwoColumn ? 'bg-slate-900 text-white border-slate-900' : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
            }`}
          >
            <Columns2 className="w-3.5 h-3.5" />
            <span>2-Col Print</span>
          </button>
        </div>

        {/* Paper Format, Time Estimator & Bloom's Distribution */}
        <div className="mt-3 pt-3 border-t border-slate-100 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs text-slate-600">
          <div className="flex flex-wrap items-center gap-3">
            <span className="flex items-center gap-1.5">
              <span className="font-bold text-slate-900">Format:</span>
              {isBooklet ? (
                <span className="text-indigo-700 font-semibold bg-indigo-50 px-2 py-0.5 rounded border border-indigo-200">
                  Question Paper + Answer Booklet
                </span>
              ) : (
                <span className="text-slate-700 font-semibold bg-slate-100 px-2 py-0.5 rounded border border-slate-200">
                  Question Paper Only
                </span>
              )}
            </span>

            <span>
              <span className="font-bold text-slate-900">Questions:</span> {questions.length} Total
            </span>

            <span className={`flex items-center gap-1 font-semibold px-2 py-0.5 rounded ${
              estimatedMinutes > allowedMinutes ? 'bg-amber-100 text-amber-800' : 'bg-emerald-50 text-emerald-700'
            }`}>
              <Clock className="w-3.5 h-3.5" />
              <span>Est. {estimatedMinutes}m / {allowedMinutes}m</span>
            </span>
          </div>

          <div className="flex items-center gap-2 self-end sm:self-center">
            <span className="font-bold text-slate-900">Marks:</span>
            <span className={`font-bold px-2 py-0.5 rounded ${
              totalAllocatedMarks === paperInfo.maxMarks
                ? 'bg-emerald-100 text-emerald-800'
                : 'bg-amber-100 text-amber-800'
            }`}>
              {totalAllocatedMarks} / {paperInfo.maxMarks} Marks
            </span>
          </div>
        </div>

        {totalBloomTagged > 0 && (
          <div className="mt-2.5 pt-2.5 border-t border-slate-100 flex flex-wrap items-center gap-2 text-[11px]">
            <span className="font-bold text-slate-600 uppercase">Bloom&apos;s Mix:</span>
            {BLOOM_LEVELS.map((lvl) => (
              <span key={lvl} className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-semibold">
                {lvl}: {bloomCounts[lvl]}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* ========================================================== */}
      {/* REALISTIC A4 QUESTION PAPER SHEET (PRINTABLE CONTAINER)    */}
      {/* ========================================================== */}
      <div className="overflow-x-auto touch-scroll pb-4">
        <div
          id="printable-paper-sheet"
          className="relative overflow-hidden bg-white rounded-2xl shadow-xl border border-slate-200 p-4 sm:p-8 md:p-12 font-serif text-slate-900 paper-page min-w-[320px]"
          style={{ fontFamily: '"Crimson Pro", "Times New Roman", Times, serif' }}
        >
          {/* Optional School Watermark */}
          {showWatermark && (
            <div className="pointer-events-none select-none absolute inset-0 flex items-center justify-center overflow-hidden opacity-[0.06]">
              <span className="text-5xl sm:text-7xl font-black uppercase tracking-widest text-slate-900 -rotate-30 whitespace-nowrap">
                {paperInfo.schoolName || 'EXAMCRAFT'}
              </span>
            </div>
          )}

          {/* Optional Board-Style Front Cover Sheet */}
          {showBoardCover && (
            <div className="mb-8 p-5 border-2 border-slate-900 rounded-xl bg-slate-50/40 font-sans space-y-4">
              <div className="flex justify-between items-center border-b border-slate-400 pb-2 text-xs font-bold uppercase tracking-wider">
                <span>Board Examination Candidate Cover Sheet</span>
                <span>{paperInfo.set || 'Set A'}</span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                <div><span className="font-bold">Roll No:</span> ____________</div>
                <div><span className="font-bold">Class/Sec:</span> {paperInfo.classLevel}</div>
                <div><span className="font-bold">Max Marks:</span> {paperInfo.maxMarks}</div>
                <div><span className="font-bold">Time:</span> {paperInfo.timeAllowed}</div>
              </div>
              <div className="text-xs"><span className="font-bold">Candidate Name:</span> ________________________________________</div>
              <div className="flex justify-between text-[11px] text-slate-600 pt-2 border-t border-slate-300">
                <span>Candidate Sign: __________________</span>
                <span>Invigilator Sign: __________________</span>
              </div>
            </div>
          )}
          {/* Top Header */}
          <div className="border-b-2 border-slate-900 pb-4 text-center relative">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 sm:gap-4">
              {/* Optional Logo on Left */}
              {paperInfo.hasLogo && paperInfo.logoUrl ? (
                <div className="w-16 h-16 sm:w-20 sm:h-20 flex-shrink-0 flex items-center justify-center">
                  <img
                    src={paperInfo.logoUrl}
                    alt="School Crest"
                    className="max-h-16 max-w-16 sm:max-h-20 sm:max-w-20 object-contain"
                  />
                </div>
              ) : (
                <div className="w-16 hidden sm:block"></div>
              )}

              {/* School Name & Exam Title */}
              <div className="flex-1 text-center">
                <h1 className="text-xl sm:text-2xl md:text-3xl font-extrabold uppercase tracking-tight text-slate-950">
                  {paperInfo.schoolName || 'ACADEMIC INSTITUTION'}
                </h1>
                <h2 className="text-base sm:text-lg md:text-xl font-bold uppercase tracking-wide text-slate-800 mt-1">
                  {paperInfo.examName || 'EXAMINATION'} {paperInfo.session ? `(${paperInfo.session})` : ''}
                </h2>
                {isBooklet && (
                  <p className="text-[11px] sm:text-xs font-bold uppercase tracking-widest text-indigo-900 mt-1 font-sans">
                    [ QUESTION PAPER CUM ANSWER BOOKLET ]
                  </p>
                )}
              </div>

              {/* Right Spacer or Set Badge */}
              <div className="w-auto sm:w-20 flex-shrink-0 text-center sm:text-right">
                <span className="inline-block border-2 border-slate-900 px-2.5 py-0.5 sm:px-3 sm:py-1 font-bold text-xs sm:text-sm tracking-wider uppercase">
                  {paperInfo.set || 'SET A'}
                </span>
              </div>
            </div>

            {/* Subheader Metadata Row */}
            <div className="mt-4 pt-3 border-t border-slate-300 grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs sm:text-sm font-sans font-semibold text-slate-800">
              <div className="text-left">
                <span>CLASS: </span>
                <span className="font-bold">{paperInfo.classLevel || 'Class 10'}</span>
              </div>
              <div className="text-center sm:text-left">
                <span>TIME: </span>
                <span className="font-bold">{paperInfo.timeAllowed || '3 Hours'}</span>
              </div>
              <div className="text-center sm:text-right">
                <span>SET: </span>
                <span className="font-bold">{paperInfo.set || 'Set A'}</span>
              </div>
              <div className="text-right">
                <span>MAX. MARKS: </span>
                <span className="font-bold">{paperInfo.maxMarks || 80}</span>
              </div>
            </div>
          </div>

          {/* Student Credential Fields (Especially essential for Answer Booklet) */}
          <div className="mt-4 p-3 border border-slate-300 rounded-lg font-sans text-xs grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 bg-slate-50/50">
            <div>
              <span className="font-bold text-slate-700">Student's Name:</span>
              <div className="border-b border-dotted border-slate-400 mt-3"></div>
            </div>
            <div>
              <span className="font-bold text-slate-700">Roll Number:</span>
              <div className="border-b border-dotted border-slate-400 mt-3"></div>
            </div>
            <div>
              <span className="font-bold text-slate-700">Section:</span>
              <div className="border-b border-dotted border-slate-400 mt-3"></div>
            </div>
            <div>
              <span className="font-bold text-slate-700">Invigilator Sign:</span>
              <div className="border-b border-dotted border-slate-400 mt-3"></div>
            </div>
          </div>

        {/* General Instructions */}
        <div className="mt-4 p-4 border border-slate-400 rounded-lg text-xs font-sans leading-relaxed bg-slate-50/30">
          <p className="font-bold uppercase tracking-wider text-slate-900 mb-1 underline">
            General Instructions:
          </p>
          <ul className="list-disc pl-5 space-y-0.5 text-slate-700">
            {paperInfo.instructions ? (
              paperInfo.instructions.split('\n').filter(Boolean).map((inst, i) => (
                <li key={i}>{inst.trim()}</li>
              ))
            ) : (
              <>
                <li>Read all instructions and questions carefully before writing your answers.</li>
                <li>All questions are compulsory unless internal choice is specified.</li>
                {isBooklet ? (
                  <li className="font-semibold text-indigo-900">
                    Write answers strictly within the specified ruled lines / answer space under each question.
                  </li>
                ) : (
                  <li>Write all answers legibly on your separate answer sheet.</li>
                )}
                <li>Marks for each question are mentioned on the right side.</li>
              </>
            )}
          </ul>
        </div>

        {/* ========================================================== */}
        {/* QUESTIONS BODY SECTIONS                                     */}
        {/* ========================================================== */}
        <div className="mt-8 space-y-8">
          {typeOrder.map((currType) => {
            const sectionQuestions = questions.filter((q) => q.type === currType);
            if (sectionQuestions.length === 0) return null;

            return (
              <div key={currType} className="space-y-4">
                {/* Section Header (Click to Rename / Add Section Instructions) */}
                <div className="border-b-2 border-slate-800 pb-1.5">
                  {editingSectionKey === currType && !isFinalized ? (
                    <div className="no-print space-y-2 font-sans bg-indigo-50/60 p-2.5 rounded-lg border border-indigo-200">
                      <input
                        type="text"
                        value={customSectionTitles[currType] ?? (typeLabels[currType] || currType.toUpperCase())}
                        onChange={(e) => setCustomSectionTitles((prev) => ({ ...prev, [currType]: e.target.value }))}
                        className="w-full px-2.5 py-1 text-xs font-bold border border-slate-300 rounded bg-white"
                      />
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          value={customSectionNotes[currType] || ''}
                          onChange={(e) => setCustomSectionNotes((prev) => ({ ...prev, [currType]: e.target.value }))}
                          placeholder="Optional section instruction (e.g. Attempt any 5 out of 6)"
                          className="flex-1 px-2.5 py-1 text-xs border border-slate-300 rounded bg-white"
                        />
                        <button
                          type="button"
                          onClick={() => setEditingSectionKey(null)}
                          className="px-3 py-1 bg-indigo-600 text-white rounded text-xs font-bold"
                        >
                          Done
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <h3 className="font-sans font-bold text-sm uppercase tracking-wider text-slate-900">
                          {customSectionTitles[currType] || typeLabels[currType] || currType.toUpperCase()}
                        </h3>
                        {customSectionNotes[currType] && (
                          <p className="font-sans text-xs italic text-slate-600 mt-0.5">
                            {customSectionNotes[currType]}
                          </p>
                        )}
                      </div>
                      {!isFinalized && (
                        <button
                          type="button"
                          onClick={() => setEditingSectionKey(currType)}
                          className="no-print text-[11px] font-sans font-semibold text-indigo-600 hover:underline"
                        >
                          Rename / Note
                        </button>
                      )}
                    </div>
                  )}
                </div>

                {/* Section Questions */}
                <div className={compactTwoColumn ? 'grid grid-cols-1 md:grid-cols-2 gap-4' : 'space-y-6'}>
                  {sectionQuestions.map((q, sIdx) => {
                    const qNumber = questionNumberMap[q.id] || (sIdx + 1);
                    const isEditing = editingQuestionId === q.id && !isFinalized;

                    return (
                      <div
                        key={q.id}
                        className={`group relative p-3 rounded-xl transition ${
                          isEditing
                            ? 'bg-indigo-50/70 border border-indigo-300'
                            : 'hover:bg-slate-50/50'
                        }`}
                      >
                        {/* Teacher Edit Controls (ONLY DISPLAYED IF NOT FINALIZED) */}
                        {!isFinalized && (
                          <div className="no-print absolute top-2 right-2 flex items-center gap-1 opacity-80 group-hover:opacity-100 transition">
                            <button
                              type="button"
                              onClick={() => moveQuestionInSection(sectionQuestions, q.id, -1)}
                              disabled={sIdx === 0}
                              className="p-1 text-slate-500 hover:text-slate-900 disabled:opacity-30 rounded hover:bg-slate-200"
                              title="Move Question Up"
                            >
                              <MoveUp className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => moveQuestionInSection(sectionQuestions, q.id, 1)}
                              disabled={sIdx === sectionQuestions.length - 1}
                              className="p-1 text-slate-500 hover:text-slate-900 disabled:opacity-30 rounded hover:bg-slate-200"
                              title="Move Question Down"
                            >
                              <MoveDown className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleRegenerateSingle(q)}
                              disabled={Boolean(regeneratingQuestionId)}
                              className={`p-1 rounded transition ${
                                regeneratingQuestionId === q.id
                                  ? 'bg-indigo-100 text-indigo-700'
                                  : 'text-slate-500 hover:text-indigo-600 hover:bg-slate-200 disabled:opacity-40'
                              }`}
                              title="Regenerate This Question with AI"
                            >
                              <RefreshCw
                                className={`w-3.5 h-3.5 ${
                                  regeneratingQuestionId === q.id ? 'animate-spin' : ''
                                }`}
                              />
                            </button>
                            <button
                              type="button"
                              onClick={() => setEditingQuestionId(isEditing ? null : q.id)}
                              className={`p-1 rounded transition ${
                                isEditing ? 'bg-indigo-600 text-white' : 'text-slate-500 hover:text-indigo-600 hover:bg-slate-200'
                              }`}
                              title="Edit Question Text & Marks"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => deleteQuestion(q.id)}
                              className="p-1 text-slate-400 hover:text-rose-600 rounded hover:bg-slate-200"
                              title="Remove Question"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        )}

                        {/* Question Text Row */}
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex items-start gap-2 flex-1">
                            <span className="font-bold text-base text-slate-900 font-sans min-w-[2.5rem]">
                              Q{qNumber}.
                            </span>

                            {isEditing ? (
                              <div className="space-y-3 flex-1 font-sans">
                                <div>
                                  <label className="text-[11px] font-bold text-slate-600 uppercase">Question Text</label>
                                  <textarea
                                    rows={2}
                                    value={q.text}
                                    onChange={(e) => updateQuestion(q.id, 'text', e.target.value)}
                                    className="w-full p-2 text-sm border rounded-lg focus:ring-1 focus:ring-indigo-500"
                                  />
                                </div>

                                {q.type === 'case_study' && (
                                  <div>
                                    <label className="text-[11px] font-bold text-slate-600 uppercase">Case Study Passage</label>
                                    <textarea
                                      rows={3}
                                      value={q.passage || ''}
                                      onChange={(e) => updateQuestion(q.id, 'passage', e.target.value)}
                                      className="w-full p-2 text-sm border rounded-lg focus:ring-1 focus:ring-indigo-500"
                                    />
                                  </div>
                                )}

                                <div className="flex items-center gap-4 text-xs">
                                  <div>
                                    <label className="font-bold text-slate-600 mr-1">Marks:</label>
                                    <input
                                      type="number"
                                      min="1"
                                      max="20"
                                      value={q.marks}
                                      onChange={(e) => updateQuestion(q.id, 'marks', Number(e.target.value))}
                                      className="w-16 p-1 border rounded"
                                    />
                                  </div>
                                  {isBooklet && (
                                    <div>
                                      <label className="font-bold text-slate-600 mr-1">Answer Lines:</label>
                                      <input
                                        type="number"
                                        min="1"
                                        max="30"
                                        value={q.answerLinesCount || 3}
                                        onChange={(e) => updateQuestion(q.id, 'answerLinesCount', Number(e.target.value))}
                                        className="w-16 p-1 border rounded"
                                      />
                                    </div>
                                  )}
                                  <div>
                                    <label className="font-bold text-slate-600 mr-1">Bloom:</label>
                                    <select
                                      value={q.bloomLevel || 'Understand'}
                                      onChange={(e) => updateQuestion(q.id, 'bloomLevel', e.target.value)}
                                      className="p-1 border rounded bg-white"
                                    >
                                      {BLOOM_LEVELS.map((lvl) => (
                                        <option key={lvl} value={lvl}>{lvl}</option>
                                      ))}
                                    </select>
                                  </div>
                                  <label className="cursor-pointer px-2 py-1 border border-slate-300 rounded bg-white hover:bg-slate-50 font-semibold text-slate-700 flex items-center gap-1">
                                    <ImageIcon className="w-3 h-3" />
                                    <span>{q.imageUrl ? 'Change Diagram' : 'Add Diagram'}</span>
                                    <input
                                      type="file"
                                      accept="image/*"
                                      className="hidden"
                                      onChange={(e) => {
                                        const file = e.target.files?.[0];
                                        if (!file) return;
                                        const reader = new FileReader();
                                        reader.onload = () => updateQuestion(q.id, 'imageUrl', String(reader.result || ''));
                                        reader.readAsDataURL(file);
                                      }}
                                    />
                                  </label>
                                  {q.imageUrl && (
                                    <button
                                      type="button"
                                      onClick={() => updateQuestion(q.id, 'imageUrl', undefined)}
                                      className="text-rose-600 font-semibold hover:underline"
                                    >
                                      Remove Diagram
                                    </button>
                                  )}
                                  <button
                                    type="button"
                                    onClick={() => setEditingQuestionId(null)}
                                    className="ml-auto px-3 py-1 bg-indigo-600 text-white rounded text-xs font-semibold"
                                  >
                                    Done
                                  </button>
                                </div>
                              </div>
                            ) : (
                              <p className="text-base text-slate-900 leading-relaxed flex-1">
                                {q.text}
                              </p>
                            )}
                          </div>

                          {/* Marks on right side */}
                          <div className="font-sans font-bold text-sm text-slate-900 flex-shrink-0 text-right min-w-[4rem]">
                            [{q.marks} Mark{q.marks > 1 ? 's' : ''}]
                          </div>
                        </div>

                        {/* Question Diagram / Figure Display */}
                        {q.imageUrl && (
                          <div className="mt-3 ml-3 sm:ml-10">
                            <img
                              src={q.imageUrl}
                              alt="Question Diagram"
                              className="max-h-48 rounded-lg border border-slate-200 object-contain"
                            />
                          </div>
                        )}

                        {/* Assertion & Reason Statements */}
                        {q.type === 'assertion_reason' && (
                          <div className="mt-2.5 ml-3 sm:ml-10 space-y-1 text-sm text-slate-800">
                            {q.assertion && (
                              <p><span className="font-bold">Assertion (A):</span> {q.assertion}</p>
                            )}
                            {q.reason && (
                              <p><span className="font-bold">Reason (R):</span> {q.reason}</p>
                            )}
                          </div>
                        )}

                        {/* MCQ & Assertion-Reason Options Display */}
                        {(q.type === 'mcq' || q.type === 'assertion_reason') && q.options && (
                          <div className="mt-2.5 ml-3 sm:ml-10 grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm">
                            {q.options.map((opt, i) => (
                              <div key={i} className="flex items-center gap-1.5">
                                <span className="text-slate-800">{opt}</span>
                              </div>
                            ))}
                          </div>
                        )}

                        {/* Matching Pairs Display */}
                        {q.type === 'matching' && q.matchPairs && (
                          <div className="mt-3 ml-3 sm:ml-10 border border-slate-300 rounded-lg overflow-x-auto text-sm">
                            <table className="w-full font-sans text-xs">
                              <thead className="bg-slate-100 font-bold border-b border-slate-300">
                                <tr>
                                  <th className="py-1.5 px-3 text-left w-1/2">Column A</th>
                                  <th className="py-1.5 px-3 text-left w-1/2">Column B</th>
                                </tr>
                              </thead>
                              <tbody>
                                {q.matchPairs.map((pair, idx) => (
                                  <tr key={idx} className="border-b border-slate-200 last:border-none">
                                    <td className="py-1.5 px-3 font-medium text-slate-800">{pair.left}</td>
                                    <td className="py-1.5 px-3 text-slate-700">{pair.right}</td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        )}

                        {/* Case Study Passage & Sub-Questions Display */}
                        {q.type === 'case_study' && (
                          <div className="mt-3 ml-3 sm:ml-10 space-y-3">
                            {q.passage && (
                              <div className="p-3.5 bg-slate-50 border-l-4 border-indigo-500 rounded-r-lg text-sm text-slate-800 leading-relaxed whitespace-pre-line">
                                {q.passage}
                              </div>
                            )}
                            {Array.isArray(q.subQuestions) && q.subQuestions.length > 0 && (
                              <div className="space-y-2 pl-1">
                                {q.subQuestions.map((sub, sIdx) => (
                                  <div key={sIdx} className="flex items-start justify-between gap-3 text-sm text-slate-900">
                                    <div className="flex-1">
                                      <span className="font-bold mr-1.5">{sub.label || `(${String.fromCharCode(105 + sIdx)})`}</span>
                                      <span>{sub.text}</span>
                                      {Array.isArray(sub.options) && sub.options.length > 0 && (
                                        <div className="mt-1 ml-5 grid grid-cols-1 sm:grid-cols-2 gap-1 text-xs text-slate-700">
                                          {sub.options.map((opt, oIdx) => (
                                            <span key={oIdx}>{opt}</span>
                                          ))}
                                        </div>
                                      )}
                                    </div>
                                    {sub.marks && (
                                      <span className="font-sans text-xs font-semibold text-slate-600 flex-shrink-0">
                                        [{sub.marks}M]
                                      </span>
                                    )}
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        )}

                        {/* ======================================================= */}
                        {/* ANSWER BOOKLET WRITING SPACE (RULED LINES FOR STUDENTS) */}
                        {/* ======================================================= */}
                        {isBooklet && (
                          <div className="mt-3 ml-8 pt-1">
                            <span className="text-xs font-sans font-bold text-slate-500 italic block mb-1">
                              Answer:
                            </span>
                            <div className="space-y-2">
                              {[...Array(q.answerLinesCount || (q.type === 'la' ? 10 : q.type === 'case_study' ? 8 : q.type === 'sa' ? 6 : q.type === 'vsa' ? 3 : 1))].map((_, lineIdx) => (
                                <div key={lineIdx} className="answer-ruled-line"></div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>

        {/* Paper End Mark */}
        <div className="mt-12 pt-6 border-t border-slate-300 text-center font-sans text-xs font-bold text-slate-500 uppercase tracking-widest">
          --- End of Question Paper ---
        </div>

        {/* ========================================================== */}
        {/* OPTIONAL TEACHER'S ANSWER KEY (PRINTABLE IF ACTIVE)       */}
        {/* ========================================================== */}
        {showAnswerKey && (
          <div className="mt-16 pt-8 border-t-2 border-dashed border-slate-400 font-sans">
            <div className="text-center mb-6">
              <span className="px-3 py-1 bg-indigo-100 text-indigo-900 rounded font-bold text-xs uppercase tracking-wider">
                CONFIDENTIAL TEACHER COPY
              </span>
              <h3 className="text-xl font-bold text-slate-900 mt-2">
                Official Answer Key & Marking Scheme
              </h3>
            </div>

            <div className="space-y-4">
              {orderedQuestions.map((q) => (
                <div key={q.id} className="p-3 bg-slate-50 rounded-lg border border-slate-200 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-900">
                      Q{questionNumberMap[q.id]}. ({q.type.toUpperCase()})
                    </span>
                    <span className="font-semibold text-slate-600">
                      {q.marks} Mark{q.marks > 1 ? 's' : ''}
                    </span>
                  </div>
                  <p className="mt-1 text-slate-700 italic">
                    <span className="font-bold not-italic text-indigo-800">Model Solution: </span>
                    {q.answer || 'Refer to textbook evaluation rubrics.'}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}
        </div>
      </div>

      {/* Navigation Footer */}
      <div className="flex flex-col-reverse sm:flex-row justify-between items-stretch sm:items-center gap-3 no-print">
        <button
          type="button"
          onClick={onBack}
          className="w-full sm:w-auto justify-center px-5 py-2.5 border border-slate-300 hover:bg-slate-50 text-slate-700 rounded-xl font-semibold text-sm transition flex items-center gap-2"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Question Bank</span>
        </button>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={handlePrint}
            className="w-full sm:w-auto justify-center px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl font-semibold text-sm shadow-md transition flex items-center gap-2"
          >
            <Printer className="w-4 h-4" />
            <span>Print Paper</span>
          </button>
        </div>
      </div>

      {/* PUBLISH TO CLASSROOM MODAL */}
      {showPublishModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 no-print">
          <form onSubmit={handlePublishTest} className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4">
            <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <Send className="w-5 h-5 text-emerald-600" />
              <span>Publish Test to Classroom</span>
            </h3>
            {teacherClassrooms.length === 0 ? (
              <p className="text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-xl p-3">
                You haven&apos;t created any classrooms yet. Open the <strong>Classrooms</strong> tab in the top bar to create a classroom first.
              </p>
            ) : (
              <>
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Select Classroom</label>
                  <select
                    value={publishClassroomId}
                    onChange={(e) => setPublishClassroomId(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm font-semibold bg-white"
                  >
                    {teacherClassrooms.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name} ({c.code})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Test Title</label>
                  <input
                    type="text"
                    required
                    value={publishTitle}
                    onChange={(e) => setPublishTitle(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Time Limit (Minutes)</label>
                  <input
                    type="number"
                    min="5"
                    max="300"
                    value={publishMinutes}
                    onChange={(e) => setPublishMinutes(Number(e.target.value))}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm"
                  />
                </div>
              </>
            )}
            {publishStatus && (
              <p className="text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg p-2.5">
                {publishStatus}
              </p>
            )}
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowPublishModal(false)}
                className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-900"
              >
                Close
              </button>
              {teacherClassrooms.length > 0 && (
                <button
                  type="submit"
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold"
                >
                  Publish Now
                </button>
              )}
            </div>
          </form>
        </div>
      )}

      {/* FINALIZATION CONFIRMATION MODAL */}
      {showFinalizeConfirmModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 space-y-4 border border-slate-200">
            <div className="w-12 h-12 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center mx-auto">
              <Lock className="w-6 h-6" />
            </div>

            <div className="text-center">
              <h3 className="font-bold text-lg text-slate-900">
                Finalize & Lock Question Paper?
              </h3>
              <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                As per examination compliance, <strong>once finalized, teachers cannot edit the question paper</strong>. All questions, marks, and order will be permanently locked for final printing and word/pdf export.
              </p>
            </div>

            <div className="p-3 bg-slate-50 rounded-xl text-xs space-y-1 font-medium text-slate-700 border border-slate-100">
              <div className="flex justify-between">
                <span>School:</span>
                <span className="font-bold">{paperInfo.schoolName}</span>
              </div>
              <div className="flex justify-between">
                <span>Exam:</span>
                <span className="font-bold">{paperInfo.examName}</span>
              </div>
              <div className="flex justify-between">
                <span>Total Marks:</span>
                <span className="font-bold text-indigo-700">{totalAllocatedMarks} / {paperInfo.maxMarks}</span>
              </div>
              <div className="flex justify-between">
                <span>Format:</span>
                <span className="font-bold">{isBooklet ? 'Answer Booklet' : 'Question Only'}</span>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowFinalizeConfirmModal(false)}
                className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-800 rounded-lg"
              >
                Cancel (Keep Editing)
              </button>
              <button
                type="button"
                onClick={handleFinalize}
                className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-lg shadow transition flex items-center gap-1.5"
              >
                <CheckCircle2 className="w-4 h-4" />
                Yes, Finalize Now
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
