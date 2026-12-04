import { saveAs } from 'file-saver';

// 1. Time-Per-Section Estimator
const MINUTES_PER_TYPE = {
  mcq: 1.5,
  assertion_reason: 2,
  fillups: 1.5,
  true_false: 1,
  matching: 4,
  vsa: 3,
  sa: 5,
  la: 12,
  case_study: 10
};

export function estimateBreakdownMinutes(breakdown = {}) {
  return Math.round(
    Object.entries(breakdown).reduce((total, [type, cfg]) => {
      const count = Number(cfg?.count) || 0;
      const mins = MINUTES_PER_TYPE[type] || 3;
      return total + count * mins;
    }, 0)
  );
}

export function estimatePaperDurationMinutes(questions = []) {
  return Math.round(
    questions.reduce((total, q) => total + (MINUTES_PER_TYPE[q.type] || 3), 0)
  );
}

export function parseTimeAllowedMinutes(timeStr = '3 Hours') {
  const lower = String(timeStr).toLowerCase();
  const hrMatch = lower.match(/(\d+(?:\.\d+)?)\s*h/);
  const minMatch = lower.match(/(\d+)\s*m/);
  let total = 0;
  if (hrMatch) total += parseFloat(hrMatch[1]) * 60;
  if (minMatch) total += parseInt(minMatch[1], 10);
  if (total === 0) {
    const num = parseFloat(lower);
    if (!Number.isNaN(num)) total = num <= 5 ? num * 60 : num;
  }
  return Math.round(total || 180);
}

// 2. Multi-Set (Set A / B / C / D) Shuffler
function shuffleArray(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function shuffleQuestionsForSet(questions = []) {
  const grouped = new Map();
  questions.forEach((q) => {
    const list = grouped.get(q.type) || [];
    list.push(q);
    grouped.set(q.type, list);
  });

  const shuffled = [];
  grouped.forEach((list, type) => {
    const reordered = shuffleArray(list).map((q) => {
      if (type === 'mcq' && Array.isArray(q.options) && q.options.length === 4) {
        const cleanOpts = q.options.map((opt) => opt.replace(/^[A-D]\)\s*/i, '').trim());
        const letters = ['A', 'B', 'C', 'D'];
        const ansMatch = (q.answer || '').trim().match(/^([A-D])\)/i);
        const correctIdx = ansMatch ? letters.indexOf(ansMatch[1].toUpperCase()) : -1;
        const indexed = cleanOpts.map((text, idx) => ({ text, isCorrect: idx === correctIdx }));
        const mixed = shuffleArray(indexed);
        const newOptions = mixed.map((item, idx) => `${letters[idx]}) ${item.text}`);
        const newCorrectIdx = mixed.findIndex((item) => item.isCorrect);
        const newAnswer =
          newCorrectIdx >= 0
            ? `${letters[newCorrectIdx]}) ${mixed[newCorrectIdx].text}`
            : q.answer;
        return { ...q, options: newOptions, answer: newAnswer };
      }
      return { ...q };
    });
    shuffled.push(...reordered);
  });

  return shuffled;
}

// 3. Syllabus Text Importer
export function parseSyllabusTextToChapters(rawText = '') {
  const lines = rawText
    .split(/\r?\n/)
    .map((l) => l.replace(/^[-*•\d.)\s]+/, '').trim())
    .filter((l) => l.length >= 3);

  const unique = Array.from(new Set(lines)).slice(0, 30);
  return unique.map((title, idx) => ({
    id: `ch-syl-${Date.now()}-${idx + 1}`,
    title: title.toLowerCase().startsWith('chapter') || title.toLowerCase().startsWith('unit')
      ? title
      : `Chapter ${idx + 1}: ${title}`
  }));
}

// 4. Question Bank JSON / CSV Export & Import
export function exportQuestionsToJson(questions = [], filename = 'Question_Bank.json') {
  const blob = new Blob([JSON.stringify(questions, null, 2)], { type: 'application/json;charset=utf-8' });
  saveAs(blob, filename);
}

export function exportQuestionsToCsv(questions = [], filename = 'Question_Bank.csv') {
  const escapeCsv = (val) => `"${String(val ?? '').replace(/"/g, '""')}"`;
  const headers = ['ID', 'Type', 'Marks', 'BloomLevel', 'Text', 'Options', 'Answer'];
  const rows = questions.map((q) => [
    escapeCsv(q.id),
    escapeCsv(q.type),
    escapeCsv(q.marks),
    escapeCsv(q.bloomLevel || ''),
    escapeCsv(q.text),
    escapeCsv(Array.isArray(q.options) ? q.options.join(' | ') : ''),
    escapeCsv(q.answer || '')
  ].join(','));
  const csv = [headers.join(','), ...rows].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
  saveAs(blob, filename);
}

