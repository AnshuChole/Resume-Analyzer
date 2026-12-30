import * as pdfjsLib from 'pdfjs-dist';
import workerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';

pdfjsLib.GlobalWorkerOptions.workerSrc = workerUrl;

export async function extractPdfText(file: File): Promise<string> {
  const buffer = await file.arrayBuffer();
  const pdf = await pdfjsLib.getDocument({ data: buffer }).promise;

  // A scanned/image-based PDF usually has very little or no extractable text per page.
  let totalChars = 0;
  const chunks: string[] = [];

  for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
    const page = await pdf.getPage(pageNum);
    const content = await page.getTextContent();
    const pageText = content.items
      .map((item) => ('str' in item ? item.str : ''))
      .join(' ')
      .replace(/\s+/g, ' ')
      .trim();
    totalChars += pageText.length;
    if (pageText) chunks.push(pageText);
  }

  if (totalChars < 30 * pdf.numPages) {
    throw new Error(
      'This PDF looks like a scanned document or image-based PDF. OCR is not supported in this version. Please paste the text instead.'
    );
  }

  return chunks.join('\n\n');
}

export async function extractFileText(file: File): Promise<string> {
  const name = file.name.toLowerCase();
  if (name.endsWith('.pdf')) {
    return extractPdfText(file);
  }
  if (name.endsWith('.txt') || name.endsWith('.md')) {
    return file.text();
  }
  if (name.endsWith('.docx')) {
    throw new Error(
      'DOCX support is not available in this browser version. Please save the file as PDF, or paste the text directly.'
    );
  }
  throw new Error('Unsupported file type. Please upload a PDF or text file, or paste the text instead.');
}
