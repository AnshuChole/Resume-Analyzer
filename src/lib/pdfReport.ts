import { jsPDF } from 'jspdf';
import type { AnalysisResult } from './types';

export function downloadPdfReport(result: AnalysisResult, resumeFilename: string): void {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const pageW = doc.internal.pageSize.getWidth();
  const pageH = doc.internal.pageSize.getHeight();
  const margin = 48;
  let y = margin;

  const ensureSpace = (needed: number) => {
    if (y + needed > pageH - margin) {
      doc.addPage();
      y = margin;
    }
  };

  const heading = (text: string, size = 13) => {
    ensureSpace(30);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(size);
    doc.setTextColor(30, 41, 59);
    doc.text(text, margin, y);
    y += size + 6;
    doc.setDrawColor(37, 99, 235);
    doc.setLineWidth(1);
    doc.line(margin, y - 4, margin + 40, y - 4);
    y += 10;
  };

  const body = (text: string, opts: { size?: number; color?: [number, number, number]; indent?: number; bold?: boolean } = {}) => {
    const size = opts.size ?? 9.5;
    const indent = opts.indent ?? 0;
    doc.setFont('helvetica', opts.bold ? 'bold' : 'normal');
    doc.setFontSize(size);
    doc.setTextColor(...(opts.color ?? [51, 65, 85]));
    const lines = doc.splitTextToSize(text, pageW - margin * 2 - indent);
    for (const line of lines) {
      ensureSpace(size + 4);
      doc.text(line, margin + indent, y);
      y += size + 3;
    }
  };

  const list = (items: string[], color: [number, number, number] = [51, 65, 85]) => {
    for (const item of items) {
      ensureSpace(16);
      body(`• ${item}`, { indent: 10, color });
      y += 2;
    }
  };

  // Header
  doc.setFillColor(37, 99, 235);
  doc.rect(0, 0, pageW, 70, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(20);
  doc.setTextColor(255, 255, 255);
  doc.text('ResumeFit', margin, 36);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.text('Smart Resume & Job Description Analysis Report', margin, 54);
  y = 96;

  body(`Resume: ${resumeFilename}`, { bold: true });
  body(
    `Job role: ${result.jobRole ?? 'Not detected'}   |   Analysis date: ${new Date(result.analyzedAt).toLocaleString()}`,
    { size: 9 }
  );
  y += 8;

  // Score block
  doc.setFillColor(248, 250, 252);
  doc.rect(margin, y - 14, pageW - margin * 2, 64, 'F');
  doc.setDrawColor(226, 232, 240);
  doc.setLineWidth(0.5);
  doc.rect(margin, y - 14, pageW - margin * 2, 64);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(28);
  doc.setTextColor(37, 99, 235);
  doc.text(`${result.overallScore}%`, margin + 14, y + 20);
  doc.setFontSize(10);
  doc.setTextColor(30, 41, 59);
  doc.text('Overall Resume-JD Match Score', margin + 90, y + 6);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(71, 85, 105);
  doc.text(
    'Illustrative score based on the weighted model below. Not an official ATS score.',
    margin + 90,
    y + 22
  );
  y += 62;

  // Score breakdown
  heading('How the Score Was Calculated');
  for (const b of result.breakdown) {
    ensureSpace(16);
    body(`${b.label}: ${b.earned} / ${b.weight} pts`, { indent: 10 });
    y += 2;
  }
  body(`Resume-JD text similarity (cosine): ${result.textSimilarityPct}%`, { indent: 10 });
  y += 6;

  // Skills
  heading('Skills Analysis');
  body(`Matched skills (${result.matchedSkills.length}):`, { bold: true });
  list(
    result.matchedSkills.length
      ? result.matchedSkills.map((s) => `${s.skill}${s.exact ? '' : ' (related match)'}`)
      : ['None detected'],
    [22, 128, 28]
  );
  body(`Missing required skills (${result.missingSkills.length}):`, { bold: true });
  list(result.missingSkills.length ? result.missingSkills : ['None — all JD skills found'], [185, 28, 28]);
  body(`Additional skills on resume (${result.additionalSkills.length}):`, { bold: true });
  list(result.additionalSkills.length ? result.additionalSkills : ['None detected'], [37, 99, 235]);
  y += 4;

  // Education
  heading('Education & CGPA Analysis');
  body(`Degree: ${result.education.degree ?? 'Not detected'}`);
  body(`Branch: ${result.education.branch ?? 'Not detected'}`);
  body(`College: ${result.education.college ?? 'Not detected'}`);
  body(
    `CGPA / Percentage: ${result.education.cgpa !== null ? `${result.education.cgpa}${result.education.cgpaType === 'cgpa' ? '/10' : '%'}` : 'Not detected'}`
  );
  body(`Required qualification: ${result.education.requiredQualification ?? 'Not specified in JD'}`);
  body(`CGPA requirement: ${result.education.cgpaMessage}`);
  y += 4;

  // Projects
  heading('Project Relevance');
  if (result.projects.length === 0) {
    body('No projects were detected in the resume.', { color: [100, 116, 139] });
  } else {
    list(
      result.projects.map(
        (p) => `${p.title} — relevance ${p.relevanceScore}%${p.matchedPoints.length ? ` (matched: ${p.matchedPoints.join(', ')})` : ''}`
      )
    );
  }
  y += 4;

  // Experience & certifications
  heading('Experience & Certifications');
  body(`Experience/internship note: ${result.experience.relevanceNote}`);
  body(
    `Certifications: ${result.certifications.length ? result.certifications.join('; ') : 'None detected'}`
  );
  y += 4;

  // Keywords
  heading('Keyword Analysis');
  body(`JD keywords found in resume: ${result.jdKeywordsFound.slice(0, 15).join(', ') || 'None'}`);
  body(`JD keywords missing from resume: ${result.jdKeywordsMissing.join(', ') || 'None'}`);
  y += 4;

  // Quality
  heading('Resume Quality');
  body(`Quality score: ${result.quality.score}%  |  Word count: ${result.quality.wordCount}`);
  list(
    result.quality.checks.map((c) => `${c.passed ? 'PASS' : 'FAIL'} — ${c.name} (${c.detail})`),
    [51, 65, 85]
  );
  y += 4;

  // Suggestions
  heading('Improvement Suggestions');
  list(result.suggestions);

  // Footer
  ensureSpace(30);
  y += 8;
  body(
    'Generated by ResumeFit. This report is an educational estimate and does not guarantee job selection.',
    { size: 8, color: [148, 163, 184] }
  );

  doc.save('ResumeFit-Analysis-Report.pdf');
}
