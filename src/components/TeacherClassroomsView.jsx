import React, { useState, useEffect, useCallback } from 'react';
import {
  Users,
  Plus,
  Copy,
  Check,
  UserCheck,
  UserX,
  ClipboardList,
  RefreshCw,
  Award,
  Sparkles,
  Trash2,
  Lock,
  Unlock,
  Download,
  Eye,
  X
} from 'lucide-react';
import { saveAs } from 'file-saver';
import {
  createClassroom,
  listTeacherClassrooms,
  respondToJoinRequest,
  listClassroomTests,
  setTestClosedStatus,
  deleteClassroomTest,
  deleteClassroom,
  removeStudentFromClassroom
} from '../services/lmsService';
import ClassroomTestModal from './ClassroomTestModal';

export default function TeacherClassroomsView({ org, teacher }) {
  const [classrooms, setClassrooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [newName, setNewName] = useState('');
  const [newSubject, setNewSubject] = useState('Science');
  const [newClassLevel, setNewClassLevel] = useState('Class 10');
  const [copiedCode, setCopiedCode] = useState('');
  const [activeClassroomTests, setActiveClassroomTests] = useState({});
  const [expandedClassroomId, setExpandedClassroomId] = useState(null);

  // Popup for creating a classroom test directly (Forms-style)
  const [testBuilderClassroom, setTestBuilderClassroom] = useState(null);
  // Modal for viewing a student's detailed answers
  const [reviewSubmission, setReviewSubmission] = useState(null); // { test, submission }

  const loadClassrooms = useCallback(async (silent = false) => {
    if (!teacher?.id) return;
    if (!silent) setLoading(true);
    try {
      const list = await listTeacherClassrooms(teacher.id, org?.token);
      setClassrooms(list);
    } catch (err) {
      console.error('Failed to load classrooms:', err);
    } finally {
      if (!silent) setLoading(false);
    }
  }, [teacher?.id, org?.token]);

  useEffect(() => {
    loadClassrooms();
    const interval = setInterval(() => loadClassrooms(true), 8000);
    const handleFocus = () => loadClassrooms(true);
    window.addEventListener('focus', handleFocus);
    return () => {
      clearInterval(interval);
      window.removeEventListener('focus', handleFocus);
    };
  }, [loadClassrooms]);

  const refreshTestsForClassroom = async (classroomId) => {
    try {
      const res = await listClassroomTests(classroomId);
      setActiveClassroomTests((prev) => ({
        ...prev,
        [classroomId]: { tests: res.tests || [], submissions: res.submissions || [] }
      }));
    } catch (err) {
      alert(err.message);
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!newName.trim()) return;
    try {
      const created = await createClassroom({
        orgToken: org?.token,
        teacherId: teacher.id,
        teacherName: teacher.fullName || teacher.username,
        name: newName.trim(),
        subject: newSubject.trim() || 'General',
        classLevel: newClassLevel
      });
      setClassrooms((prev) => [created, ...prev]);
      setNewName('');
      setShowCreateForm(false);
    } catch (err) {
      alert(err.message);
    }
  };

  const handleDeleteClassroom = async (classroomId) => {
    if (!confirm('Delete this classroom and all its tests/submissions?')) return;
    await deleteClassroom(classroomId);
    setClassrooms((prev) => prev.filter((c) => c.id !== classroomId));
  };

  const handleRemoveStudent = async (classroomId, studentId) => {
    if (!confirm('Remove this student from the classroom?')) return;
    const updated = await removeStudentFromClassroom(classroomId, studentId);
    setClassrooms((prev) => prev.map((c) => (c.id === classroomId ? updated : c)));
  };

  const handleRespond = async (classroomId, studentId, action) => {
    try {
      const updated = await respondToJoinRequest({ classroomId, studentId, action });
      setClassrooms((prev) => prev.map((c) => (c.id === classroomId ? updated : c)));
    } catch (err) {
      alert(err.message);
    }
  };

  const handleToggleTests = async (classroomId) => {
    if (expandedClassroomId === classroomId) {
      setExpandedClassroomId(null);
      return;
    }
    setExpandedClassroomId(classroomId);
    await refreshTestsForClassroom(classroomId);
  };

  const handleToggleCloseTest = async (classroomId, tst) => {
    await setTestClosedStatus(tst.id, !tst.isClosed);
    await refreshTestsForClassroom(classroomId);
  };

  const handleDeleteTest = async (classroomId, testId) => {
    if (!confirm('Delete this test and all student submissions?')) return;
    await deleteClassroomTest(testId);
    await refreshTestsForClassroom(classroomId);
  };

  const handleExportResultsCsv = (tst, subs) => {
    const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const header = ['Student Name', 'Username', 'Auto Score', 'Auto Max', 'Total Paper Marks', 'Submitted At'].join(',');
    const rows = subs.map((s) =>
      [
        esc(s.studentName),
        esc(s.username),
        s.autoScore,
        s.autoGradableMax,
        s.totalMarks,
        esc(new Date(s.submittedAt).toLocaleString())
      ].join(',')
    );
    const blob = new Blob([[header, ...rows].join('\n')], { type: 'text/csv;charset=utf-8' });
    saveAs(blob, `${(tst.title || 'Results').replace(/\s+/g, '_')}_Scores.csv`);
  };

  const copyCode = (code) => {
    navigator.clipboard?.writeText(code);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(''), 1800);
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6 pb-16">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-indigo-950 via-slate-900 to-purple-950 rounded-2xl p-5 sm:p-6 text-white shadow-lg flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-300">
            {org?.name} • Teacher Classroom Hub
          </span>
          <h2 className="text-xl sm:text-2xl font-extrabold mt-0.5">
            My Classrooms &amp; Student Tests
          </h2>
          <p className="text-xs sm:text-sm text-slate-300 mt-1">
            Create unlimited classrooms, approve student join requests, build scheduled MCQ quizzes in one click, and review auto-graded results.
          </p>
        </div>
        <div className="flex items-center gap-2 flex-shrink-0">
          <button
            type="button"
            onClick={() => loadClassrooms()}
            className="p-2.5 bg-white/10 hover:bg-white/20 rounded-xl border border-white/15 transition"
            title="Refresh Classrooms"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setShowCreateForm(!showCreateForm)}
            className="px-4 py-2.5 bg-indigo-500 hover:bg-indigo-400 text-white rounded-xl text-xs sm:text-sm font-bold flex items-center gap-2 shadow-md transition"
          >
            <Plus className="w-4 h-4" />
            <span>Create Classroom</span>
          </button>
        </div>
      </div>

      {/* Create Classroom Form */}
      {showCreateForm && (
        <form
          onSubmit={handleCreate}
          className="bg-white rounded-2xl p-5 shadow-sm border border-indigo-200 space-y-4"
        >
          <h3 className="font-bold text-sm text-slate-900">Create a New Classroom</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">
                Classroom Name
              </label>
              <input
                type="text"
                required
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="e.g. Class 10 Science - Batch A"
                className="w-full px-3 py-2 border border-slate-300 rounded-xl text-base sm:text-sm outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">
                Subject
              </label>
              <input
                type="text"
                value={newSubject}
                onChange={(e) => setNewSubject(e.target.value)}
                placeholder="e.g. Physics"
                className="w-full px-3 py-2 border border-slate-300 rounded-xl text-base sm:text-sm outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">
                Class Level
              </label>
              <select
                value={newClassLevel}
                onChange={(e) => setNewClassLevel(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-xl text-base sm:text-sm font-semibold bg-white"
              >
                {[...Array(12)].map((_, i) => (
                  <option key={i + 1} value={`Class ${i + 1}`}>Class {i + 1}</option>
                ))}
              </select>
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowCreateForm(false)}
              className="px-3.5 py-2 text-xs font-semibold text-slate-600 hover:text-slate-900"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold"
            >
              Create &amp; Generate Unique Code
            </button>
          </div>
        </form>
      )}

      {/* Classrooms List */}
      {loading ? (
        <div className="bg-white rounded-2xl p-8 text-center text-sm text-slate-500 border border-slate-200">
          Loading classrooms...
        </div>
      ) : classrooms.length === 0 ? (
        <div className="bg-white rounded-2xl p-10 text-center border border-dashed border-slate-300 space-y-3">
          <Users className="w-10 h-10 text-slate-300 mx-auto" />
          <h3 className="font-bold text-slate-800 text-base">No Classrooms Created Yet</h3>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            Click <strong>Create Classroom</strong> above to generate a unique classroom code that students can search and request to join.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {classrooms.map((cls) => {
            const testData = activeClassroomTests[cls.id];
            const isExpanded = expandedClassroomId === cls.id;

            return (
              <div
                key={cls.id}
                className="bg-white rounded-2xl p-5 shadow-sm border border-slate-200 space-y-4"
              >
                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="px-2 py-0.5 text-[10px] font-bold bg-indigo-50 text-indigo-700 rounded border border-indigo-200">
                        {cls.classLevel}
                      </span>
                      <span className="px-2 py-0.5 text-[10px] font-bold bg-purple-50 text-purple-700 rounded border border-purple-200">
                        {cls.subject}
                      </span>
                      <h3 className="font-bold text-base text-slate-900">{cls.name}</h3>
                    </div>
                    <div className="flex items-center gap-3 mt-1.5 text-xs text-slate-600 flex-wrap">
                      <span className="font-semibold">
                        Code:{' '}
                        <code className="px-2 py-0.5 bg-slate-100 border border-slate-300 rounded font-mono font-bold text-indigo-700">
                          {cls.code}
                        </code>
                      </span>
                      <button
                        type="button"
                        onClick={() => copyCode(cls.code)}
                        className="text-indigo-600 font-bold hover:underline flex items-center gap-1"
                      >
                        {copiedCode === cls.code ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-emerald-600" />
                            <span className="text-emerald-600">Copied!</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" />
                            <span>Copy Code</span>
                          </>
                        )}
                      </button>
                      <span>• {cls.acceptedStudents?.length || 0} Joined</span>
                      {cls.pendingStudents?.length > 0 && (
                        <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 font-bold text-[11px]">
                          {cls.pendingStudents.length} Pending Request{cls.pendingStudents.length > 1 ? 's' : ''}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 flex-wrap">
                    <button
                      type="button"
                      onClick={() => handleToggleTests(cls.id)}
                      className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl text-xs font-bold flex items-center gap-1.5"
                    >
                      <ClipboardList className="w-3.5 h-3.5" />
                      <span>{isExpanded ? 'Hide Tests & Results' : 'View Tests & Results'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setTestBuilderClassroom(cls)}
                      className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-xs"
                    >
                      <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                      <span>Create Test</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteClassroom(cls.id)}
                      className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50"
                      title="Delete Classroom"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Pending Student Join Requests */}
                {cls.pendingStudents && cls.pendingStudents.length > 0 && (
                  <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 space-y-2">
                    <p className="text-xs font-bold text-amber-900 uppercase tracking-wider">
                      Pending Student Join Requests
                    </p>
                    <div className="space-y-2">
                      {cls.pendingStudents.map((st) => (
                        <div
                          key={st.studentId}
                          className="flex items-center justify-between gap-2 bg-white p-2.5 rounded-lg border border-amber-200 text-xs"
                        >
                          <div>
                            <span className="font-bold text-slate-900">{st.fullName}</span>
                            <span className="text-slate-500 ml-2">(@{st.username})</span>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleRespond(cls.id, st.studentId, 'accept')}
                              className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-bold flex items-center gap-1"
                            >
                              <UserCheck className="w-3.5 h-3.5" />
                              <span>Accept</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => handleRespond(cls.id, st.studentId, 'reject')}
                              className="px-2.5 py-1 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-lg font-bold flex items-center gap-1"
                            >
                              <UserX className="w-3.5 h-3.5" />
                              <span>Reject</span>
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Accepted Students Chips */}
                {cls.acceptedStudents && cls.acceptedStudents.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1.5 text-xs">
                    <span className="font-bold text-slate-600 mr-1">Students:</span>
                    {cls.acceptedStudents.map((st) => (
                      <span
                        key={st.studentId}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 font-semibold border border-slate-200"
                      >
                        <span>{st.fullName}</span>
                        <button
                          type="button"
                          onClick={() => handleRemoveStudent(cls.id, st.studentId)}
                          className="text-slate-400 hover:text-rose-600"
                          title="Remove student"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                )}

                {/* Published Tests & Student Submissions */}
                {isExpanded && (
                  <div className="pt-2 border-t border-slate-100 space-y-3">
                    {!testData ? (
                      <p className="text-xs text-slate-500">Loading tests...</p>
                    ) : testData.tests.length === 0 ? (
                      <p className="text-xs text-slate-500">
                        No tests published to this classroom yet. Click <strong>Create Test</strong> above to build and post an MCQ quiz!
                      </p>
                    ) : (
                      testData.tests.map((tst) => {
                        const subs = testData.submissions.filter((s) => s.testId === tst.id);
                        const statusColor =
                          tst.status === 'closed'
                            ? 'bg-rose-100 text-rose-800'
                            : tst.status === 'upcoming'
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-emerald-100 text-emerald-800';

                        return (
                          <div key={tst.id} className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5">
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                              <div>
                                <div className="flex items-center gap-2 flex-wrap">
                                  <p className="font-bold text-sm text-slate-900">{tst.title}</p>
                                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${statusColor}`}>
                                    {tst.status || 'open'}
                                  </span>
                                </div>
                                <p className="text-[11px] text-slate-500 mt-0.5">
                                  {tst.questions?.length || 0} Questions • {tst.totalMarks} Marks • {tst.timeAllowedMinutes} mins
                                  {tst.scheduledStart ? ` • Opens: ${new Date(tst.scheduledStart).toLocaleString()}` : ''}
                                  {tst.scheduledEnd ? ` • Due: ${new Date(tst.scheduledEnd).toLocaleString()}` : ''}
                                </p>
                              </div>

                              <div className="flex items-center gap-1.5 flex-wrap">
                                <span className="px-2.5 py-1 rounded-lg bg-indigo-100 text-indigo-800 text-xs font-bold">
                                  {subs.length} Submission{subs.length === 1 ? '' : 's'}
                                </span>
                                {subs.length > 0 && (
                                  <button
                                    type="button"
                                    onClick={() => handleExportResultsCsv(tst, subs)}
                                    className="px-2.5 py-1 bg-white border border-slate-300 hover:bg-slate-100 rounded-lg text-xs font-bold text-slate-700 flex items-center gap-1"
                                  >
                                    <Download className="w-3 h-3" />
                                    <span>CSV</span>
                                  </button>
                                )}
                                <button
                                  type="button"
                                  onClick={() => handleToggleCloseTest(cls.id, tst)}
                                  className="px-2.5 py-1 bg-white border border-slate-300 hover:bg-slate-100 rounded-lg text-xs font-bold text-slate-700 flex items-center gap-1"
                                >
                                  {tst.isClosed ? <Unlock className="w-3 h-3" /> : <Lock className="w-3 h-3" />}
                                  <span>{tst.isClosed ? 'Reopen' : 'Close'}</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleDeleteTest(cls.id, tst.id)}
                                  className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50"
                                  title="Delete test"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>

                            {subs.length > 0 && (
                              <div className="space-y-1.5 pt-1">
                                {subs.map((sub) => (
                                  <div
                                    key={sub.id}
                                    className="flex items-center justify-between gap-2 bg-white px-3 py-2 rounded-lg border border-slate-200 text-xs"
                                  >
                                    <span className="font-semibold text-slate-800">
                                      {sub.studentName} (@{sub.username})
                                    </span>
                                    <div className="flex items-center gap-3">
                                      <span className="flex items-center gap-1 font-bold text-emerald-700">
                                        <Award className="w-3.5 h-3.5" />
                                        {sub.autoScore} / {sub.autoGradableMax}
                                      </span>
                                      <button
                                        type="button"
                                        onClick={() => setReviewSubmission({ test: tst, submission: sub })}
                                        className="text-indigo-600 font-bold hover:underline flex items-center gap-1"
                                      >
                                        <Eye className="w-3.5 h-3.5" />
                                        <span>View Answers</span>
                                      </button>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        );
                      })
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Classroom Test Builder Modal */}
      {testBuilderClassroom && (
        <ClassroomTestModal
          classroom={testBuilderClassroom}
          teacher={teacher}
          onClose={() => setTestBuilderClassroom(null)}
          onPublished={async () => {
            const clsId = testBuilderClassroom.id;
            setTestBuilderClassroom(null);
            setExpandedClassroomId(clsId);
            await refreshTestsForClassroom(clsId);
          }}
        />
      )}

      {/* Detailed Student Submission Review Modal */}
      {reviewSubmission && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[88vh] flex flex-col overflow-hidden border border-slate-200">
            <div className="px-5 py-4 bg-slate-900 text-white flex items-center justify-between">
              <div>
                <h3 className="font-bold text-base">
                  {reviewSubmission.submission.studentName} — {reviewSubmission.test.title}
                </h3>
                <p className="text-xs text-slate-300">
                  Score: {reviewSubmission.submission.autoScore} / {reviewSubmission.submission.autoGradableMax} • Submitted {new Date(reviewSubmission.submission.submittedAt).toLocaleString()}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setReviewSubmission(null)}
                className="p-1 text-slate-300 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-5 space-y-3 overflow-y-auto touch-scroll flex-1">
              {(reviewSubmission.test.questions || []).map((q, idx) => {
                const studentAns = reviewSubmission.submission.answers?.[q.id] || 'No answer';
                const res = reviewSubmission.submission.questionResults?.[q.id];
                return (
                  <div
                    key={q.id}
                    className={`p-3.5 rounded-xl border text-xs space-y-1.5 ${
                      res
                        ? res.isCorrect
                          ? 'bg-emerald-50/50 border-emerald-200'
                          : 'bg-rose-50/50 border-rose-200'
                        : 'bg-slate-50 border-slate-200'
                    }`}
                  >
                    <p className="font-bold text-slate-900">
                      Q{idx + 1}. {q.text} <span className="text-slate-500">[{q.marks}M]</span>
                    </p>
                    <p className="text-slate-700">
                      <strong>Student Answer:</strong> {studentAns}
                    </p>
                    {q.answer && (
                      <p className="text-emerald-800">
                        <strong>Correct Answer:</strong> {q.answer}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
