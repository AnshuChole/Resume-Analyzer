import type {
  AnalysisResult,
  EducationAnalysis,
  MatchedSkill,
  ProjectAnalysis,
  QualityAnalysis,
  ScoreBreakdownItem,
} from './types';
import { extractSkills } from './skills';

/* ---------- Text utilities: TF-IDF + cosine similarity ---------- */

const STOPWORDS = new Set([
  'a', 'an', 'and', 'are', 'as', 'at', 'be', 'by', 'for', 'from', 'has', 'have', 'he', 'her', 'his',
  'i', 'in', 'is', 'it', 'its', 'of', 'on', 'or', 'our', 'she', 'that', 'the', 'their', 'them',
  'they', 'this', 'to', 'was', 'we', 'were', 'will', 'with', 'you', 'your', 'should', 'must',
  'can', 'may', 'also', 'any', 'all', 'not', 'but', 'other', 'which', 'who', 'whom', 'than', 'then',
]);

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9+#./\s-]/g, ' ')
    .split(/\s+/)
    .map((t) => t.replace(/^[-.]+|[-.]+$/g, ''))
    .filter((t) => t.length > 1 && !STOPWORDS.has(t));
}

function termFreq(tokens: string[]): Map<string, number> {
  const tf = new Map<string, number>();
  for (const t of tokens) tf.set(t, (tf.get(t) ?? 0) + 1);
  for (const [k, v] of tf) tf.set(k, v / tokens.length);
  return tf;
}

export function cosineSimilarity(textA: string, textB: string): number {
  const tokensA = tokenize(textA);
  const tokensB = tokenize(textB);
  if (tokensA.length === 0 || tokensB.length === 0) return 0;

  const tfA = termFreq(tokensA);
  const tfB = termFreq(tokensB);

  // Single document pair: IDF terms cancel out, so plain cosine of TF vectors
  // over the union vocabulary gives the same ranking direction as full TF-IDF.
  let dot = 0;
  for (const [term, fa] of tfA) {
    const fb = tfB.get(term);
    if (fb) dot += fa * fb;
  }
  const normA = Math.sqrt([...tfA.values()].reduce((s, v) => s + v * v, 0));
  const normB = Math.sqrt([...tfB.values()].reduce((s, v) => s + v * v, 0));
  if (normA === 0 || normB === 0) return 0;
  return dot / (normA * normB);
}

/* ---------- CGPA / percentage extraction ---------- */

interface CgpaInfo {
  value: number;
  type: 'cgpa' | 'percentage';
  scale: number | null;
}

export function extractCgpa(text: string): CgpaInfo | null {
  const lower = text.toLowerCase().replace(/\n/g, ' ');

  // CGPA forms: "CGPA: 7.8", "cgpa of 8.2/10", "8.5 cgpa", "CGPA 9.1 out of 10"
  const cgpaPatterns = [
    /cgpa[:\s]*(?:of[:\s]*)?(\d{1}\.\d{1,2})\s*(?:\/\s*(\d{1,2})|out of (\d{1,2}))?/,
    /cgpa[:\s]*(?:of[:\s]*)?(\d{1})(?:\.\d{1,2})?\s*(?:\/\s*(\d{1,2})|out of (\d{1,2}))?/,
    /(\d{1}\.\d{1,2})\s*\/\s*(\d{1,2})\s*(?:cgpa|gpa)/,
    /(\d{1}\.\d{1,2})\s*cgpa/,
  ];
  for (const p of cgpaPatterns) {
    const m = lower.match(p);
    if (m) {
      const value = parseFloat(m[1]);
      const scale = m[2] ? parseInt(m[2], 10) : m[3] ? parseInt(m[3], 10) : /(\d{1,2})\s*\/\s*\d/.test(lower) ? null : 10;
      if (value > 0 && value <= (scale ?? 10)) return { value, type: 'cgpa', scale: scale ?? 10 };
    }
  }

  // Percentage forms: "75%", "75 %", "percentage: 78.5", "aggregate 82%"
  const pctPatterns = [
    /percentage[:\s]*(\d{1,3}(?:\.\d{1,2})?)\s*%?/,
    /(\d{1,3}(?:\.\d{1,2})?)\s*%/,
    /aggregate[:\s]*(\d{1,3}(?:\.\d{1,2})?)\s*%?/,
  ];
  for (const p of pctPatterns) {
    const m = lower.match(p);
    if (m) {
      const value = parseFloat(m[1]);
      if (value >= 30 && value <= 100) return { value, type: 'percentage', scale: 100 };
    }
  }

  // CGPA written without decimal: "CGPA: 8"
  const m = lower.match(/cgpa[:\s]*(\d{1})\b(?!\.\d)/);
  if (m) {
    const value = parseInt(m[1], 10);
    if (value > 0 && value <= 10) return { value, type: 'cgpa', scale: 10 };
  }

  return null;
}

