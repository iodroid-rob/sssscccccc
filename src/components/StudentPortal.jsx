import React, { useState, useEffect, useCallback } from 'react';
import {
  Search,
  LogOut,
  Clock,
  CheckCircle2,
  XCircle,
  Send,
  ArrowLeft,
  Users,
  ClipboardCheck,
  Hourglass,
  Award,
  Building2,
  Calendar,
  Lock
} from 'lucide-react';
import {
  getStudentDashboard,
  searchClassroomByCode,
  requestJoinClassroom,
  submitStudentTest
} from '../services/lmsService';
import { shuffleQuestionsForSet } from '../utils/examExtras';

export default function StudentPortal({ org, student, onLogout }) {
  const [dashboard, setDashboard] = useState({
    joinedClassrooms: [],
    pendingClassrooms: [],
    tests: []
  });
  const [loading, setLoading] = useState(true);

  // Classroom Search
  const [codeQuery, setCodeQuery] = useState('');
  const [searchResult, setSearchResult] = useState(null);
  const [searchError, setSearchError] = useState('');
  const [joinMessage, setJoinMessage] = useState('');

  // Active Test Runner
  const [activeTest, setActiveTest] = useState(null);
  const [answers, setAnswers] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(0);

  const loadDashboard = useCallback(async () => {
    if (!student?.id) return;
    setLoading(true);
    try {
      const data = await getStudentDashboard(student.id, org?.token);
      setDashboard({
        joinedClassrooms: data.joinedClassrooms || [],
        pendingClassrooms: data.pendingClassrooms || [],
        tests: data.tests || []
      });
    } catch (err) {
      console.error('Student dashboard error:', err);
    } finally {
      setLoading(false);
    }
  }, [student?.id, org?.token]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const submitCurrentTest = useCallback(async () => {
    if (!activeTest || activeTest.submission || submitting) return;
    setSubmitting(true);
    try {
      const submission = await submitStudentTest({
        testId: activeTest.id,
        studentId: student.id,
        studentName: student.fullName || student.username,
        username: student.username,
        answers
      });
      await loadDashboard();
      // Reload fresh test with revealed answers if allowed
      const updatedData = await getStudentDashboard(student.id, org?.token);
      const refreshedTest = (updatedData.tests || []).find((t) => t.id === activeTest.id);
      setActiveTest(refreshedTest || { ...activeTest, submission });
    } catch (err) {
      alert(err.message);
    } finally {
      setSubmitting(false);
    }
  }, [activeTest, submitting, student.id, student.fullName, student.username, answers, loadDashboard, org?.token]);

  // Countdown timer + auto-submit at 00:00
  useEffect(() => {
    if (!activeTest || activeTest.submission) return;
    if (secondsLeft <= 0) {
      submitCurrentTest();
      return;
    }
    const timer = setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [activeTest, secondsLeft, submitCurrentTest]);

  const handleSearchClassroom = async (e) => {
    e.preventDefault();
    setSearchError('');
    setJoinMessage('');
    setSearchResult(null);
    const clean = codeQuery.trim().toUpperCase();
    if (!clean) return;
    try {
      const cls = await searchClassroomByCode(clean, org?.token);
      setSearchResult(cls);
    } catch (err) {
      setSearchError(err.message || 'Classroom not found.');
    }
  };

  const handleRequestJoin = async () => {
    if (!searchResult) return;
    setJoinMessage('');
    try {
      const res = await requestJoinClassroom({
        classroomId: searchResult.id,
        studentId: student.id,
        username: student.username,
        fullName: student.fullName
      });
      setJoinMessage(res.message || 'Request sent!');
      setSearchResult(null);
      setCodeQuery('');
      await loadDashboard();
    } catch (err) {
      setSearchError(err.message);
    }
  };

  const startTest = (test) => {
    const preparedQuestions =
      !test.submission && test.shuffleForStudents
        ? shuffleQuestionsForSet(test.questions || [])
        : test.questions || [];
    setActiveTest({ ...test, questions: preparedQuestions });
    setAnswers(test.submission?.answers || {});
    setSecondsLeft((test.timeAllowedMinutes || 30) * 60);
  };

  const handleSubmitClick = (e) => {
    e.preventDefault();
    const total = activeTest?.questions?.length || 0;
    const answeredCount = Object.values(answers).filter((v) => String(v || '').trim().length > 0).length;
    if (answeredCount < total) {
      if (!confirm(`You have answered ${answeredCount} of ${total} questions. Submit test anyway?`)) {
        return;
      }
    }
    submitCurrentTest();
  };

  const formatTimer = (secs) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const answeredCount = activeTest
    ? (activeTest.questions || []).filter((q) => String(answers[q.id] || '').trim().length > 0).length
    : 0;

  return (
    <div className="min-h-screen bg-[#F7F6F2] text-stone-900 flex flex-col">
      {/* Student Top Header */}
      <header className="bg-[#F7F6F2]/90 backdrop-blur-md border-b border-stone-200 sticky top-0 z-30">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-lg bg-stone-900 text-stone-50 flex items-center justify-center font-editorial font-bold text-base flex-shrink-0">
              EC
            </div>
            <div className="min-w-0">
              <p className="font-semibold text-sm text-stone-900 truncate">
                {student?.fullName || student?.username} · Student Portal
              </p>
              <p className="text-[11px] text-stone-500 flex items-center gap-1 truncate">
                <Building2 className="w-3 h-3" />
                <span>{org?.name}</span>
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onLogout}
            className="px-3.5 py-2 bg-white hover:bg-stone-50 text-stone-700 border border-stone-200 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Log out</span>
          </button>
        </div>
      </header>

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 py-6 space-y-6">
        {activeTest ? (
          /* ================= TEST RUNNER (GOOGLE FORMS REPLICA) ================= */
          <div className="space-y-5">
            <div className="bg-white/95 backdrop-blur-md rounded-2xl p-4 sm:p-5 shadow-sm border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 sticky top-[68px] z-20">
              <div>
                <button
                  type="button"
                  onClick={() => setActiveTest(null)}
                  className="text-xs font-bold text-indigo-600 hover:underline flex items-center gap-1 mb-1"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Back to Assigned Tests</span>
                </button>
                <h2 className="font-bold text-lg text-slate-900">{activeTest.title}</h2>
                <p className="text-xs text-slate-500">
                  {activeTest.classroomName} • {answeredCount}/{activeTest.questions?.length || 0} Answered • {activeTest.totalMarks} Marks
                </p>
              </div>

              {activeTest.submission ? (
                <div className="px-4 py-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold flex items-center gap-2">
                  <Award className="w-4 h-4" />
                  <span>
                    Submitted! Score: {activeTest.submission.autoScore} / {activeTest.submission.autoGradableMax}
                  </span>
                </div>
              ) : (
                <div className={`px-4 py-2 rounded-xl border text-sm font-mono font-bold flex items-center gap-2 ${
                  secondsLeft < 300 ? 'bg-rose-50 border-rose-200 text-rose-700' : 'bg-indigo-50 border-indigo-200 text-indigo-700'
                }`}>
                  <Clock className="w-4 h-4" />
                  <span>{formatTimer(secondsLeft)}</span>
                </div>
              )}
            </div>

            <form onSubmit={handleSubmitClick} className="space-y-4">
              {(activeTest.questions || []).map((q, idx) => {
                const isLocked = Boolean(activeTest.submission);
                const val = answers[q.id] || '';
                const qResult = activeTest.submission?.questionResults?.[q.id];
                const opts =
                  q.type === 'true_false'
                    ? ['True', 'False']
                    : Array.isArray(q.options)
                      ? q.options
                      : [];

                return (
                  <div
                    key={q.id}
                    className={`bg-white rounded-2xl p-5 shadow-sm border space-y-3 ${
                      isLocked && qResult
                        ? qResult.isCorrect
                          ? 'border-emerald-300 bg-emerald-50/20'
                          : 'border-rose-300 bg-rose-50/20'
                        : 'border-slate-200'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <p className="font-semibold text-sm sm:text-base text-slate-900">
                        <span className="font-bold text-indigo-700 mr-2">Q{idx + 1}.</span>
                        {q.text}
                      </p>
                      <div className="flex items-center gap-1.5 flex-shrink-0">
                        {isLocked && qResult && (
                          qResult.isCorrect ? (
                            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                          ) : (
                            <XCircle className="w-4 h-4 text-rose-600" />
                          )
                        )}
                        <span className="text-xs font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                          {q.marks}M
                        </span>
                      </div>
                    </div>

                    {q.imageUrl && (
                      <img src={q.imageUrl} alt="Question diagram" className="max-h-56 rounded-xl border border-slate-200 object-contain" />
                    )}

                    {q.type === 'assertion_reason' && (
                      <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs sm:text-sm space-y-1">
                        {q.assertion && <p><strong>Assertion (A):</strong> {q.assertion}</p>}
                        {q.reason && <p><strong>Reason (R):</strong> {q.reason}</p>}
                      </div>
                    )}

                    {q.type === 'case_study' && (
                      <div className="space-y-2">
                        {q.passage && (
                          <div className="p-3.5 rounded-xl bg-indigo-50/50 border-l-4 border-indigo-500 text-xs sm:text-sm text-slate-800 whitespace-pre-line">
                            {q.passage}
                          </div>
                        )}
                        {Array.isArray(q.subQuestions) && q.subQuestions.length > 0 && (
                          <div className="space-y-1 pl-2 text-xs sm:text-sm text-slate-800">
                            {q.subQuestions.map((sq, sIdx) => (
                              <p key={sIdx}>
                                <strong className="mr-1">{sq.label || `(${sIdx + 1})`}</strong>
                                {sq.text} <span className="text-slate-500">[{sq.marks}M]</span>
                              </p>
                            ))}
                          </div>
                        )}
                      </div>
                    )}

                    {opts.length > 0 ? (
                      <div className="space-y-2 pt-1">
                        {opts.map((opt, oIdx) => (
                          <label
                            key={oIdx}
                            className={`flex items-center gap-2.5 p-3 rounded-xl border text-xs sm:text-sm cursor-pointer transition ${
                              val === opt
                                ? 'bg-indigo-50 border-indigo-500 font-semibold text-indigo-950'
                                : 'bg-white border-slate-200 hover:bg-slate-50'
                            }`}
                          >
                            <input
                              type="radio"
                              name={`q-${q.id}`}
                              disabled={isLocked}
                              checked={val === opt}
                              onChange={() => setAnswers((prev) => ({ ...prev, [q.id]: opt }))}
                              className="w-4 h-4 text-indigo-600"
                            />
                            <span>{opt}</span>
                          </label>
                        ))}
                      </div>
                    ) : (
                      <textarea
                        rows={q.type === 'la' || q.type === 'case_study' ? 5 : 3}
                        disabled={isLocked}
                        value={val}
                        onChange={(e) => setAnswers((prev) => ({ ...prev, [q.id]: e.target.value }))}
                        placeholder="Type your answer here..."
                        className="w-full p-3 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none disabled:bg-slate-50"
                      />
                    )}

                    {isLocked && q.answer && (
                      <div className="p-2.5 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-900">
                        <strong>Correct Answer:</strong> {q.answer}
                      </div>
                    )}
                  </div>
                );
              })}

              {!activeTest.submission && (
                <div className="flex justify-end pt-2 safe-bottom">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full sm:w-auto px-6 py-3.5 sm:py-3 bg-stone-900 hover:bg-stone-800 disabled:opacity-60 text-stone-50 rounded-lg text-sm font-semibold flex items-center justify-center gap-2 transition"
                  >
                    <Send className="w-4 h-4" />
                    <span>{submitting ? 'Submitting...' : 'Submit Test'}</span>
                  </button>
                </div>
              )}
            </form>
          </div>
        ) : (
          /* ================= STUDENT CLASSROOM & TEST DASHBOARD ================= */
          <>
            {/* Search & Join Classroom by Code */}
            <div className="bg-white rounded-2xl p-5 sm:p-6 shadow-sm border border-slate-200 space-y-4">
              <div>
                <h2 className="font-bold text-base text-slate-900 flex items-center gap-2">
                  <Search className="w-5 h-5 text-indigo-600" />
                  <span>Join a Classroom by Code</span>
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Enter the unique Classroom Code shared by your teacher (e.g. <code className="font-mono font-bold">CLS-XXXXXX</code>).
                </p>
              </div>

              <form onSubmit={handleSearchClassroom} className="flex flex-col sm:flex-row gap-2.5">
                <input
                  type="text"
                  value={codeQuery}
                  onChange={(e) => setCodeQuery(e.target.value)}
                  placeholder="Enter Classroom Code (e.g. CLS-XM3N8K)"
                  className="flex-1 px-4 py-2.5 border border-slate-300 rounded-xl text-base sm:text-sm font-mono uppercase focus:ring-2 focus:ring-indigo-500 outline-none"
                />
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-stone-900 hover:bg-stone-800 text-stone-50 rounded-lg text-xs sm:text-sm font-semibold transition"
                >
                  Search Classroom
                </button>
              </form>

              {searchError && (
                <p className="text-xs font-semibold text-rose-600 bg-rose-50 border border-rose-200 rounded-lg px-3 py-2">
                  {searchError}
                </p>
              )}
              {joinMessage && (
                <p className="text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg px-3 py-2">
                  {joinMessage}
                </p>
              )}

              {searchResult && (
                <div className="p-4 rounded-xl bg-indigo-50 border border-indigo-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <p className="font-bold text-sm text-indigo-950">{searchResult.name}</p>
                    <p className="text-xs text-indigo-700">
                      {searchResult.classLevel} • {searchResult.subject} • Teacher: {searchResult.teacherName} • Code: <span className="font-mono font-bold">{searchResult.code}</span>
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleRequestJoin}
                    className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition"
                  >
                    Request to Join
                  </button>
                </div>
              )}
            </div>

            {/* My Classrooms */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-200 space-y-3">
                <h3 className="font-bold text-sm text-slate-900 flex items-center gap-2">
                  <Users className="w-4 h-4 text-emerald-600" />
                  <span>Joined Classrooms ({dashboard.joinedClassrooms.length})</span>
                </h3>
                {dashboard.joinedClassrooms.length === 0 ? (
                  <p className="text-xs text-slate-500">No joined classrooms yet.</p>
                ) : (
                  <div className="space-y-2">
                    {dashboard.joinedClassrooms.map((c) => (
                      <div key={c.id} className="p-3 rounded-xl bg-emerald-50/50 border border-emerald-200 text-xs">
                        <p className="font-bold text-slate-900">{c.name}</p>
                        <p className="text-slate-600">{c.classLevel} • {c.subject} • {c.teacherName}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-200 space-y-3">
                <h3 className="font-bold text-sm text-slate-900 flex items-center gap-2">
                  <Hourglass className="w-4 h-4 text-amber-600" />
                  <span>Pending Teacher Approval ({dashboard.pendingClassrooms.length})</span>
                </h3>
                {dashboard.pendingClassrooms.length === 0 ? (
                  <p className="text-xs text-slate-500">No pending requests.</p>
                ) : (
                  <div className="space-y-2">
                    {dashboard.pendingClassrooms.map((c) => (
                      <div key={c.id} className="p-3 rounded-xl bg-amber-50/60 border border-amber-200 text-xs">
                        <p className="font-bold text-slate-900">{c.name}</p>
                        <p className="text-amber-800">Waiting for {c.teacherName} to accept</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Assigned Tests */}
            <div className="bg-white rounded-2xl p-5 sm:p-6 shadow-sm border border-slate-200 space-y-4">
              <h3 className="font-bold text-base text-slate-900 flex items-center gap-2">
                <ClipboardCheck className="w-5 h-5 text-indigo-600" />
                <span>Assigned Tests ({dashboard.tests.length})</span>
              </h3>

              {loading ? (
                <p className="text-xs text-slate-500">Loading tests...</p>
              ) : dashboard.tests.length === 0 ? (
                <p className="text-xs text-slate-500">
                  No tests assigned yet. Once your teacher accepts your join request and publishes a test, it will appear here.
                </p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {dashboard.tests.map((tst) => (
                    <div key={tst.id} className="p-4 rounded-xl border border-slate-200 bg-slate-50 flex flex-col justify-between gap-3">
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <p className="font-bold text-sm text-slate-900">{tst.title}</p>
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                            tst.status === 'closed'
                              ? 'bg-rose-100 text-rose-800'
                              : tst.status === 'upcoming'
                                ? 'bg-amber-100 text-amber-800'
                                : 'bg-emerald-100 text-emerald-800'
                          }`}>
                            {tst.status || 'open'}
                          </span>
                        </div>
                        <p className="text-xs text-slate-600 mt-0.5">
                          {tst.classroomName} • {tst.questions?.length || 0} Questions • {tst.totalMarks} Marks • {tst.timeAllowedMinutes} mins
                        </p>
                        {(tst.scheduledStart || tst.scheduledEnd) && (
                          <p className="text-[11px] text-slate-500 mt-1 flex items-center gap-1">
                            <Calendar className="w-3 h-3" />
                            <span>
                              {tst.scheduledStart ? `Opens: ${new Date(tst.scheduledStart).toLocaleString()} ` : ''}
                              {tst.scheduledEnd ? `Due: ${new Date(tst.scheduledEnd).toLocaleString()}` : ''}
                            </span>
                          </p>
                        )}
                      </div>

                      {tst.submission ? (
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-bold text-emerald-700 flex items-center gap-1">
                            <CheckCircle2 className="w-4 h-4" />
                            <span>Score: {tst.submission.autoScore} / {tst.submission.autoGradableMax}</span>
                          </span>
                          <button
                            type="button"
                            onClick={() => startTest(tst)}
                            className="px-3 py-1.5 bg-white border border-slate-300 rounded-lg text-xs font-bold text-slate-700 hover:bg-slate-100"
                          >
                            View Review
                          </button>
                        </div>
                      ) : tst.status === 'upcoming' ? (
                        <div className="w-full py-2 px-3 bg-amber-50 border border-amber-200 text-amber-800 rounded-xl text-xs font-bold text-center flex items-center justify-center gap-1.5">
                          <Clock className="w-3.5 h-3.5" />
                          <span>Scheduled — Opens {new Date(tst.scheduledStart).toLocaleString()}</span>
                        </div>
                      ) : tst.status === 'closed' ? (
                        <div className="w-full py-2 px-3 bg-rose-50 border border-rose-200 text-rose-800 rounded-xl text-xs font-bold text-center flex items-center justify-center gap-1.5">
                          <Lock className="w-3.5 h-3.5" />
                          <span>Test Closed</span>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => startTest(tst)}
                          className="w-full py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition"
                        >
                          Attend Test Now
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </>
        )}
      </main>
    </div>
  );
}
