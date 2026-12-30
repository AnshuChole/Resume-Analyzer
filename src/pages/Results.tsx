import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  BarChart3,
  CheckCircle2,
  Download,
  FilePlus2,
  GraduationCap,
  KeyRound,
  Lightbulb,
  Plus,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Target,
  XCircle,
  X,
  Briefcase,
  Award,
  FileSearch,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { downloadPdfReport } from '../lib/pdfReport';
import { listAnalyses, type AnalysisRecord } from '../lib/supabase';
import type { AnalysisResult } from '../lib/types';
import { ScorePill } from './Dashboard';

const BREAKDOWN_COLORS = ['#2563EB', '#0EA5E9', '#10B981', '#F59E0B', '#64748B'];

function Section({
  icon: Icon,
  title,
  children,
  action,
}: {
  icon: typeof Target;
  title: string;
  children: React.ReactNode;
  action?: React.ReactNode;
}) {
  return (
    <section className="rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
        <h2 className="flex items-center gap-2 text-base font-semibold text-slate-900">
          <Icon className="h-4.5 w-4.5 text-blue-600" /> {title}
        </h2>
        {action}
      </div>
      <div className="px-6 py-5">{children}</div>
    </section>
  );
}

function SkillChip({ label, tone }: { label: string; tone: 'green' | 'red' | 'blue' }) {
  const tones = {
    green: 'bg-green-50 text-green-700 border-green-200',
    red: 'bg-red-50 text-red-700 border-red-200',
    blue: 'bg-blue-50 text-blue-700 border-blue-200',
  } as const;
  return (
    <span className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-medium ${tones[tone]}`}>
      {label}
    </span>
  );
}

export default function Results() {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();

  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [filename, setFilename] = useState('Pasted Resume');
  const [loading, setLoading] = useState(!location.state);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const state = location.state as { result?: AnalysisResult; filename?: string } | null;
    if (state?.result) {
      setResult(state.result);
      setFilename(state.filename ?? 'Pasted Resume');
      setLoading(false);
      return;
    }
    if (!id || id === 'latest') {
      setLoading(false);
      return;
    }
    let cancelled = false;
    setLoading(true);
    listAnalyses((JSON.parse(localStorage.getItem('resumefit_user') ?? 'null')?.email ?? '') || 'demo@resumefit.app')
      .then((rows: AnalysisRecord[]) => {
        if (cancelled) return;
        const rec = rows.find((r) => r.id === id);
        if (rec) {
          setResult(rec.result as AnalysisResult);
          setFilename(rec.resume_filename);
          setError(null);
        } else {
          setError('Analysis not found. It may have been deleted.');
        }
      })
      .catch((err: Error) => {
        if (!cancelled) setError(err.message);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [id, location.state]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-slate-200 border-t-blue-600" />
      </div>
    );
  }

  if (error || !result) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-10 text-center shadow-sm">
        <XCircle className="mx-auto h-10 w-10 text-red-500" />
        <h1 className="mt-4 text-lg font-semibold text-slate-900">
          {error ?? 'No analysis to display yet.'}
        </h1>
        <p className="mt-2 text-sm text-slate-600">Run a new analysis to see your results here.</p>
        <Link
          to="/new-analysis"
          className="mt-6 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 transition-colors"
        >
          <FilePlus2 className="h-4 w-4" /> New Analysis
        </Link>
      </div>
    );
  }

  const { education, quality } = result;
  const breakdownData = result.breakdown.map((b) => ({
    name: b.label,
    earned: b.earned,
    weight: b.weight,
  }));

  return (
    <div className="space-y-6">
      {/* Header actions */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Analysis Results</h1>
          <p className="mt-1 text-sm text-slate-600">
            {filename} · {new Date(result.analyzedAt).toLocaleString()}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => downloadPdfReport(result, filename)}
            className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 transition-colors shadow-sm"
          >
            <Download className="h-4 w-4" /> Download PDF Report
          </button>
          <Link
            to="/new-analysis"
            className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:border-blue-600 hover:text-blue-600 transition-colors"
          >
            <RotateCcw className="h-4 w-4" /> Analyze Another Resume
          </Link>
          <Link
            to="/dashboard"
            className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:border-blue-600 hover:text-blue-600 transition-colors"
          >
            <ArrowLeft className="h-4 w-4" /> Back to Dashboard
          </Link>
        </div>
      </div>

      {/* Score */}
      <div className="grid gap-6 lg:grid-cols-5">
        <div className="lg:col-span-2 rounded-xl border border-slate-200 bg-white shadow-sm p-8 flex flex-col items-center justify-center text-center">
          <p className="text-sm font-medium uppercase tracking-wide text-slate-500">Overall Match Score</p>
          <div className="relative mt-4">
            <svg className="h-40 w-40 -rotate-90" viewBox="0 0 120 120">
              <circle cx="60" cy="60" r="52" fill="none" stroke="#E2E8F0" strokeWidth="10" />
              <circle
                cx="60" cy="60" r="52" fill="none" stroke="#2563EB" strokeWidth="10"
                strokeLinecap="round"
                strokeDasharray={`${(result.overallScore / 100) * 2 * Math.PI * 52} ${2 * Math.PI * 52}`}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-4xl font-bold text-slate-900">{result.overallScore}%</span>
            </div>
          </div>
          {result.jobRole && (
            <span className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
              <Briefcase className="h-3.5 w-3.5" /> {result.jobRole}
            </span>
          )}
          <p className="mt-4 text-xs leading-relaxed text-slate-500 max-w-60">
            Illustrative score from the weighted model below. This is not an official ATS score and does not guarantee job selection.
          </p>
        </div>

        <div className="lg:col-span-3 rounded-xl border border-slate-200 bg-white shadow-sm p-6">
          <h2 className="flex items-center gap-2 text-base font-semibold text-slate-900">
            <BarChart3 className="h-4.5 w-4.5 text-blue-600" /> How the Score Was Calculated
          </h2>
          <div className="mt-4 h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={breakdownData} layout="vertical" margin={{ left: 10, right: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" horizontal={false} />
                <XAxis type="number" domain={[0, 40]} tick={{ fontSize: 11, fill: '#64748B' }} />
                <YAxis
                  type="category"
                  dataKey="name"
                  width={170}
                  tick={{ fontSize: 11, fill: '#334155' }}
                />
                <Tooltip formatter={(v) => `${String(v)} pts`} />
                <Bar dataKey="earned" radius={[0, 4, 4, 0]} barSize={16}>
                  {breakdownData.map((_, i) => (
                    <Cell key={i} fill={BREAKDOWN_COLORS[i % BREAKDOWN_COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-3 grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs text-slate-600">
            {result.breakdown.map((b, i) => (
              <div key={b.label} className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-sm shrink-0" style={{ backgroundColor: BREAKDOWN_COLORS[i % BREAKDOWN_COLORS.length] }} />
                {b.label}: <strong className="text-slate-900">{b.earned}</strong>/{b.weight} pts
              </div>
            ))}
            <div className="col-span-2 sm:col-span-1 flex items-center gap-2">
              <KeyRound className="h-3.5 w-3.5 text-slate-400" /> Text similarity: <strong className="text-slate-900">{result.textSimilarityPct}%</strong>
            </div>
          </div>
        </div>
      </div>

      {/* Skills */}
      <Section icon={Target} title="Skills Analysis">
        <div className="grid gap-6 md:grid-cols-3">
          <div>
            <h3 className="flex items-center gap-1.5 text-sm font-semibold text-green-700">
              <CheckCircle2 className="h-4 w-4" /> Matched Skills ({result.matchedSkills.length})
            </h3>
            <div className="mt-3 flex flex-wrap gap-2">
              {result.matchedSkills.length ? (
                result.matchedSkills.map((s) => (
                  <SkillChip key={s.skill} tone="green" label={s.exact ? s.skill : `${s.skill} (related)`} />
                ))
              ) : (
                <p className="text-sm text-slate-500">No matched skills detected.</p>
              )}
            </div>
          </div>
          <div>
            <h3 className="flex items-center gap-1.5 text-sm font-semibold text-red-700">
              <XCircle className="h-4 w-4" /> Missing Skills ({result.missingSkills.length})
            </h3>
            <div className="mt-3 flex flex-wrap gap-2">
              {result.missingSkills.length ? (
                result.missingSkills.map((s) => <SkillChip key={s} tone="red" label={s} />)
              ) : (
                <p className="text-sm text-slate-500">None — all JD skills were found in your resume.</p>
              )}
            </div>
          </div>
          <div>
            <h3 className="flex items-center gap-1.5 text-sm font-semibold text-blue-700">
              <Plus className="h-4 w-4" /> Additional Skills ({result.additionalSkills.length})
            </h3>
            <div className="mt-3 flex flex-wrap gap-2">
              {result.additionalSkills.length ? (
                result.additionalSkills.map((s) => <SkillChip key={s} tone="blue" label={s} />)
              ) : (
                <p className="text-sm text-slate-500">No extra skills detected.</p>
              )}
            </div>
          </div>
        </div>
      </Section>

      {/* Education */}
      <Section icon={GraduationCap} title="Education Analysis">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 text-sm">
          <div>
            <p className="text-xs uppercase tracking-wide text-slate-500">Degree</p>
            <p className="mt-1 font-medium text-slate-900">{education.degree ?? 'Not detected'}</p>
          </div>
          <div>
            <p className="text-xs uppercase tracking-wide text-slate-500">Branch</p>
            <p className="mt-1 font-medium text-slate-900">{education.branch ?? 'Not detected'}</p>
          </div>
          <div>
            <p className="text-xs uppercase tracking-wide text-slate-500">College</p>
            <p className="mt-1 font-medium text-slate-900 truncate">{education.college ?? 'Not detected'}</p>
          </div>
          <div>
            <p className="text-xs uppercase tracking-wide text-slate-500">CGPA / Percentage</p>
            <p className="mt-1 font-medium text-slate-900">
              {education.cgpa !== null
                ? `${education.cgpa}${education.cgpaType === 'cgpa' ? ' / 10' : '%'}`
                : 'Not detected'}
            </p>
          </div>
          <div>
            <p className="text-xs uppercase tracking-wide text-slate-500">Required Qualification</p>
            <p className="mt-1 font-medium text-slate-900">{education.requiredQualification ?? 'Not specified in JD'}</p>
          </div>
          <div className="sm:col-span-2 lg:col-span-3">
            <p className="text-xs uppercase tracking-wide text-slate-500">CGPA Requirement Status</p>
            <p
              className={`mt-1 font-medium ${
                education.cgpaStatus === 'met'
                  ? 'text-green-700'
                  : education.cgpaStatus === 'not-met'
                    ? 'text-red-700'
                    : 'text-slate-900'
              }`}
            >
              {education.cgpaMessage}
            </p>
          </div>
        </div>
      </Section>

      {/* Projects */}
      <Section icon={FileSearch} title="Project Relevance">
        {result.projects.length === 0 ? (
          <p className="text-sm text-slate-500">No projects were detected in the resume.</p>
        ) : (
          <div className="space-y-4">
            {result.projects.map((p, i) => (
              <div key={i} className="rounded-lg border border-slate-200 p-4">
                <div className="flex items-center justify-between gap-4">
                  <p className="text-sm font-semibold text-slate-900">{p.title}</p>
                  <ScorePill score={p.relevanceScore} />
                </div>
                <div className="mt-2 h-1.5 w-full rounded-full bg-slate-100">
                  <div
                    className="h-1.5 rounded-full bg-blue-600 transition-all"
                    style={{ width: `${p.relevanceScore}%` }}
                  />
                </div>
                {p.matchedPoints.length > 0 && (
                  <p className="mt-2 text-xs text-slate-500">
                    Matching keywords: {p.matchedPoints.join(', ')}
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
      </Section>

      {/* Experience & certifications */}
      <Section icon={Briefcase} title="Experience & Certifications">
        <p className="text-sm text-slate-600">{result.experience.relevanceNote}</p>
        {result.experience.internships.length > 0 && (
          <div className="mt-4">
            <p className="text-xs uppercase tracking-wide text-slate-500">Detected internships / experience</p>
            <ul className="mt-2 space-y-1">
              {result.experience.internships.map((x, i) => (
                <li key={i} className="text-sm text-slate-700">• {x}</li>
              ))}
            </ul>
          </div>
        )}
        <div className="mt-4">
          <p className="flex items-center gap-1.5 text-xs uppercase tracking-wide text-slate-500">
            <Award className="h-3.5 w-3.5" /> Certifications detected
          </p>
          {result.certifications.length ? (
            <div className="mt-2 flex flex-wrap gap-2">
              {result.certifications.map((c, i) => (
                <SkillChip key={i} tone="blue" label={c.slice(0, 60)} />
              ))}
            </div>
          ) : (
            <p className="mt-2 text-sm text-slate-500">None detected.</p>
          )}
        </div>
      </Section>

      {/* Keywords */}
      <Section icon={KeyRound} title="Keyword Analysis">
        <div className="grid gap-6 md:grid-cols-2">
          <div>
            <h3 className="text-sm font-semibold text-green-700">Found in resume ({result.jdKeywordsFound.length})</h3>
            <div className="mt-3 flex flex-wrap gap-2">
              {result.jdKeywordsFound.length ? (
                result.jdKeywordsFound.map((k) => <SkillChip key={k} tone="green" label={k} />)
              ) : (
                <p className="text-sm text-slate-500">None found.</p>
              )}
            </div>
          </div>
          <div>
            <h3 className="text-sm font-semibold text-red-700">Missing from resume ({result.jdKeywordsMissing.length})</h3>
            <div className="mt-3 flex flex-wrap gap-2">
              {result.jdKeywordsMissing.length ? (
                result.jdKeywordsMissing.map((k) => <SkillChip key={k} tone="red" label={k} />)
              ) : (
                <p className="text-sm text-slate-500">None — great keyword coverage.</p>
              )}
            </div>
          </div>
        </div>
      </Section>

      {/* Quality */}
      <Section icon={ShieldCheck} title="Resume Quality">
        <div className="flex flex-col sm:flex-row sm:items-center gap-6">
          <div className="text-center shrink-0">
            <p className="text-3xl font-bold text-slate-900">{quality.score}%</p>
            <p className="text-xs uppercase tracking-wide text-slate-500">Quality score</p>
          </div>
          <div className="flex-1 space-y-2">
            {quality.checks.map((c, i) => (
              <div key={i} className="flex items-start gap-2 text-sm">
                {c.passed ? (
                  <CheckCircle2 className="h-4 w-4 mt-0.5 text-green-600 shrink-0" />
                ) : (
                  <X className="h-4 w-4 mt-0.5 text-red-500 shrink-0" />
                )}
                <span className="text-slate-700">
                  {c.name} <span className="text-slate-400">— {c.detail}</span>
                </span>
              </div>
            ))}
          </div>
        </div>
      </Section>

      {/* Suggestions */}
      <Section icon={Lightbulb} title="Improvement Suggestions">
        <ol className="space-y-3">
          {result.suggestions.map((s, i) => (
            <li key={i} className="flex items-start gap-3 text-sm text-slate-700">
              <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-blue-50 border border-blue-200 text-[11px] font-bold text-blue-700">
                {i + 1}
              </span>
              {s}
            </li>
          ))}
        </ol>
        <p className="mt-6 flex items-start gap-2 rounded-lg bg-slate-50 border border-slate-200 px-4 py-3 text-xs text-slate-500">
          <Sparkles className="h-4 w-4 shrink-0 text-blue-500" />
          Suggestions are generated from your actual missing skills, keywords and resume content.
          Always add skills only when you genuinely have them.
        </p>
      </Section>
    </div>
  );
}