function cgpaToPercentEquivalent(info: CgpaInfo): number {
  if (info.type === 'percentage') return info.value;
  return info.value * 10; // standard 10-point equivalence
}

/* ---------- Education extraction ---------- */

const DEGREE_PATTERNS: { label: string; re: RegExp }[] = [
  { label: 'B.Tech', re: /\b(b\.?tech|bachelor of technology)\b/i },
  { label: 'B.E.', re: /\b(b\.?e\.?|bachelor of engineering)\b/i },
  { label: 'B.Sc.', re: /\b(b\.?sc|bachelor of science)\b/i },
  { label: 'BCA', re: /\b(bca|bachelor of computer applications)\b/i },
  { label: 'M.Tech', re: /\b(m\.?tech|master of technology)\b/i },
  { label: 'M.Sc.', re: /\b(m\.?sc|master of science)\b/i },
  { label: 'MCA', re: /\b(mca|master of computer applications)\b/i },
  { label: 'MBA', re: /\b(mba|master of business administration)\b/i },
  { label: 'M.E.', re: /\b(m\.?e\.?|master of engineering)\b/i },
  { label: 'Diploma', re: /\b(diploma)\b/i },
  { label: 'PhD', re: /\b(ph\.?d|doctorate)\b/i },
];

const BRANCHES = [
  'Computer Science', 'Information Technology', 'Electronics', 'Electrical', 'Mechanical',
  'Civil', 'Data Science', 'Artificial Intelligence', 'Machine Learning', 'Chemical',
  'Instrumentation', 'Telecommunications', 'Software Engineering',
];

