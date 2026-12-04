// Saved Exam Papers, Templates & Merge Storage Service (localStorage)

const SAVED_PAPERS_KEY = 'examcraft_saved_papers_v1';

export function listSavedPapers() {
  try {
    const raw = localStorage.getItem(SAVED_PAPERS_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function savePaperToStorage({ title, paperInfo, questions }) {
  const existing = listSavedPapers();
  const totalMarks = (questions || []).reduce((sum, q) => sum + (Number(q.marks) || 1), 0);
  const record = {
    id: `paper-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    title: (title || `${paperInfo?.classLevel || 'Class'} ${paperInfo?.examName || 'Exam'}`).trim(),
    savedAt: new Date().toISOString(),
    paperInfo: { ...paperInfo, maxMarks: totalMarks || paperInfo?.maxMarks || 80 },
    questions: Array.isArray(questions) ? questions : []
  };
  const next = [record, ...existing].slice(0, 40);
  localStorage.setItem(SAVED_PAPERS_KEY, JSON.stringify(next));
  return record;
}

export function deleteSavedPaper(id) {
  const next = listSavedPapers().filter((p) => p.id !== id);
  localStorage.setItem(SAVED_PAPERS_KEY, JSON.stringify(next));
  return next;
}

export function duplicateSavedPaper(id) {
  const existing = listSavedPapers();
  const target = existing.find((p) => p.id === id);
  if (!target) return existing;
  const copy = {
    ...target,
    id: `paper-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    title: `${target.title} (Copy)`,
    savedAt: new Date().toISOString()
  };
  const next = [copy, ...existing].slice(0, 40);
  localStorage.setItem(SAVED_PAPERS_KEY, JSON.stringify(next));
  return next;
}

export function mergeSavedPapers(paperIds) {
  const existing = listSavedPapers();
  const selected = existing.filter((p) => paperIds.includes(p.id));
  if (selected.length < 2) {
    throw new Error('Select at least 2 saved papers to merge.');
  }

  const mergedQuestions = [];
  selected.forEach((paper, pIdx) => {
    (paper.questions || []).forEach((q, qIdx) => {
      mergedQuestions.push({
        ...q,
        id: `merged-${Date.now()}-${pIdx}-${qIdx}`
      });
    });
  });

  const totalMarks = mergedQuestions.reduce((sum, q) => sum + (Number(q.marks) || 1), 0);
  const baseInfo = selected[0].paperInfo || {};

  return {
    paperInfo: {
      ...baseInfo,
      examName: `${baseInfo.examName || 'Combined'} (Merged Exam)`,
      maxMarks: totalMarks
    },
    questions: mergedQuestions
  };
}
