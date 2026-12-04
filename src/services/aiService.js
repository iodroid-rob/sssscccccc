// Universal AI Service: Enterprise Backend Proxy + Direct Fallback (Groq & Gemini)

const API_KEY_STORAGE = 'examcraft_ai_api_key';
const PROVIDER_STORAGE = 'examcraft_ai_provider';
const MODEL_STORAGE = 'examcraft_ai_model';
const SCHOOL_LICENSE_STORAGE = 'examcraft_school_license';
const DEFAULT_SCHOOL_LICENSE = 'SCH-DPS-2026-X9A'; // Pre-activated Enterprise School Demo Key

export const PROVIDERS = {
  GROQ: 'groq',
  GEMINI: 'gemini'
};

export const AVAILABLE_GROQ_MODELS = [
  { 
    id: 'llama-3.3-70b-versatile', 
    name: 'Llama 3.3 70B Versatile (Recommended - 500 tokens/sec & Top IQ)', 
    badge: 'Blazing Fast & Smart' 
  },
  { 
    id: 'llama-3.1-8b-instant', 
    name: 'Llama 3.1 8B Instant (Sub-second Generation)', 
    badge: 'Ultra Fast' 
  },
  { 
    id: 'mixtral-8x7b-32768', 
    name: 'Mixtral 8x7B (Large Context)', 
    badge: 'Balanced' 
  }
];

export const AVAILABLE_GEMINI_MODELS = [
  { 
    id: 'gemini-4-hydrogen', 
    name: 'Gemini 4 Hydrogen (Next-Gen Reasoning & Speed)', 
    badge: 'Flagship' 
  },
  { 
    id: 'gemini-2.5-flash', 
    name: 'Gemini 2.5 Flash (Verified Fast & Stable)', 
    badge: 'Recommended' 
  },
  { 
    id: 'gemini-3.8-flash', 
    name: 'Gemini 3.8 Flash (Latest Intelligent Reasoning)', 
    badge: 'Newest Flash' 
  },
  { 
    id: 'gemini-3.5-flash', 
    name: 'Gemini 3.5 Flash', 
    badge: 'Stable' 
  },
  { 
    id: 'gemini-flash-latest', 
    name: 'Gemini Flash Latest', 
    badge: 'Auto-Updated' 
  }
];

// --- School Tenant & Licensing Management ---
export function getStoredSchoolLicense() {
  const stored = localStorage.getItem(SCHOOL_LICENSE_STORAGE);
  if (stored && stored.trim().length > 3) return stored.trim();
  return DEFAULT_SCHOOL_LICENSE;
}

export function saveStoredSchoolLicense(token) {
  if (token && token.trim()) {
    localStorage.setItem(SCHOOL_LICENSE_STORAGE, token.trim());
  } else {
    localStorage.removeItem(SCHOOL_LICENSE_STORAGE);
  }
}

export async function verifySchoolLicenseOnServer(token) {
  const licenseToken = token || getStoredSchoolLicense();
  try {
    const res = await fetch('/api/verify-license', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ licenseToken })
    });
    const data = await res.json();
    return data;
  } catch {
    return { success: false, error: 'Cannot connect to School Security Server' };
  }
}

export async function checkServerShield() {
  try {
    const res = await fetch('/api/health');
    if (!res.ok) return { online: false };
    const data = await res.json();
    return { online: true, ...data };
  } catch {
    return { online: false };
  }
}

// --- API Key & Provider Storage (for BYOK / direct fallback) ---
export function getStoredApiKey() {
  const local = localStorage.getItem(API_KEY_STORAGE);
  if (local && local.trim().length > 5) return local.trim();
  return '';
}

export function saveStoredApiKey(key) {
  if (key && key.trim()) {
    localStorage.setItem(API_KEY_STORAGE, key.trim());
    if (key.trim().startsWith('gsk_')) {
      saveStoredProvider(PROVIDERS.GROQ);
      saveStoredModel('llama-3.3-70b-versatile');
    } else if (key.trim().startsWith('AIza') || key.trim().startsWith('AQ.')) {
      saveStoredProvider(PROVIDERS.GEMINI);
      saveStoredModel('gemini-2.5-flash');
    }
  } else {
    localStorage.removeItem(API_KEY_STORAGE);
  }
}

export function getStoredProvider() {
  const stored = localStorage.getItem(PROVIDER_STORAGE);
  if (stored) return stored;
  const key = getStoredApiKey();
  if (key.startsWith('gsk_')) return PROVIDERS.GROQ;
  return PROVIDERS.GEMINI;
}

export function saveStoredProvider(provider) {
  localStorage.setItem(PROVIDER_STORAGE, provider);
}

export function getStoredModel() {
  const provider = getStoredProvider();
  const stored = localStorage.getItem(MODEL_STORAGE);
  if (stored) return stored;
  return provider === PROVIDERS.GROQ ? 'llama-3.3-70b-versatile' : 'gemini-2.5-flash';
}