export function extractEducation(text: string) {
  const degree = DEGREE_PATTERNS.find((d) => d.re.test(text))?.label ?? null;

  let branch: string | null = null;
  const branchRe = new RegExp(`(?:b\\.?tech|b\\.?e\\.|b\\.?sc|m\\.?tech|m\\.?sc|be|me)[\\s,.:-]+(?:in|with)\\s+([a-z\\s&]{3,40}?)(?=[,.]|\\band\\b|$)`, 'i');
  const branchMatch = text.match(branchRe);
  if (branchMatch) {
    const candidate = branchMatch[1].trim();
    branch = BRANCHES.find((b) => candidate.toLowerCase().includes(b.toLowerCase())) ?? null;
  }
  if (!branch) {
    branch = BRANCHES.find((b) => new RegExp(`\\b${b}\\b`, 'i').test(text)) ?? null;
  }

  let college: string | null = null;
  const collegeRe = /(?:college|institute|university|school of)[A-Za-z\s&.']*(?:of\s+[A-Za-z\s&.]+)?/;
  const collegeMatch = text.match(new RegExp(`[A-Z][A-Za-z&.\\s]{2,50}(?:College|Institute|University)`, 'g'));
  if (collegeMatch) {
    college = collegeMatch[0].replace(/\s+/g, ' ').trim();
  } else if (collegeRe.test(text)) {
    const m2 = text.match(collegeRe);
    if (m2) college = m2[0].trim();
  }

  return { degree, branch, college };
}

/* ---------- JD requirement extraction ---------- */

function extractRequiredCgpa(jd: string): { value: number; type: 'cgpa' | 'percentage' } | null {
  const cgpa = jd.match(/(?:cgpa|gpa)[:\s]*(?:of[:\s]*)?(?:minimum[:\s]*)?(\d(?:\.\d)?)/i)
    ?? jd.match(/minimum[:\s]+(?:of[:\s]*)?(\d(?:\.\d)?)\s*cgpa/i)
    ?? jd.match(/(\d(?:\.\d)?)\s*\/\s*10\s*(?:cgpa|gpa)/i);
  if (cgpa) {
    const value = parseFloat(cgpa[1]);
    if (value > 0 && value <= 10) return { value, type: 'cgpa' };
  }
  const pct = jd.match(/(\d{1,3})\s*%\s*(?:or above|minimum|aggregate)/i)
    ?? jd.match(/(?:minimum|at least|above)\s*(\d{1,3})\s*%/i)
    ?? jd.match(/(\d{1,3})\s*%/);
  if (pct) {
    const value = parseFloat(pct[1]);
    if (value >= 30 && value <= 100) return { value, type: 'percentage' };
  }
  return null;
}

const QUAL_DEGREES = ['B.Tech', 'B.E.', 'B.Sc.', 'BCA', 'M.Tech', 'M.Sc.', 'MCA', 'MBA', 'M.E.', 'Diploma', 'PhD', 'Bachelor', 'Master'];

export function extractRequiredQualification(jd: string): string | null {
  const found = QUAL_DEGREES.filter((d) => new RegExp(`\\b${d.replace(/\./g, '\\.')}\\b`, 'i').test(jd));
  if (found.length === 0) return null;
  return [...new Set(found)].join(' / ');
}

/* ---------- Project extraction ---------- */

export function extractProjects(resume: string, jd: string): ProjectAnalysis[] {
  const lines = resume.split(/\n/);
  const projectLines: string[] = [];
  let inProjects = false;
  for (const line of lines) {
    if (/^\s*(projects?|academic\s+projects?|key\s+projects?)\s*[:\-]?\s*$/i.test(line)) {
      inProjects = true;
      continue;
    }
    if (/^\s*(education|experience|skills|certifications?|internships?|achievements?|courses?)\s*[:\-]?\s*$/i.test(line)) {
      inProjects = false;
      continue;
    }
    if (inProjects && line.trim().length > 10) projectLines.push(line.trim());
  }

  // Fallback: bullet lines that mention project keywords anywhere
  if (projectLines.length === 0) {
    for (const line of lines) {
      if (/\bproject\b/i.test(line) && line.trim().length > 20 && line.trim().length < 400) {
        projectLines.push(line.trim());
      }
    }
  }

  const jdTokens = new Set(tokenize(jd));
  const projects: ProjectAnalysis[] = [];
  for (const line of projectLines.slice(0, 8)) {
    const title = line
      .replace(/^[-*•\d.\s]+/, '')
      .replace(/\(.*?\)/g, '')
      .split(/[.|,:](?=\s|$)/)[0]
      .trim()
      .slice(0, 80);
    if (!title) continue;

    const tokens = tokenize(line);
    const overlap = tokens.filter((t) => jdTokens.has(t));
    const relevance = Math.min(100, Math.round((overlap.length / Math.max(6, tokens.length)) * 100));
    projects.push({
      title: title || line.slice(0, 60),
      relevanceScore: relevance,
      matchedPoints: [...new Set(overlap)].slice(0, 8),
    });
  }
  return projects.slice(0, 6);
}

/* ---------- Certifications ---------- */

function extractCertifications(resume: string): string[] {
  const certs: string[] = [];
  let inCerts = false;
  for (const line of resume.split(/\n/)) {
    if (/^\s*certifications?\s*[:\-]?\s*$/i.test(line)) {
      inCerts = true;
      continue;
    }
    if (/^\s*(education|experience|skills|projects?|internships?|achievements?)\s*[:\-]?\s*$/i.test(line)) {
      inCerts = false;
      continue;
    }
    if (inCerts && line.trim().length > 5) certs.push(line.trim().slice(0, 100));
  }
  if (certs.length === 0) {
    for (const line of resume.split(/\n/)) {
      if (/certificate|certified/i.test(line) && line.trim().length < 120) certs.push(line.trim());
    }
  }
  return certs.slice(0, 6);
}

/* ---------- Experience / internships ---------- */

function extractExperience(resume: string) {
  const internships: string[] = [];
  let inIntern = false;
  for (const line of resume.split(/\n/)) {
    if (/^\s*(internships?|work experience|professional experience|experience)\s*[:\-]?\s*$/i.test(line)) {
      inIntern = true;
      continue;
    }
    if (/^\s*(education|skills|projects?|certifications?|achievements?)\s*[:\-]?\s*$/i.test(line)) {
      inIntern = false;
      continue;
    }
    if (inIntern && line.trim().length > 8) internships.push(line.trim().slice(0, 120));
  }
  const mentions = (resume.match(/\binternship\b|\bintern\b|\bexperience\b/gi) ?? []).length;
  return {
    internships: internships.slice(0, 5),
    experienceMentions: mentions,
  };
}

/* ---------- Quality analysis ---------- */

function analyzeQuality(resume: string): QualityAnalysis {
  const lower = resume.toLowerCase();
  const email = /[\w.+-]+@[\w-]+\.[\w.]+/.test(resume);
  const phone = /(\+?\d[\d\s-]{8,14}\d)/.test(resume);
  const linkedin = /linkedin\.com/i.test(lower);
  const github = /github\.com/i.test(lower);

  const sectionDefs = [
    { name: 'Education', re: /\beducation\b/ },
    { name: 'Skills', re: /\bskills?\b/ },
    { name: 'Projects', re: /\bprojects?\b/ },
    { name: 'Experience / Internship', re: /\b(experience|internship)\b/ },
    { name: 'Certifications', re: /\bcertificat/i },
    { name: 'Achievements', re: /\b(achievements?|awards?)\b/ },
  ];
  const sections = sectionDefs.map((s) => ({ name: s.name, found: s.re.test(lower) }));

  const wordCount = resume.trim().split(/\s+/).length;
  const checks = [
    {
      name: 'Email address present',
      passed: email,
      detail: email ? 'Email found' : 'No email address detected',
    },
    {
      name: 'Phone number present',
      passed: phone,
      detail: phone ? 'Phone number found' : 'No phone number detected',
    },
    {
      name: 'Word count between 250 and 900',
      passed: wordCount >= 250 && wordCount <= 900,
      detail: `${wordCount} words detected`,
    },
    {
      name: 'LinkedIn or GitHub link present',
      passed: linkedin || github,
      detail: linkedin || github ? 'Professional profile link found' : 'No LinkedIn/GitHub link detected',
    },
    {
      name: 'Core sections present (Education, Skills, Projects)',
      passed: sections.filter((s) => ['Education', 'Skills', 'Projects'].includes(s.name)).every((s) => s.found),
      detail: sections.filter((s) => s.found).map((s) => s.name).join(', ') || 'No standard section headings found',
    },
  ];

  const passedCount = checks.filter((c) => c.passed).length;
  const scannedLikely = wordCount < 40;

  return {
    contact: { email, phone, linkedin, github },
    sections,
    checks,
    score: Math.round((passedCount / checks.length) * 100),
    wordCount,
    scannedLikely,
  };
}

/* ---------- Job role detection ---------- */

const ROLE_KEYWORDS: [string, RegExp][] = [
  ['Data Analyst', /data analyst|data analytics/i],
  ['Data Scientist', /data scientist|data science/i],
  ['Machine Learning Engineer', /machine learning engineer|ml engineer/i],
  ['Software Developer', /software (developer|engineer|programmer)/i],
  ['Frontend Developer', /frontend|front-end developer/i],
  ['Backend Developer', /backend|back-end developer/i],
  ['Full Stack Developer', /full[-\s]?stack/i],
  ['Web Developer', /web developer/i],
  ['Business Analyst', /business analyst/i],
  ['DevOps Engineer', /devops/i],
  ['Cloud Engineer', /cloud engineer|aws engineer/i],
  ['Data Engineer', /data engineer/i],
  ['QA Engineer', /qa|quality assurance|test engineer/i],
];

export function detectJobRole(jd: string): string | null {
  const m = jd.match(/(?:job\s*(?:title|role|position)\s*[:\-]\s*)([A-Za-z&/\s]{3,50})/i);
  if (m) return m[1].trim();
  for (const [role, re] of ROLE_KEYWORDS) {
    if (re.test(jd)) return role;
  }
  return null;
}

/* ---------- Main analysis ---------- */

export function analyzeResume(resumeText: string, jdText: string): AnalysisResult {
  const jdSkills = extractSkills(jdText);
  const resumeSkills = extractSkills(resumeText);

  const matchedSkills: MatchedSkill[] = [];
  for (const { entry, exact } of jdSkills.matchedEntries) {
    if (resumeSkills.found.has(entry.name)) {
      // Check if the resume shows the same term (exact) or a synonym (related)
      const resumeExact = entry.synonyms.some((s) => {
        const escaped = s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        return new RegExp(`(^|[^a-z0-9+#.])${escaped}($|[^a-z0-9+#]|\\b)`, 'i').test(resumeText);
      });
      matchedSkills.push({ skill: entry.name, exact: exact && resumeExact, source: 'both' });
    }
  }
  const missingSkills = jdSkills.found.size
    ? [...jdSkills.found].filter((s) => !resumeSkills.found.has(s))
    : [];
  const additionalSkills = [...resumeSkills.found]
    .filter((s) => !jdSkills.found.has(s))
    .slice(0, 20);

  // JD keyword analysis (top TF terms in JD)
  const jdTokens = tokenize(jdText);
  const jdFreq = new Map<string, number>();
  for (const t of jdTokens) jdFreq.set(t, (jdFreq.get(t) ?? 0) + 1);
  const resumeLower = ' ' + resumeText.toLowerCase() + ' ';
  const topJdTerms = [...jdFreq.entries()]
    .sort((a, b) => b[1] - a[1])
    .filter(([t]) => t.length > 3)
    .slice(0, 25)
    .map(([t]) => t);
  const jdKeywordsFound = topJdTerms.filter((t) => resumeLower.includes(t));
  const jdKeywordsMissing = topJdTerms.filter((t) => !resumeLower.includes(t)).slice(0, 12);

  // Similarity
  const similarity = cosineSimilarity(resumeText, jdText);
  const textSimilarityPct = Math.round(similarity * 100);

  // Education
  const edu = extractEducation(resumeText);
  const requiredQual = extractRequiredQualification(jdText);
  const requiredCgpaInfo = extractRequiredCgpa(jdText);
  const resumeCgpa = extractCgpa(resumeText);

  let cgpaStatus: EducationAnalysis['cgpaStatus'];
  let cgpaMessage: string;
  if (!resumeCgpa) {
    cgpaStatus = 'not-found';
    cgpaMessage = 'No CGPA or percentage was detected in the resume. Add your CGPA or percentage under Education.';
  } else if (!requiredCgpaInfo) {
    cgpaStatus = 'not-specified';
    cgpaMessage = `Detected ${resumeCgpa.type === 'cgpa' ? 'CGPA' : 'percentage'}: ${resumeCgpa.value}${resumeCgpa.type === 'cgpa' ? '/10' : '%'}. The job description does not state a CGPA requirement, so no eligibility verdict is given.`;
  } else {
    const candidatePct = cgpaToPercentEquivalent(resumeCgpa);
    const requiredPct = requiredCgpaInfo.type === 'percentage' ? requiredCgpaInfo.value : requiredCgpaInfo.value * 10;
    if (candidatePct >= requiredPct) {
      cgpaStatus = 'met';
      cgpaMessage = `Requirement Met. Resume: ${resumeCgpa.value}${resumeCgpa.type === 'cgpa' ? '/10' : '%'} vs Required: ${requiredCgpaInfo.value}${requiredCgpaInfo.type === 'cgpa' ? '/10' : '%'}.`;
    } else {
      cgpaStatus = 'not-met';
      cgpaMessage = `Requirement Not Met. Resume: ${resumeCgpa.value}${resumeCgpa.type === 'cgpa' ? '/10' : '%'} vs Required: ${requiredCgpaInfo.value}${requiredCgpaInfo.type === 'cgpa' ? '/10' : '%'}.`;
    }
  }

  const educationMatchScore = (() => {
    let score = 0;
    if (edu.degree && requiredQual) {
      const reqDegs = requiredQual.split(' / ');
      const degreeMatch = reqDegs.some((r) => edu.degree && r.toLowerCase().includes(edu.degree.toLowerCase().replace(/\./g, '')));
      score += degreeMatch ? 60 : 20;
    } else if (edu.degree) score += 40;
    if (edu.branch) score += 20;
    if (resumeCgpa) score += 20;
    if (cgpaStatus === 'not-met') score = Math.max(0, score - 40);
    return Math.min(100, score);
  })();

  const education: EducationAnalysis = {
    degree: edu.degree,
    branch: edu.branch,
    college: edu.college,
    cgpa: resumeCgpa?.value ?? null,
    cgpaType: resumeCgpa?.type ?? null,
    cgpaScale: resumeCgpa?.scale ?? null,
    requiredQualification: requiredQual,
    requiredCgpa: requiredCgpaInfo?.value ?? null,
    requiredCgpaType: requiredCgpaInfo?.type ?? null,
    cgpaStatus,
    cgpaMessage,
    educationMatchScore,
  };

  // Projects
  const projects = extractProjects(resumeText, jdText);
  const avgProjectRelevance = projects.length
    ? Math.round(projects.reduce((s, p) => s + p.relevanceScore, 0) / projects.length)
    : 0;

  // Certifications & experience
  const certifications = extractCertifications(resumeText);
  const experience = extractExperience(resumeText);
  const jdMentionsExperience = /\b(internship|experience|fresher)\b/i.test(jdText);
  const experienceRelevanceNote = !jdMentionsExperience
    ? 'The job description does not mention experience or internship requirements.'
    : experience.experienceMentions > 0
      ? `The resume mentions internships or experience ${experience.experienceMentions} time(s), which aligns with the JD's experience expectations.`
      : 'The job description mentions experience or internships, but the resume does not appear to list any.';

  // Quality
  const quality = analyzeQuality(resumeText);

  // Score breakdown
  const requiredSkillCoverage = jdSkills.found.size
    ? matchedSkills.length / jdSkills.found.size
    : 0;
  const skillsPts = requiredSkillCoverage * 40;
  const similarityPts = (textSimilarityPct / 100) * 25;
  const projectPts = (avgProjectRelevance / 100) * 15;
  const educationPts = (educationMatchScore / 100) * 10;
  const qualityPts = (quality.score / 100) * 10;

  const breakdown: ScoreBreakdownItem[] = [
    { label: 'Required Skills', weight: 40, earned: Math.round(skillsPts * 10) / 10 },
    { label: 'Resume-JD Text Similarity', weight: 25, earned: Math.round(similarityPts * 10) / 10 },
    { label: 'Project Relevance', weight: 15, earned: Math.round(projectPts * 10) / 10 },
    { label: 'Education Match', weight: 10, earned: Math.round(educationPts * 10) / 10 },
    { label: 'Resume Completeness', weight: 10, earned: Math.round(qualityPts * 10) / 10 },
  ];

  const overallScore = Math.min(100, Math.max(0, Math.round(breakdown.reduce((s, b) => s + b.earned, 0))));

  // Suggestions
  const suggestions: string[] = [];
  if (missingSkills.length > 0) {
    suggestions.push(
      `Add or highlight these required skills from the JD that are missing from your resume: ${missingSkills.slice(0, 6).join(', ')}. Only include them if you genuinely have relevant knowledge or projects.`
    );
  }
  if (jdKeywordsMissing.length > 0) {
    suggestions.push(
      `The job description emphasizes these keywords that do not appear in your resume: ${jdKeywordsMissing.slice(0, 8).join(', ')}. Weave the relevant ones naturally into your skills and project descriptions.`
    );
  }
  if (!quality.contact.email) suggestions.push('Add a professional email address at the top of your resume.');
  if (!quality.contact.phone) suggestions.push('Include a phone number so recruiters can reach you.');
  if (!quality.contact.linkedin && !quality.contact.github) {
    suggestions.push('Add a LinkedIn or GitHub profile link to strengthen your contact section.');
  }
  const missingSections = quality.sections.filter((s) => !s.found).map((s) => s.name);
  if (missingSections.length > 0) {
    suggestions.push(`Consider adding these standard sections that are missing: ${missingSections.join(', ')}.`);
  }
  if (quality.wordCount < 250) {
    suggestions.push(`Your resume is quite short (${quality.wordCount} words). Expand project descriptions with tools used, your role and measurable outcomes.`);
  }
  if (quality.wordCount > 900) {
    suggestions.push(`Your resume is long (${quality.wordCount} words). Trim it to one page by keeping only the most relevant details.`);
  }
  if (projects.length === 0) {
    suggestions.push('No projects were detected. Add 2-3 projects with technologies used and results achieved, ideally ones related to the target role.');
  } else if (avgProjectRelevance < 35) {
    suggestions.push('Your projects appear only weakly related to this job description. Emphasize technologies and outcomes that match the role.');
  }
  if (!resumeCgpa) {
    suggestions.push('Add your CGPA or percentage under Education, since many employers screen on academic scores.');
  } else if (cgpaStatus === 'not-met') {
    suggestions.push('Your CGPA is below the JD requirement. Compensate by showcasing strong projects, internships and certifications.');
  }
  if (textSimilarityPct < 30) {
    suggestions.push('Overall overlap between your resume and the JD is low. Tailor your summary, skills and bullet points using the JD wording for the areas you actually cover.');
  }
  if (certifications.length === 0) {
    suggestions.push('Consider adding relevant certifications for this role if you have completed any courses.');
  }
  if (suggestions.length === 0) {
    suggestions.push('Strong overall fit. Keep your resume tailored to each JD and quantify achievements wherever possible.');
  }

  return {
    overallScore,
    breakdown,
    textSimilarityPct,
    matchedSkills,
    missingSkills,
    additionalSkills,
    jdKeywordsFound,
    jdKeywordsMissing,
    education,
    projects,
    experience: {
      internships: experience.internships,
      experienceMentions: experience.experienceMentions,
      relevanceNote: experienceRelevanceNote,
    },
    certifications,
    quality,
    suggestions: suggestions.slice(0, 10),
    jobRole: detectJobRole(jdText),
    resumeChars: resumeText.length,
    jdChars: jdText.length,
    analyzedAt: new Date().toISOString(),
  };
}
