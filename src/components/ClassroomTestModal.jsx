import React, { useState, useMemo } from 'react';
import {
  X,
  Sparkles,
  Loader2,
  Clock,
  Calendar,
  Plus,
  Trash2,
  RefreshCw,
  Send,
  ArrowLeft,
  CheckCircle2,
  Shuffle
} from 'lucide-react';
import { getBooksForClass } from '../data/curriculumData';
import {
  generateFullPaperWithAi,
  regenerateSingleQuestionWithAi
} from '../services/aiService';
import { publishTestToClassroom } from '../services/lmsService';

export default function ClassroomTestModal({ classroom, teacher, onClose, onPublished }) {
  const classBooks = useMemo(
    () => getBooksForClass(classroom?.classLevel || 'Class 10'),
    [classroom?.classLevel]
  );

  // Pick book matching classroom subject first
  const defaultBook = useMemo(() => {
    const subj = (classroom?.subject || '').toLowerCase();
    return (
      classBooks.find((b) => b.subject.toLowerCase().includes(subj)) ||
      classBooks[0]
    );
  }, [classBooks, classroom?.subject]);

  const [step, setStep] = useState('setup'); // 'setup' | 'preview'
  const [selectedBookId, setSelectedBookId] = useState(defaultBook?.id || '');
  const activeBook = classBooks.find((b) => b.id === selectedBookId) || defaultBook;

  const [selectedChapterIds, setSelectedChapterIds] = useState(
    () => (defaultBook?.chapters || []).slice(0, 3).map((c) => c.id)
  );
  const [customTopic, setCustomTopic] = useState('');

  // Presets & Schedule
  const [title, setTitle] = useState(`${classroom?.name || 'Class'} — MCQ Quiz`);
  const [quizFormat, setQuizFormat] = useState('mcq_only'); // 'mcq_only' | 'mcq_tf' | 'mcq_ar'
  const [questionCount, setQuestionCount] = useState(10);
  const [marksPerQuestion, setMarksPerQuestion] = useState(1);
  const [difficulty, setDifficulty] = useState('Balanced');
  const [timeAllowedMinutes, setTimeAllowedMinutes] = useState(20);
  const [scheduledStart, setScheduledStart] = useState('');
  const [scheduledEnd, setScheduledEnd] = useState('');
  const [shuffleForStudents, setShuffleForStudents] = useState(true);
  const [showResultsImmediately, setShowResultsImmediately] = useState(true);

  const [generating, setGenerating] = useState(false);
  const [regeneratingId, setRegeneratingId] = useState(null);
  const [publishing, setPublishing] = useState(false);
  const [error, setError] = useState('');
  const [questions, setQuestions] = useState([]);

  const handleBookChange = (bookId) => {
    setSelectedBookId(bookId);
    const found = classBooks.find((b) => b.id === bookId);
    setSelectedChapterIds((found?.chapters || []).slice(0, 3).map((c) => c.id));
  };

  const toggleChapter = (id) => {
    setSelectedChapterIds((prev) =>
      prev.includes(id) ? prev.filter((c) => c !== id) : [...prev, id]
    );
  };

  const buildTypeBreakdown = () => {
    const count = Math.max(1, Number(questionCount) || 10);
    const marks = Math.max(1, Number(marksPerQuestion) || 1);
    if (quizFormat === 'mcq_tf') {
      const tfCount = Math.max(1, Math.floor(count * 0.3));
      return {
        mcq: { count: count - tfCount, marks },
        true_false: { count: tfCount, marks }
      };
    }
    if (quizFormat === 'mcq_ar') {
      const arCount = Math.max(1, Math.floor(count * 0.3));
      return {
        mcq: { count: count - arCount, marks },
        assertion_reason: { count: arCount, marks }
      };
    }
    return { mcq: { count, marks } };
  };

  const handleGenerate = async (e) => {
    e.preventDefault();
    setError('');
    const chosenChapters = (activeBook?.chapters || []).filter((c) =>
      selectedChapterIds.includes(c.id)
    );
    if (customTopic.trim()) {
      chosenChapters.push({ id: 'custom-topic', title: customTopic.trim() });
    }
    if (chosenChapters.length === 0) {
      setError('Select at least one chapter or enter a custom topic.');
      return;
    }

    setGenerating(true);
    try {
      const breakdown = buildTypeBreakdown();
      const totalMarks = Object.values(breakdown).reduce((s, v) => s + v.count * v.marks, 0);
      const generated = await generateFullPaperWithAi({
        subject: activeBook?.subject || classroom.subject,
        classLevel: classroom.classLevel,
        chapters: chosenChapters,
        difficulty,
        targetMarks: totalMarks,
        typeBreakdown: breakdown,
        specialInstructions: 'Keep questions crisp, unambiguous, and suitable for an online auto-graded Google Forms style quiz.'
      });
      setQuestions(generated);
      setStep('preview');
    } catch (err) {
      setError(err.message || 'Failed to generate quiz.');
    } finally {
      setGenerating(false);
    }
  };

  const handleStartManual = () => {
    setQuestions([
      {
        id: `manual-${Date.now()}`,
        type: 'mcq',
        text: 'Sample Question 1 — Edit this text',
        options: ['A) Option 1', 'B) Option 2', 'C) Option 3', 'D) Option 4'],
        answer: 'A) Option 1',
        marks: Number(marksPerQuestion) || 1
      }
    ]);
    setStep('preview');
  };

  const handleAddBlankMcq = () => {
    setQuestions((prev) => [
      ...prev,
      {
        id: `manual-${Date.now()}-${prev.length}`,
        type: 'mcq',
        text: 'New Question — Edit text',
        options: ['A) Option 1', 'B) Option 2', 'C) Option 3', 'D) Option 4'],
        answer: 'A) Option 1',
        marks: Number(marksPerQuestion) || 1
      }
    ]);
  };

  const handleRegenerateOne = async (q) => {
    if (regeneratingId) return;
    setRegeneratingId(q.id);
    try {
      const chosenChapters = (activeBook?.chapters || []).filter((c) =>
        selectedChapterIds.includes(c.id)
      );
      const fresh = await regenerateSingleQuestionWithAi({
        question: q,
        subject: activeBook?.subject || classroom.subject,
        classLevel: classroom.classLevel,
        chapters: chosenChapters,
        difficulty
      });
      setQuestions((prev) => prev.map((item) => (item.id === q.id ? fresh : item)));
    } catch (err) {
      alert(err.message);
    } finally {
      setRegeneratingId(null);
    }
  };

  const handlePostTest = async () => {
    if (questions.length === 0) return;
    setPublishing(true);
    setError('');
    try {
      const test = await publishTestToClassroom({
        classroomId: classroom.id,
        teacherId: teacher.id,
        title: title.trim() || `${classroom.name} Quiz`,
        paperInfo: {
          examName: title.trim(),
          classLevel: classroom.classLevel,
          subject: classroom.subject,
          timeAllowed: `${timeAllowedMinutes} Minutes`
        },
        questions,
        timeAllowedMinutes: Number(timeAllowedMinutes) || 20,
        scheduledStart,
        scheduledEnd,
        shuffleForStudents,
        showResultsImmediately
      });
      onPublished(test);
    } catch (err) {
      setError(err.message || 'Failed to publish test.');
    } finally {
      setPublishing(false);
    }
  };

  const totalMarks = questions.reduce((s, q) => s + (Number(q.marks) || 1), 0);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-3 sm:p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl shadow-2xl max-w-4xl w-full max-h-[92vh] flex flex-col overflow-hidden border border-slate-200 my-auto">
        {/* Modal Header */}
        <div className="px-5 sm:px-6 py-4 bg-gradient-to-r from-indigo-950 to-purple-950 text-white flex items-center justify-between flex-shrink-0">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-300">
              {classroom.name} ({classroom.code}) • {classroom.classLevel} {classroom.subject}
            </span>
            <h3 className="font-bold text-base sm:text-lg flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-300" />
              <span>
                {step === 'setup'
                  ? 'Create Classroom MCQ Test (Presets & Schedule)'
                  : `Preview & Edit Quiz (${questions.length} Questions • ${totalMarks} Marks)`}
              </span>
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xl hover:bg-white/15 text-slate-300 hover:text-white transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        {step === 'setup' ? (
          <form onSubmit={handleGenerate} className="p-5 sm:p-6 space-y-5 overflow-y-auto touch-scroll flex-1">
            {/* Title & Book */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                  Test Title
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full px-3.5 py-2 border border-slate-300 rounded-xl text-sm font-semibold focus:ring-2 focus:ring-indigo-500 outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                  Subject Textbook ({classroom.classLevel})
                </label>
                <select
                  value={activeBook?.id || ''}
                  onChange={(e) => handleBookChange(e.target.value)}
                  className="w-full px-3.5 py-2 border border-slate-300 rounded-xl text-sm font-semibold bg-white"
                >
                  {classBooks.map((b) => (
                    <option key={b.id} value={b.id}>
                      [{b.subject}] {b.title}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Chapter Selection */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <label className="font-bold text-slate-700 uppercase">
                  Select Chapters ({selectedChapterIds.length} Selected)
                </label>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setSelectedChapterIds((activeBook?.chapters || []).map((c) => c.id))}
                    className="text-indigo-600 font-bold hover:underline"
                  >
                    Select All
                  </button>
                  <span className="text-slate-300">|</span>
                  <button
                    type="button"
                    onClick={() => setSelectedChapterIds([])}
                    className="text-slate-500 hover:text-slate-700"
                  >
                    Clear
                  </button>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-40 overflow-y-auto touch-scroll p-1">
                {(activeBook?.chapters || []).map((ch) => {
                  const checked = selectedChapterIds.includes(ch.id);
                  return (
                    <label
                      key={ch.id}
                      className={`flex items-start gap-2 p-2 rounded-xl border text-xs cursor-pointer transition ${
                        checked ? 'bg-indigo-50 border-indigo-400 font-semibold text-slate-900' : 'bg-white border-slate-200 text-slate-600'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleChapter(ch.id)}
                        className="mt-0.5 w-3.5 h-3.5 text-indigo-600 rounded"
                      />
                      <span>{ch.title}</span>
                    </label>
                  );
                })}
              </div>
              <input
                type="text"
                value={customTopic}
                onChange={(e) => setCustomTopic(e.target.value)}
                placeholder="Optional extra topic or focus (e.g. Newton's Second Law numericals)"
                className="w-full px-3 py-1.5 border border-slate-300 rounded-xl text-xs bg-slate-50 focus:bg-white outline-none"
              />
            </div>

            {/* Quiz Presets */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-4 rounded-2xl bg-slate-50 border border-slate-200">
              <div>
                <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">
                  Quiz Type
                </label>
                <select
                  value={quizFormat}
                  onChange={(e) => setQuizFormat(e.target.value)}
                  className="w-full px-2.5 py-2 border border-slate-300 rounded-xl text-xs font-bold bg-white"
                >
                  <option value="mcq_only">MCQ Only (Forms)</option>
                  <option value="mcq_tf">MCQ + True/False</option>
                  <option value="mcq_ar">MCQ + Assertion-Reason</option>
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">
                  Questions
                </label>
                <input
                  type="number"
                  min="1"
                  max="50"
                  value={questionCount}
                  onChange={(e) => setQuestionCount(Number(e.target.value))}
                  className="w-full px-2.5 py-2 border border-slate-300 rounded-xl text-xs font-bold bg-white"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">
                  Marks / Question
                </label>
                <input
                  type="number"
                  min="1"
                  max="10"
                  value={marksPerQuestion}
                  onChange={(e) => setMarksPerQuestion(Number(e.target.value))}
                  className="w-full px-2.5 py-2 border border-slate-300 rounded-xl text-xs font-bold bg-white"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">
                  Difficulty
                </label>
                <select
                  value={difficulty}
                  onChange={(e) => setDifficulty(e.target.value)}
                  className="w-full px-2.5 py-2 border border-slate-300 rounded-xl text-xs font-bold bg-white"
                >
                  <option value="Balanced">Balanced</option>
                  <option value="Easy">Easy</option>
                  <option value="Moderate">Moderate</option>
                  <option value="HOTS">HOTS</option>
                </select>
              </div>
            </div>

            {/* Time & Schedule */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-4 rounded-2xl bg-indigo-50/50 border border-indigo-200">
              <div>
                <label className="block text-[11px] font-bold text-indigo-900 uppercase mb-1 flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5" /> Time Limit (Mins)
                </label>
                <input
                  type="number"
                  min="5"
                  max="180"
                  value={timeAllowedMinutes}
                  onChange={(e) => setTimeAllowedMinutes(Number(e.target.value))}
                  className="w-full px-3 py-2 border border-indigo-200 rounded-xl text-xs font-bold bg-white"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-indigo-900 uppercase mb-1 flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5" /> Start Time (Optional)
                </label>
                <input
                  type="datetime-local"
                  value={scheduledStart}
                  onChange={(e) => setScheduledStart(e.target.value)}
                  className="w-full px-2.5 py-2 border border-indigo-200 rounded-xl text-xs bg-white"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-indigo-900 uppercase mb-1 flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5" /> Deadline (Optional)
                </label>
                <input
                  type="datetime-local"
                  value={scheduledEnd}
                  onChange={(e) => setScheduledEnd(e.target.value)}
                  className="w-full px-2.5 py-2 border border-indigo-200 rounded-xl text-xs bg-white"
                />
              </div>
            </div>

            {/* Toggles */}
            <div className="flex flex-wrap items-center gap-4 text-xs">
              <label className="flex items-center gap-2 cursor-pointer font-semibold text-slate-700">
                <input
                  type="checkbox"
                  checked={shuffleForStudents}
                  onChange={(e) => setShuffleForStudents(e.target.checked)}
                  className="w-4 h-4 text-indigo-600 rounded"
                />
                <Shuffle className="w-3.5 h-3.5 text-indigo-600" />
                <span>Shuffle questions &amp; options per student</span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer font-semibold text-slate-700">
                <input
                  type="checkbox"
                  checked={showResultsImmediately}
                  onChange={(e) => setShowResultsImmediately(e.target.checked)}
                  className="w-4 h-4 text-indigo-600 rounded"
                />
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                <span>Show score &amp; answer review after submit</span>
              </label>
            </div>

            {error && (
              <p className="text-xs font-semibold text-rose-700 bg-rose-50 border border-rose-200 rounded-xl px-3 py-2">
                {error}
              </p>
            )}

            {/* Footer */}
            <div className="flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={handleStartManual}
                className="px-4 py-2.5 border border-slate-300 hover:bg-slate-50 text-slate-700 rounded-xl text-xs font-bold transition"
              >
                Build Manually Without AI
              </button>

              <button
                type="submit"
                disabled={generating}
                className="px-6 py-2.5 bg-gradient-to-r from-indigo-600 to-purple-600 hover:opacity-95 disabled:opacity-60 text-white rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-2 shadow-md transition"
              >
                {generating ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Generating {questionCount} Questions...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 text-amber-300" />
                    <span>Generate &amp; Preview Test</span>
                  </>
                )}
              </button>
            </div>
          </form>
        ) : (
          /* ================= STEP 2: FORMS-STYLE PREVIEW & EDIT ================= */
          <div className="flex flex-col flex-1 overflow-hidden">
            <div className="p-5 sm:p-6 space-y-4 overflow-y-auto touch-scroll flex-1 bg-slate-50">
              <div className="flex flex-wrap items-center justify-between gap-2 bg-white p-3.5 rounded-2xl border border-slate-200">
                <button
                  type="button"
                  onClick={() => setStep('setup')}
                  className="text-xs font-bold text-indigo-600 hover:underline flex items-center gap-1"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Back to Presets &amp; Schedule</span>
                </button>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-slate-600">
                    {timeAllowedMinutes} mins • {questions.length} Qs • {totalMarks} Marks
                  </span>
                  <button
                    type="button"
                    onClick={handleAddBlankMcq}
                    className="px-3 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 rounded-xl text-xs font-bold flex items-center gap-1"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add MCQ</span>
                  </button>
                </div>
              </div>

              {questions.map((q, idx) => (
                <div key={q.id} className="bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-xs font-bold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded">
                      Q{idx + 1} • {q.type.toUpperCase()}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <input
                        type="number"
                        min="1"
                        max="20"
                        value={q.marks}
                        onChange={(e) =>
                          setQuestions((prev) =>
                            prev.map((item) =>
                              item.id === q.id ? { ...item, marks: Number(e.target.value) || 1 } : item
                            )
                          )
                        }
                        className="w-14 px-2 py-1 border rounded-lg text-xs font-bold text-center"
                        title="Marks"
                      />
                      <button
                        type="button"
                        onClick={() => handleRegenerateOne(q)}
                        disabled={Boolean(regeneratingId)}
                        className="p-1.5 text-slate-500 hover:text-indigo-600 rounded-lg hover:bg-slate-100"
                        title="Regenerate this question"
                      >
                        <RefreshCw className={`w-3.5 h-3.5 ${regeneratingId === q.id ? 'animate-spin text-indigo-600' : ''}`} />
                      </button>
                      <button
                        type="button"
                        onClick={() => setQuestions((prev) => prev.filter((item) => item.id !== q.id))}
                        className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50"
                        title="Delete question"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <textarea
                    rows={2}
                    value={q.text}
                    onChange={(e) =>
                      setQuestions((prev) =>
                        prev.map((item) => (item.id === q.id ? { ...item, text: e.target.value } : item))
                      )
                    }
                    className="w-full p-2.5 border border-slate-300 rounded-xl text-sm font-medium focus:ring-2 focus:ring-indigo-500 outline-none"
                  />

                  {q.type === 'assertion_reason' && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                      <input
                        type="text"
                        value={q.assertion || ''}
                        onChange={(e) =>
                          setQuestions((prev) =>
                            prev.map((item) => (item.id === q.id ? { ...item, assertion: e.target.value } : item))
                          )
                        }
                        placeholder="Assertion (A)"
                        className="px-3 py-1.5 border rounded-lg"
                      />
                      <input
                        type="text"
                        value={q.reason || ''}
                        onChange={(e) =>
                          setQuestions((prev) =>
                            prev.map((item) => (item.id === q.id ? { ...item, reason: e.target.value } : item))
                          )
                        }
                        placeholder="Reason (R)"
                        className="px-3 py-1.5 border rounded-lg"
                      />
                    </div>
                  )}

                  {Array.isArray(q.options) && q.options.length > 0 && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {q.options.map((opt, oIdx) => {
                        const isAns = (q.answer || '').trim().toLowerCase().startsWith(opt.slice(0, 2).toLowerCase());
                        return (
                          <div key={oIdx} className={`flex items-center gap-2 p-1.5 rounded-xl border ${isAns ? 'border-emerald-400 bg-emerald-50/60' : 'border-slate-200'}`}>
                            <input
                              type="radio"
                              name={`ans-${q.id}`}
                              checked={isAns}
                              onChange={() =>
                                setQuestions((prev) =>
                                  prev.map((item) => (item.id === q.id ? { ...item, answer: opt } : item))
                                )
                              }
                              title="Mark as correct answer"
                              className="w-4 h-4 text-emerald-600 ml-1"
                            />
                            <input
                              type="text"
                              value={opt}
                              onChange={(e) => {
                                const val = e.target.value;
                                setQuestions((prev) =>
                                  prev.map((item) => {
                                    if (item.id !== q.id) return item;
                                    const nextOpts = [...item.options];
                                    nextOpts[oIdx] = val;
                                    return {
                                      ...item,
                                      options: nextOpts,
                                      answer: isAns ? val : item.answer
                                    };
                                  })
                                );
                              }}
                              className="flex-1 text-xs bg-transparent outline-none py-1"
                            />
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {q.type === 'true_false' && (
                    <div className="flex items-center gap-3 text-xs">
                      <span className="font-bold text-slate-600">Correct Answer:</span>
                      {['True', 'False'].map((tf) => (
                        <label key={tf} className="flex items-center gap-1.5 cursor-pointer font-semibold">
                          <input
                            type="radio"
                            name={`tf-${q.id}`}
                            checked={(q.answer || '').toLowerCase().startsWith(tf.toLowerCase())}
                            onChange={() =>
                              setQuestions((prev) =>
                                prev.map((item) => (item.id === q.id ? { ...item, answer: tf } : item))
                              )
                            }
                          />
                          <span>{tf}</span>
                        </label>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>

            {error && (
              <p className="mx-6 my-2 text-xs font-semibold text-rose-700 bg-rose-50 border border-rose-200 rounded-xl px-3 py-2">
                {error}
              </p>
            )}

            <div className="px-6 py-4 bg-white border-t border-slate-200 flex items-center justify-between gap-3 flex-shrink-0">
              <span className="text-xs text-slate-500">
                Students in <strong>{classroom.name}</strong> will see this immediately{scheduledStart ? ` (opens ${new Date(scheduledStart).toLocaleString()})` : ''}.
              </span>
              <button
                type="button"
                onClick={handlePostTest}
                disabled={publishing || questions.length === 0}
                className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white rounded-xl text-sm font-bold flex items-center gap-2 shadow-md transition"
              >
                {publishing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                <span>{publishing ? 'Posting...' : 'Post Test to Classroom'}</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
