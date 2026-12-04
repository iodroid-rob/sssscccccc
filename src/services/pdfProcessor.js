/* eslint-disable no-control-regex */
// Client-side PDF Text Extractor + Sanitizer + Server-Proxied Scanned PDF OCR
import * as pdfjsLib from 'pdfjs-dist';
import { getStoredSchoolLicense } from './aiService';

pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
  'pdfjs-dist/build/pdf.worker.min.mjs',
  import.meta.url
).toString();

export const MAX_PDF_BYTES = 25 * 1024 * 1024; // 25 MB cap per chapter PDF
export const MAX_PDF_PAGES = 80; // Prevent browser memory exhaustion

/**
 * Verifies that the uploaded buffer actually starts with a %PDF- header.
 */
export function hasValidPdfHeader(arrayBuffer) {
  if (!arrayBuffer || arrayBuffer.byteLength < 5) return false;
  const headerSlice = new Uint8Array(arrayBuffer.slice(0, 1024));
  const headerText = new TextDecoder('latin1').decode(headerSlice);
  return headerText.includes('%PDF-');
}

/**
 * Sanitizes extracted PDF or OCR text:
 * - Strips ASCII control chars (except tab/newline)
 * - Strips Unicode zero-width & bidi override characters
 * - Strips raw angle brackets (<, >) to prevent HTML/XML tag injection
 */
export function sanitizeExtractedPdfText(rawText, maxChars = 60000) {
  if (typeof rawText !== 'string') return '';
  return rawText
    .slice(0, maxChars)
    .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '')
    .replace(/[\u200B-\u200F\u202A-\u202E\u2066-\u2069\uFEFF]/g, '')
    .replace(/[<>]/g, '')
    .replace(/[ \t]+/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

async function runVisionOcrBatch(imageDataUrls) {
  const schoolLicense = getStoredSchoolLicense();

  const resp = await fetch('/api/ocr-pdf', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-school-token': schoolLicense
    },
    body: JSON.stringify({ images: imageDataUrls })
  });

  const data = await resp.json().catch(() => ({}));
  if (resp.ok && data.success && typeof data.text === 'string') {
    return sanitizeExtractedPdfText(data.text, 20000);
  }

  throw new Error(
    data?.error ||
      `Scanned PDF OCR requires the secure backend proxy (/api/ocr-pdf, HTTP ${resp.status}). Direct browser API calls are disabled.`
  );
}

async function renderPageToJpeg(page, scale = 1.35) {
  const viewport = page.getViewport({ scale });
  const canvas = document.createElement('canvas');
  canvas.width = Math.floor(viewport.width);
  canvas.height = Math.floor(viewport.height);
  const ctx = canvas.getContext('2d');
  await page.render({ canvasContext: ctx, viewport }).promise;
  return canvas.toDataURL('image/jpeg', 0.72);
}

/**
 * Extracts and sanitizes text from a PDF file. Automatically detects scanned/image-only pages
 * and runs server-proxied AI Vision OCR when embedded text is missing.
 */
export async function processPdfFile(file, onProgress) {
  if (!file) {
    throw new Error('No file selected.');
  }
  if (file.type !== 'application/pdf' && !file.name?.toLowerCase().endsWith('.pdf')) {
    throw new Error('Please upload a valid PDF file.');
  }
  if (file.size > MAX_PDF_BYTES) {
    throw new Error(`PDF file is too large (${Math.round(file.size / (1024 * 1024))} MB). Maximum allowed is 25 MB.`);
  }

  const arrayBuffer = await file.arrayBuffer();
  if (!hasValidPdfHeader(arrayBuffer)) {
    throw new Error('Invalid PDF file: missing %PDF- binary signature.');
  }

  const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
  const totalPages = pdf.numPages;

  if (totalPages > MAX_PDF_PAGES) {
    throw new Error(`PDF has ${totalPages} pages. Please upload chapter-wise PDFs (max ${MAX_PDF_PAGES} pages each).`);
  }

  if (onProgress) {
    onProgress({ stage: 'Reading PDF pages...', currentPage: 0, totalPages, isScanned: false });
  }

  const pageTexts = [];
  const scannedPageNumbers = [];

  for (let i = 1; i <= totalPages; i++) {
    const page = await pdf.getPage(i);
    const content = await page.getTextContent();
    const rawPageText = content.items.map((item) => item.str).join(' ');
    const text = sanitizeExtractedPdfText(rawPageText, 12000);
    pageTexts.push(text);

    if (text.length < 35) {
      scannedPageNumbers.push(i);
    }

    if (onProgress) {
      onProgress({
        stage: `Scanning page ${i} of ${totalPages}...`,
        currentPage: i,
        totalPages,
        isScanned: scannedPageNumbers.length > 0
      });
    }
  }

  const isScanned = scannedPageNumbers.length > totalPages * 0.4;

  // If there are scanned pages, render up to 20 pages and OCR them in batches of 4
  if (scannedPageNumbers.length > 0) {
    const pagesToOcr = scannedPageNumbers.slice(0, 20);
    const batchSize = 4;

    for (let idx = 0; idx < pagesToOcr.length; idx += batchSize) {
      const batchPageNums = pagesToOcr.slice(idx, idx + batchSize);
      if (onProgress) {
        onProgress({
          stage: `Scanned PDF detected — running Secure Vision OCR on pages ${batchPageNums[0]}–${batchPageNums[batchPageNums.length - 1]}...`,
          currentPage: batchPageNums[batchPageNums.length - 1],
          totalPages,
          isScanned: true
        });
      }

      const images = [];
      for (const pageNum of batchPageNums) {
        const page = await pdf.getPage(pageNum);
        const imgUrl = await renderPageToJpeg(page);
        images.push(imgUrl);
      }

      const ocrText = await runVisionOcrBatch(images);
      pageTexts[batchPageNums[0] - 1] = ocrText;
    }
  }

  const combinedText = sanitizeExtractedPdfText(
    pageTexts.filter((t) => t && t.trim().length > 0).join('\n\n'),
    60000
  );

  if (!combinedText) {
    throw new Error('Could not extract any readable text from this PDF.');
  }

  return {
    text: combinedText,
    pageCount: totalPages,
    isScanned
  };
}
