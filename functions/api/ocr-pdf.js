import { validateSchoolLicense, jsonResponse } from './_security.js';

export async function onRequestPost(context) {
  try {
    const { request, env } = context;
    const token = request.headers.get('x-school-token');
    const allowedTokens = env.ALLOWED_SCHOOL_TOKENS || env.ALLOWED_SCHOOL_TOK || '';

    const school = validateSchoolLicense(token, allowedTokens);
    if (!school) {
      return jsonResponse({
        success: false,
        error: 'Unauthorized: A valid School License Key is required.'
      }, 401);
    }

    const geminiKey = env.GEMINI_API_KEY;
    if (!geminiKey) {
      return jsonResponse({
        success: false,
        error: 'GEMINI_API_KEY is not configured on Cloudflare Pages for Vision OCR.'
      }, 500);
    }

    const body = await request.json().catch(() => ({}));
    const { images = [] } = body;
    if (!Array.isArray(images) || images.length === 0 || images.length > 6) {
      return jsonResponse({ success: false, error: 'Provide between 1 and 6 page images for OCR.' }, 400);
    }

    const parts = [
      {
        text: 'Transcribe all educational text, headings, definitions, formulas, and exercises from these scanned textbook pages accurately in plain readable text. Preserve chapter/topic headings. Do not add commentary.'
      }
    ];

    for (const imgDataUrl of images) {
      if (typeof imgDataUrl !== 'string' || imgDataUrl.length > 2_500_000) {
        return jsonResponse({ success: false, error: 'Invalid or oversized page image payload.' }, 400);
      }
      const match = imgDataUrl.match(/^data:image\/(jpeg|jpg|png|webp);base64,([A-Za-z0-9+/=]+)$/);
      if (!match) {
        return jsonResponse({ success: false, error: 'Invalid image format. Only JPEG/PNG/WebP base64 data URLs are allowed.' }, 400);
      }
      parts.push({
        inlineData: {
          mimeType: match[1] === 'jpg' ? 'image/jpeg' : `image/${match[1]}`,
          data: match[2]
        }
      });
    }

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 55000);
    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${geminiKey}`;

    const resp = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts }],
        generationConfig: {
          temperature: 0.1,
          maxOutputTokens: 8192,
          thinkingConfig: { thinkingBudget: 0 }
        }
      }),
      signal: controller.signal
    });
    clearTimeout(timer);

    if (!resp.ok) {
      const err = await resp.json().catch(() => ({}));
      throw new Error(err?.error?.message || `Gemini OCR status ${resp.status}`);
    }

    const data = await resp.json();
    const extractedText = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
    return jsonResponse({ success: true, text: extractedText });
  } catch (error) {
    return jsonResponse({
      success: false,
      error: error.message || 'OCR failed'
    }, 500);
  }
}

export async function onRequestOptions() {
  return new Response(null, {
    status: 204,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization, x-school-token'
    }
  });
}
