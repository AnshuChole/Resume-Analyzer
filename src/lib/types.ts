export interface ScoreBreakdownItem {
  label: string;
  weight: number;
  earned: number;
}

export interface MatchedSkill {
  skill: string;
  exact: boolean;
  source: 'both' | 'resume';
}

export interface EducationAnalysis {
  degree: string | null;
  branch: string | null;
  college: string | null;
  cgpa: number | null;
  cgpaType: 'cgpa' | 'percentage' | null;
  cgpaScale: number | null;
  requiredQualification: string | null;
  requiredCgpa: number | null;
  requiredCgpaType: 'cgpa' | 'percentage' | null;
  cgpaStatus: 'met' | 'not-met' | 'not-specified' | 'not-found';
  cgpaMessage: string;
  educationMatchScore: number;
}

export interface ProjectAnalysis {
  title: string;
  relevanceScore: number;
  matchedPoints: string[];
}

export interface QualityAnalysis {
  contact: {
    email: boolean;
    phone: boolean;
    linkedin: boolean;
    github: boolean;
  };
  sections: {
    name: string;
    found: boolean;
  }[];
  checks: {
    name: string;
    passed: boolean;
    detail: string;
  }[];
  score: number;
  wordCount: number;
  scannedLikely: boolean;
}

export interface AnalysisResult {
  overallScore: number;
  breakdown: ScoreBreakdownItem[];
  textSimilarityPct: number;
  matchedSkills: MatchedSkill[];
  missingSkills: string[];
  additionalSkills: string[];
  jdKeywordsFound: string[];
  jdKeywordsMissing: string[];
  education: EducationAnalysis;
  projects: ProjectAnalysis[];
  experience: {
    internships: string[];
    experienceMentions: number;
    relevanceNote: string;
  };
  certifications: string[];
  quality: QualityAnalysis;
  suggestions: string[];
  jobRole: string | null;
  resumeChars: number;
  jdChars: number;
  analyzedAt: string;
}

export interface SessionUser {
  email: string;
  demo: boolean;
}