export function parseImportedQuestionsJson(jsonText) {
  const parsed = JSON.parse(jsonText);
  const arr = Array.isArray(parsed) ? parsed : Array.isArray(parsed?.questions) ? parsed.questions : [];
  if (arr.length === 0) {
    throw new Error('No valid questions found in JSON file.');
  }
  return arr.map((q, idx) => ({
    ...q,
    id: q.id || `imp-q-${Date.now()}-${idx}`,
    type: q.type || 'sa',
    marks: Number(q.marks) || 1,
    text: String(q.text || '').trim()
  })).filter((q) => q.text.length > 0);
}

// 5. Interactive Student Quiz (Self-Contained HTML Export)
export function buildInteractiveQuizHtml({ paperInfo = {}, questions = [] }) {
  const quizQuestions = questions.filter((q) =>
    ['mcq', 'assertion_reason', 'true_false'].includes(q.type)
  );
  const escapeHtml = (str) =>
    String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');

  const serialized = JSON.stringify(
    quizQuestions.map((q) => ({
      id: q.id,
      type: q.type,
      text: q.text,
      assertion: q.assertion || '',
      reason: q.reason || '',
      options:
        q.type === 'true_false'
          ? ['True', 'False']
          : Array.isArray(q.options)
            ? q.options
            : [],
      answer: q.answer || '',
      marks: Number(q.marks) || 1
    }))
  );

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(paperInfo.examName || 'Online Practice Quiz')}</title>
  <style>
    body { font-family: system-ui, -apple-system, sans-serif; background: #f8fafc; color: #0f172a; margin: 0; padding: 24px; }
    .container { max-width: 780px; margin: 0 auto; background: #fff; border: 1px solid #e2e8f0; border-radius: 16px; padding: 28px; box-shadow: 0 4px 20px rgba(15,23,42,0.06); }
    h1 { margin: 0 0 4px; font-size: 22px; }
    .meta { color: #475569; font-size: 13px; margin-bottom: 20px; border-bottom: 1px solid #e2e8f0; padding-bottom: 12px; }
    .q-card { border: 1px solid #e2e8f0; border-radius: 12px; padding: 16px; margin-bottom: 14px; }
    .q-title { font-weight: 600; margin-bottom: 10px; }
    .opt { display: block; padding: 8px 12px; margin: 6px 0; border: 1px solid #cbd5e1; border-radius: 8px; cursor: pointer; }
    .opt:hover { background: #f1f5f9; }
    .btn { background: #4f46e5; color: #fff; border: none; padding: 12px 20px; border-radius: 10px; font-weight: 700; cursor: pointer; font-size: 14px; }
    .result { margin-top: 18px; padding: 16px; border-radius: 12px; background: #eef2ff; font-weight: 700; display: none; }
    .correct { border-color: #16a34a; background: #f0fdf4; }
    .wrong { border-color: #dc2626; background: #fef2f2; }
  </style>
</head>
<body>
  <div class="container">
    <h1>${escapeHtml(paperInfo.schoolName || 'ExamCraft')} — ${escapeHtml(paperInfo.examName || 'Practice Quiz')}</h1>
    <div class="meta">${escapeHtml(paperInfo.classLevel || '')} • ${quizQuestions.length} Auto-Graded Objective Questions</div>
    <div id="quiz"></div>
    <button class="btn" onclick="gradeQuiz()">Submit & Check Score</button>
    <div id="result" class="result"></div>
  </div>
  <script>
    const QUESTIONS = ${serialized};
    const root = document.getElementById('quiz');
    QUESTIONS.forEach((q, idx) => {
      const card = document.createElement('div');
      card.className = 'q-card';
      card.id = 'card-' + idx;
      let html = '<div class="q-title">Q' + (idx + 1) + '. ' + q.text + ' (' + q.marks + 'M)</div>';
      if (q.assertion) html += '<div><b>Assertion (A):</b> ' + q.assertion + '</div>';
      if (q.reason) html += '<div style="margin-bottom:8px"><b>Reason (R):</b> ' + q.reason + '</div>';
      q.options.forEach((opt) => {
        html += '<label class="opt"><input type="radio" name="q' + idx + '" value="' + opt.replace(/"/g, '&quot;') + '" /> ' + opt + '</label>';
      });
      card.innerHTML = html;
      root.appendChild(card);
    });
    function gradeQuiz() {
      let score = 0, maxScore = 0;
      QUESTIONS.forEach((q, idx) => {
        maxScore += q.marks;
        const picked = document.querySelector('input[name="q' + idx + '"]:checked');
        const card = document.getElementById('card-' + idx);
        card.classList.remove('correct', 'wrong');
        const ans = (q.answer || '').trim().toLowerCase();
        const val = picked ? picked.value.trim().toLowerCase() : '';
        const isCorrect = val && (ans === val || ans.startsWith(val.slice(0, 2)) || val.startsWith(ans.slice(0, 2)));
        if (isCorrect) { score += q.marks; card.classList.add('correct'); }
        else { card.classList.add('wrong'); }
      });
      const res = document.getElementById('result');
      res.style.display = 'block';
      res.textContent = 'Score: ' + score + ' / ' + maxScore + ' (' + Math.round((score / (maxScore || 1)) * 100) + '%)';
    }
  </script>
</body>
</html>`;
}

export function exportInteractiveQuizHtml({ paperInfo, questions }) {
  const html = buildInteractiveQuizHtml({ paperInfo, questions });
  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  const name = `${(paperInfo?.examName || 'Practice_Quiz').replace(/\s+/g, '_')}_Quiz.html`;
  saveAs(blob, name);
}

// 6. Zero-Dependency Store ZIP Builder for Batch Download
const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let k = 0; k < 8; k++) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[i] = c >>> 0;
  }
  return table;
})();

function crc32(bytes) {
  let crc = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) {
    crc = CRC_TABLE[(crc ^ bytes[i]) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

export async function createZipBlob(files) {
  const encoder = new TextEncoder();
  const localChunks = [];
  const centralChunks = [];
  let offset = 0;

  for (const file of files) {
    const nameBytes = encoder.encode(file.name);
    const dataBytes =
      file.data instanceof Uint8Array
        ? file.data
        : file.data instanceof Blob
          ? new Uint8Array(await file.data.arrayBuffer())
          : encoder.encode(String(file.data ?? ''));

    const crc = crc32(dataBytes);
    const localHeader = new Uint8Array(30 + nameBytes.length);
    const lv = new DataView(localHeader.buffer);
    lv.setUint32(0, 0x04034b50, true);
    lv.setUint16(4, 20, true);
    lv.setUint16(6, 0x0800, true);
    lv.setUint16(8, 0, true);
    lv.setUint16(10, 0, true);
    lv.setUint16(12, 0, true);
    lv.setUint32(14, crc, true);
    lv.setUint32(18, dataBytes.length, true);
    lv.setUint32(22, dataBytes.length, true);
    lv.setUint16(26, nameBytes.length, true);
    lv.setUint16(28, 0, true);
    localHeader.set(nameBytes, 30);

    localChunks.push(localHeader, dataBytes);

    const centralHeader = new Uint8Array(46 + nameBytes.length);
    const cv = new DataView(centralHeader.buffer);
    cv.setUint32(0, 0x02014b50, true);
    cv.setUint16(4, 20, true);
    cv.setUint16(6, 20, true);
    cv.setUint16(8, 0x0800, true);
    cv.setUint16(10, 0, true);
    cv.setUint16(12, 0, true);
    cv.setUint16(14, 0, true);
    cv.setUint32(16, crc, true);
    cv.setUint32(20, dataBytes.length, true);
    cv.setUint32(24, dataBytes.length, true);
    cv.setUint16(28, nameBytes.length, true);
    cv.setUint16(30, 0, true);
    cv.setUint16(32, 0, true);
    cv.setUint16(34, 0, true);
    cv.setUint16(36, 0, true);
    cv.setUint32(38, 0, true);
    cv.setUint32(42, offset, true);
    centralHeader.set(nameBytes, 46);

    centralChunks.push(centralHeader);
    offset += localHeader.length + dataBytes.length;
  }

  const centralSize = centralChunks.reduce((s, c) => s + c.length, 0);
  const eocd = new Uint8Array(22);
  const ev = new DataView(eocd.buffer);
  ev.setUint32(0, 0x06054b50, true);
  ev.setUint16(4, 0, true);
  ev.setUint16(6, 0, true);
  ev.setUint16(8, files.length, true);
  ev.setUint16(10, files.length, true);
  ev.setUint32(12, centralSize, true);
  ev.setUint32(16, offset, true);
  ev.setUint16(20, 0, true);

  return new Blob([...localChunks, ...centralChunks, eocd], { type: 'application/zip' });
}