export function saveStoredModel(model) {
  localStorage.setItem(MODEL_STORAGE, model);
}

// Test Connection strictly through the Secure Backend Proxy (no direct browser API calls)
export async function testConnection() {
  const server = await checkServerShield();
  if (!server.online) {
    throw new Error('Enterprise Security Proxy (/api/health) is unreachable. Direct browser AI calls are disabled.');
  }

  const licCheck = await verifySchoolLicenseOnServer(getStoredSchoolLicense());
  if (!licCheck.success) {
    throw new Error(licCheck.error || 'School License verification failed.');
  }

  return {
    success: true,
    provider: 'Enterprise Protected Proxy',
    activeModel: `${licCheck.school?.name} (${licCheck.school?.tier})`
  };
}

// Robust JSON parser with Auto-Repair for truncated LLM responses
export function safeParseJsonWithRepair(rawText) {
  let cleaned = rawText.trim();
  if (cleaned.startsWith('```json')) cleaned = cleaned.replace(/^```json/, '').replace(/```$/, '').trim();
  else if (cleaned.startsWith('```')) cleaned = cleaned.replace(/^```/, '').replace(/```$/, '').trim();

  // 1. Direct parse attempt
  try {
    const parsed = JSON.parse(cleaned);
    return parsed.questions || (Array.isArray(parsed) ? parsed : []);
  } catch (err) {
    console.warn('Direct JSON parse failed. Attempting intelligent truncation recovery...', err.message);
  }

  // 2. Intelligent recovery for truncated output
  const lastObjectEnd = cleaned.lastIndexOf('}');
  if (lastObjectEnd !== -1) {
    const repairedObject = cleaned.substring(0, lastObjectEnd + 1) + ']}';
    try {
      const parsed = JSON.parse(repairedObject);
      const list = parsed.questions || (Array.isArray(parsed) ? parsed : []);
      if (list.length > 0) {
        return list;
      }
    } catch {}

    const repairedArray = cleaned.substring(0, lastObjectEnd + 1) + ']';
    try {
      const parsed = JSON.parse(repairedArray);
      const list = Array.isArray(parsed) ? parsed : parsed.questions || [];
      if (list.length > 0) {
        return list;
      }
    } catch {}
  }

  throw new Error('Model response was cut off before valid questions could be completed. Please try again with fewer questions or use Groq.');
}

// ================= MASTER GENERATOR (Strictly Server-Proxied) =================
export async function generateFullPaperWithAi({
  providerChoice,
  modelChoice,
  subject,
  classLevel,
  chapters,
  difficulty = 'Balanced',
  targetMarks = 80,
  typeBreakdown = {},
  specialInstructions = '',
  sourceMaterial = '',
  language = 'English'
}) {
  const schoolLicense = getStoredSchoolLicense();

  const response = await fetch('/api/generate-paper', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-school-token': schoolLicense
    },
    body: JSON.stringify({
      provider: providerChoice || getStoredProvider(),
      model: modelChoice || getStoredModel(),
      subject,
      classLevel,
      chapters,
      difficulty,
      targetMarks,
      typeBreakdown,
      specialInstructions,
      sourceMaterial,
      language
    })
  });

  const result = await response.json().catch(() => ({}));

  if (response.ok && result.success && Array.isArray(result.questions)) {
    return result.questions;
  }

  throw new Error(
    result?.error || `Secure paper generation failed (HTTP ${response.status}).`
  );
}

// ================= SINGLE QUESTION REGENERATION =================
export async function regenerateSingleQuestionWithAi({
  question,
  subject = 'General',
  classLevel = 'Class 10',
  chapters = [],
  difficulty = 'Balanced',
  sourceMaterial = '',
  language = 'English'
}) {
  if (!question || !question.type) {
    throw new Error('Invalid question selected for regeneration.');
  }

  const marks = Number(question.marks) || 1;
  const avoidSnippet = (question.text || '').replace(/\s+/g, ' ').trim().slice(0, 180);

  const questions = await generateFullPaperWithAi({
    providerChoice: getStoredProvider(),
    modelChoice: getStoredModel(),
    subject,
    classLevel,
    chapters,
    difficulty,
    targetMarks: marks,
    typeBreakdown: {
      [question.type]: { count: 1, marks }
    },
    specialInstructions: avoidSnippet
      ? `Generate 1 fresh, completely different ${question.type.toUpperCase()} question worth ${marks} mark(s). Do NOT repeat or paraphrase this previous question: "${avoidSnippet}".`
      : `Generate 1 fresh ${question.type.toUpperCase()} question worth ${marks} mark(s).`,
    sourceMaterial,
    language
  });

  if (!Array.isArray(questions) || questions.length === 0) {
    throw new Error('AI did not return a replacement question. Please try again.');
  }

  return {
    ...questions[0],
    type: question.type,
    marks,
    answerLinesCount: questions[0].answerLinesCount || question.answerLinesCount,
    bookId: question.bookId,
    chapterId: question.chapterId
  };
}
