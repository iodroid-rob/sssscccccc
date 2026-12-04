import React, { useState } from 'react';
import {
  BookOpen,
  Upload,
  LogIn,
  UserPlus,
  LogOut,
  Plus,
  Trash2,
  Sparkles,
  Loader2,
  CheckCircle2,
  Lock,
  ScanText,
  ArrowRight
} from 'lucide-react';
import {
  registerLibraryUser,
  loginLibraryUser,
  logoutLibraryUser,
  createPrivateBook,
  deletePrivateBook,
  addChapterToPrivateBook,
  deleteChapterFromPrivateBook
} from '../services/privateLibraryService';
import { processPdfFile } from '../services/pdfProcessor';

export default function PrivateLibrarySection({
  user,
  onUserChange,
  privateBooks,
  onRefreshBooks,
  onUseBookInGenerator
}) {
  const [authMode, setAuthMode] = useState('login'); // 'login' | 'register'
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [schoolName, setSchoolName] = useState('');
  const [authError, setAuthError] = useState('');
  const [authLoading, setAuthLoading] = useState(false);

  // New Book Form
  const [showNewBookForm, setShowNewBookForm] = useState(false);
  const [newBookTitle, setNewBookTitle] = useState('');
  const [newBookSubject, setNewBookSubject] = useState('Science');
  const [newBookClass, setNewBookClass] = useState('Class 8');

  // PDF Chapter Upload State
  const [uploadingBookId, setUploadingBookId] = useState(null);
  const [chapterTitleInput, setChapterTitleInput] = useState('');
  const [uploadProgress, setUploadProgress] = useState(null);
  const [uploadError, setUploadError] = useState('');
  const [selectedChaptersByBook, setSelectedChaptersByBook] = useState({});
  const [previewChapterId, setPreviewChapterId] = useState(null);

  const getSelectedChapterIdsForBook = (book) => {
    const allIds = (book.chapters || []).map((c) => c.id);
    if (selectedChaptersByBook[book.id] === undefined) {
      return allIds;
    }
    return selectedChaptersByBook[book.id].filter((id) => allIds.includes(id));
  };

  const toggleChapterForBook = (book, chapterId) => {
    const current = getSelectedChapterIdsForBook(book);
    const next = current.includes(chapterId)
      ? current.filter((id) => id !== chapterId)
      : [...current, chapterId];
    setSelectedChaptersByBook((prev) => ({ ...prev, [book.id]: next }));
  };

  const setAllChaptersForBook = (book, selectAll) => {
    setSelectedChaptersByBook((prev) => ({
      ...prev,
      [book.id]: selectAll ? (book.chapters || []).map((c) => c.id) : []
    }));
  };

  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    setAuthError('');
    setAuthLoading(true);
    try {
      const session =
        authMode === 'login'
          ? await loginLibraryUser({ username, password })
          : await registerLibraryUser({ username, password, displayName, schoolName });
      onUserChange(session);
      setPassword('');
    } catch (err) {
      setAuthError(err.message || 'Authentication failed');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = () => {
    logoutLibraryUser();
    onUserChange(null);
  };

  const handleCreateBook = async (e) => {
    e.preventDefault();
    if (!newBookTitle.trim()) return;
    await createPrivateBook({
      owner: user.username,
      title: newBookTitle.trim(),
      subject: newBookSubject.trim() || 'General',
      classLevel: newBookClass
    });
    setNewBookTitle('');
    setShowNewBookForm(false);
    await onRefreshBooks(user.username);
  };

  const handleDeleteBook = async (bookId) => {
    if (!confirm('Delete this private book and all its uploaded PDF chapters?')) return;
    await deletePrivateBook(bookId, user.username);
    await onRefreshBooks(user.username);
  };

  const handlePdfUpload = async (bookId, file) => {
    if (!file) return;
    setUploadError('');
    setUploadingBookId(bookId);
    setUploadProgress({ stage: 'Starting PDF processing...', currentPage: 0, totalPages: 1 });

    try {
      const result = await processPdfFile(file, (prog) => {
        setUploadProgress(prog);
      });

      const defaultTitle =
        chapterTitleInput.trim() ||
        file.name.replace(/\.pdf$/i, '').replace(/[_-]+/g, ' ');

      await addChapterToPrivateBook(bookId, user.username, {
        title: defaultTitle,
        pdfName: file.name,
        pageCount: result.pageCount,
        isScanned: result.isScanned,
        extractedText: result.text
      });

      setChapterTitleInput('');
      setUploadProgress(null);
      setUploadingBookId(null);
      await onRefreshBooks(user.username);
    } catch (err) {
      setUploadError(err.message || 'Failed to process PDF');
      setUploadProgress(null);
      setUploadingBookId(null);
    }
  };

  const handleDeleteChapter = async (bookId, chapterId) => {
    await deleteChapterFromPrivateBook(bookId, user.username, chapterId);
    await onRefreshBooks(user.username);
  };

  // ================= UNAUTHENTICATED VIEW =================
  if (!user) {
    return (
      <div className="bg-white rounded-2xl p-6 sm:p-8 shadow-sm border border-slate-200 max-w-xl mx-auto">
        <div className="text-center space-y-2 mb-6">
          <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center mx-auto border border-indigo-200">
            <Lock className="w-6 h-6" />
          </div>
          <h2 className="text-xl font-bold text-slate-900">
            Private School Books & Scanned PDF Library
          </h2>
          <p className="text-xs sm:text-sm text-slate-600">
            Log in to upload private textbooks or scanned chapter PDFs (especially for Classes 1–9). Your books stay saved safely under your own login for AI question generation.
          </p>
        </div>

        {/* Auth Mode Switch */}
        <div className="flex bg-slate-100 p-1 rounded-xl mb-5">
          <button
            type="button"
            onClick={() => {
              setAuthMode('login');
              setAuthError('');
            }}
            className={`flex-1 py-2 text-xs font-bold rounded-lg transition flex items-center justify-center gap-1.5 ${
              authMode === 'login' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-600'
            }`}
          >
            <LogIn className="w-3.5 h-3.5" />
            <span>Log In</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setAuthMode('register');
              setAuthError('');
            }}
            className={`flex-1 py-2 text-xs font-bold rounded-lg transition flex items-center justify-center gap-1.5 ${
              authMode === 'register' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-600'
            }`}
          >
            <UserPlus className="w-3.5 h-3.5" />
            <span>Create Account</span>
          </button>
        </div>

        <form onSubmit={handleAuthSubmit} className="space-y-4">
          {authMode === 'register' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Teacher Name
                </label>
                <input
                  type="text"
                  required
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="e.g. Ms. Priya Sharma"
                  className="w-full px-3.5 py-2 border border-slate-300 rounded-xl text-sm outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  School Name
                </label>
                <input
                  type="text"
                  required
                  value={schoolName}
                  onChange={(e) => setSchoolName(e.target.value)}
                  placeholder="e.g. Modern Academy"
                  className="w-full px-3.5 py-2 border border-slate-300 rounded-xl text-sm outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
              Username or Email
            </label>
            <input
              type="text"
              required
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="e.g. priya@modernacademy.edu"
              className="w-full px-3.5 py-2 border border-slate-300 rounded-xl text-sm outline-none focus:ring-2 focus:ring-indigo-500"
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
              placeholder="Enter password (min 4 chars)"
              className="w-full px-3.5 py-2 border border-slate-300 rounded-xl text-sm outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          {authError && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-700">
              {authError}
            </div>
          )}

          <button
            type="submit"
            disabled={authLoading}
            className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm rounded-xl transition flex items-center justify-center gap-2 shadow-sm"
          >
            {authLoading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : authMode === 'login' ? (
              <LogIn className="w-4 h-4" />
            ) : (
              <UserPlus className="w-4 h-4" />
            )}
            <span>{authMode === 'login' ? 'Log In to My Library' : 'Create Account & Open Library'}</span>
          </button>
        </form>
      </div>
    );
  }

  // ================= AUTHENTICATED LIBRARY VIEW =================
  return (
    <div className="space-y-6">
      {/* Logged-in Account Header */}
      <div className="bg-white rounded-2xl p-4 sm:p-5 shadow-sm border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-100 text-indigo-700 font-bold flex items-center justify-center text-sm uppercase">
            {user.displayName.slice(0, 2)}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="font-bold text-sm sm:text-base text-slate-900">{user.displayName}</h2>
              <span className="px-2 py-0.5 text-[10px] font-bold bg-emerald-100 text-emerald-800 rounded-full flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3" /> Logged In
              </span>
            </div>
            <p className="text-xs text-slate-500">
              {user.schoolName} • <span className="font-mono">{user.username}</span>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowNewBookForm(!showNewBookForm)}
            className="px-3.5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition shadow-xs"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Private Book</span>
          </button>

          <button
            type="button"
            onClick={handleLogout}
            className="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Log Out</span>
          </button>
        </div>
      </div>

      {/* Add New Private Book Form */}
      {showNewBookForm && (
        <form
          onSubmit={handleCreateBook}
          className="bg-indigo-50/70 border border-indigo-200 rounded-2xl p-4 sm:p-5 space-y-4"
        >
          <h3 className="font-bold text-sm text-indigo-950 flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-indigo-600" />
            Register a New Private Textbook
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                Book Title
              </label>
              <input
                type="text"
                required
                value={newBookTitle}
                onChange={(e) => setNewBookTitle(e.target.value)}
                placeholder="e.g. Oxford New Science Class 7"
                className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-sm outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                Subject
              </label>
              <input
                type="text"
                required
                value={newBookSubject}
                onChange={(e) => setNewBookSubject(e.target.value)}
                placeholder="e.g. Science, Social Studies, English"
                className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-sm outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                Class Level
              </label>
              <select
                value={newBookClass}
                onChange={(e) => setNewBookClass(e.target.value)}
                className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-sm font-semibold outline-none focus:ring-2 focus:ring-indigo-500"
              >
                {[...Array(12)].map((_, i) => (
                  <option key={i + 1} value={`Class ${i + 1}`}>
                    Class {i + 1}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowNewBookForm(false)}
              className="px-3.5 py-2 text-xs font-semibold text-slate-600 hover:text-slate-900"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition"
            >
              Save Book to My Library
            </button>
          </div>
        </form>
      )}

      {uploadError && (
        <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-700">
          {uploadError}
        </div>
      )}

      {/* Books List */}
      {privateBooks.length === 0 ? (
        <div className="bg-white rounded-2xl p-8 text-center border border-dashed border-slate-300 space-y-3">
          <BookOpen className="w-10 h-10 text-slate-300 mx-auto" />
          <h3 className="font-bold text-slate-800 text-base">No Private Books Uploaded Yet</h3>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            Click <strong>"Add Private Book"</strong> above to add your school's private textbook, then upload chapter PDFs (supports both digital and scanned PDFs via AI Vision OCR!).
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {privateBooks.map((book) => (
            <div
              key={book.id}
              className="bg-white rounded-2xl p-4 sm:p-5 shadow-sm border border-slate-200 space-y-4"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="px-2 py-0.5 text-[10px] font-bold bg-indigo-50 text-indigo-700 rounded border border-indigo-200">
                      {book.classLevel}
                    </span>
                    <span className="px-2 py-0.5 text-[10px] font-bold bg-purple-50 text-purple-700 rounded border border-purple-200">
                      {book.subject}
                    </span>
                    <h3 className="font-bold text-base text-slate-900">{book.title}</h3>
                  </div>
                  <p className="text-xs text-slate-500 mt-1">
                    {book.chapters?.length || 0} Chapter PDF(s) saved to your account
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  {book.chapters?.length > 0 && (() => {
                    const selectedIds = getSelectedChapterIdsForBook(book);
                    return (
                      <button
                        type="button"
                        disabled={selectedIds.length === 0}
                        onClick={() => onUseBookInGenerator(book, selectedIds)}
                        className="px-3 py-1.5 bg-gradient-to-r from-indigo-600 to-purple-600 disabled:opacity-50 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 hover:opacity-95 transition shadow-xs"
                      >
                        <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                        <span>Generate AI Paper ({selectedIds.length} Ch)</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    );
                  })()}
                  <button
                    type="button"
                    onClick={() => handleDeleteBook(book.id)}
                    className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition"
                    title="Delete Book"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Uploaded Chapters (Selectable for AI Generation) */}
              {book.chapters && book.chapters.length > 0 && (() => {
                const selectedIds = getSelectedChapterIdsForBook(book);
                return (
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-slate-600 uppercase tracking-wider">
                        Select Chapters for AI ({selectedIds.length} / {book.chapters.length})
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setAllChaptersForBook(book, true)}
                          className="text-indigo-600 font-bold hover:underline"
                        >
                          Select All
                        </button>
                        <span className="text-slate-300">|</span>
                        <button
                          type="button"
                          onClick={() => setAllChaptersForBook(book, false)}
                          className="text-slate-500 hover:text-slate-700"
                        >
                          Deselect All
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {book.chapters.map((ch) => {
                        const isChecked = selectedIds.includes(ch.id);
                        return (
                          <div
                            key={ch.id}
                            className={`p-3 rounded-xl border transition space-y-2 ${
                              isChecked
                                ? 'bg-indigo-50/70 border-indigo-400 ring-1 ring-indigo-200'
                                : 'bg-slate-50 border-slate-200'
                            }`}
                          >
                            <div className="flex items-start justify-between gap-2">
                              <label className="flex items-start gap-2.5 min-w-0 cursor-pointer flex-1">
                                <input
                                  type="checkbox"
                                  checked={isChecked}
                                  onChange={() => toggleChapterForBook(book, ch.id)}
                                  className="mt-0.5 w-4 h-4 text-indigo-600 rounded flex-shrink-0"
                                />
                                <div className="min-w-0">
                                  <p className="font-bold text-xs text-slate-900 truncate">{ch.title}</p>
                                  <div className="flex items-center gap-2 mt-1 flex-wrap">
                                    <span className="text-[10px] text-slate-500">
                                      {ch.pageCount} page{ch.pageCount > 1 ? 's' : ''}
                                    </span>
                                    {ch.isScanned && (
                                      <span className="px-1.5 py-0.5 text-[10px] font-bold bg-amber-100 text-amber-800 rounded flex items-center gap-1">
                                        <ScanText className="w-2.5 h-2.5" /> Scanned OCR
                                      </span>
                                    )}
                                    <span className="text-[10px] text-emerald-700 font-semibold">
                                      {Math.round((ch.extractedText?.length || 0) / 1000)}k chars ready
                                    </span>
                                  </div>
                                </div>
                              </label>
                              <button
                                type="button"
                                onClick={() => handleDeleteChapter(book.id, ch.id)}
                                className="p-1 text-slate-400 hover:text-rose-600 rounded transition flex-shrink-0"
                                title="Remove chapter"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>

                            <div className="flex justify-end">
                              <button
                                type="button"
                                onClick={() => setPreviewChapterId(previewChapterId === ch.id ? null : ch.id)}
                                className="text-[11px] text-indigo-600 font-bold hover:underline"
                              >
                                {previewChapterId === ch.id ? 'Hide Text' : 'Preview Extracted Text'}
                              </button>
                            </div>

                            {previewChapterId === ch.id && (
                              <div className="p-2 bg-white border border-slate-200 rounded-lg max-h-32 overflow-y-auto text-[11px] text-slate-700 whitespace-pre-wrap">
                                {ch.extractedText
                                  ? ch.extractedText.slice(0, 1200) + (ch.extractedText.length > 1200 ? '...' : '')
                                  : 'No readable text extracted from this PDF.'}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })()}

              {/* Upload Chapter PDF Control */}
              <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
                <input
                  type="text"
                  value={chapterTitleInput}
                  onChange={(e) => setChapterTitleInput(e.target.value)}
                  placeholder="Optional Chapter Name (e.g. Ch 3: Force & Pressure)"
                  className="flex-1 px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs outline-none focus:bg-white focus:ring-2 focus:ring-indigo-500"
                />
                <label className="cursor-pointer px-4 py-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition">
                  {uploadingBookId === book.id ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>{uploadProgress?.stage || 'Processing PDF...'}</span>
                    </>
                  ) : (
                    <>
                      <Upload className="w-3.5 h-3.5" />
                      <span>Upload Chapter PDF (Text or Scan)</span>
                    </>
                  )}
                  <input
                    type="file"
                    accept="application/pdf"
                    disabled={Boolean(uploadingBookId)}
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) handlePdfUpload(book.id, f);
                      e.target.value = '';
                    }}
                    className="hidden"
                  />
                </label>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
