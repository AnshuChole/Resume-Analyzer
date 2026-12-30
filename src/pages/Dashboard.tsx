import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FilePlus2, FileText, Gauge, ChevronRight, History as HistoryIcon, Briefcase } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { listAnalyses, type AnalysisRecord } from '../lib/supabase';

export default function Dashboard() {
  const { user } = useAuth();
  const [records, setRecords] = useState<AnalysisRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    setLoading(true);
    listAnalyses(user.email)
      .then((rows) => {
        if (!cancelled) {
          setRecords(rows);
          setError(null);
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
  }, [user]);

  const total = records.length;
  const avgScore = total ? Math.round(records.reduce((s, r) => s + r.match_score, 0) / total) : null;
  const last = records[0];

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Welcome back{user?.demo ? ', Demo User' : ''}!
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Here is an overview of your resume analyses.
          </p>
        </div>
        <Link
          to="/new-analysis"
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 transition-colors shadow-sm"
        >
          <FilePlus2 className="h-4 w-4" /> New Resume Analysis
        </Link>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {loading ? (
        <div className="grid gap-5 sm:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-28 rounded-xl border border-slate-200 bg-white shadow-sm animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-3">
          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center gap-3">
              <span className="h-10 w-10 rounded-lg bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-600">
                <FileText className="h-5 w-5" />
              </span>
              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-slate-500">Total Analyses</p>
                <p className="text-2xl font-bold text-slate-900">{total}</p>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center gap-3">
              <span className="h-10 w-10 rounded-lg bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-600">
                <Briefcase className="h-5 w-5" />
              </span>
              <div className="min-w-0">
                <p className="text-xs font-medium uppercase tracking-wide text-slate-500">Last Analysis</p>
                <p className="text-sm font-semibold text-slate-900 truncate">
                  {last ? last.job_role ?? last.resume_filename : 'No analyses yet'}
                </p>
                {last && (
                  <p className="text-xs text-slate-500">
                    {new Date(last.created_at).toLocaleDateString()} · {last.match_score}% match
                  </p>
                )}
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center gap-3">
              <span className="h-10 w-10 rounded-lg bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-600">
                <Gauge className="h-5 w-5" />
              </span>
              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-slate-500">Average Match Score</p>
                <p className="text-2xl font-bold text-slate-900">{avgScore !== null ? `${avgScore}%` : '—'}</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Recent history */}
      <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
          <h2 className="flex items-center gap-2 text-base font-semibold text-slate-900">
            <HistoryIcon className="h-4.5 w-4.5 text-blue-600" /> Recent Analysis History
          </h2>
          <Link to="/history" className="text-sm font-medium text-blue-600 hover:underline">
            View all
          </Link>
        </div>

        {!loading && records.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <p className="text-sm text-slate-600">No analyses yet.</p>
            <Link
              to="/new-analysis"
              className="mt-4 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 transition-colors"
            >
              <FilePlus2 className="h-4 w-4" /> Analyze your first resume
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs uppercase tracking-wide text-slate-500 border-b border-slate-200">
                  <th className="px-6 py-3 font-medium">Date</th>
                  <th className="px-6 py-3 font-medium">Resume</th>
                  <th className="px-6 py-3 font-medium">Job Role</th>
                  <th className="px-6 py-3 font-medium">Match Score</th>
                  <th className="px-6 py-3 font-medium text-right">Report</th>
                </tr>
              </thead>
              <tbody>
                {records.slice(0, 5).map((r) => (
                  <tr key={r.id} className="border-b border-slate-100 last:border-0 hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-3.5 text-slate-600 whitespace-nowrap">
                      {new Date(r.created_at).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-3.5 text-slate-900 font-medium max-w-48 truncate">{r.resume_filename}</td>
                    <td className="px-6 py-3.5 text-slate-600">{r.job_role ?? '—'}</td>
                    <td className="px-6 py-3.5">
                      <ScorePill score={r.match_score} />
                    </td>
                    <td className="px-6 py-3.5 text-right">
                      <Link
                        to={`/results/${r.id}`}
                        className="inline-flex items-center gap-1 text-sm font-medium text-blue-600 hover:underline"
                      >
                        View Report <ChevronRight className="h-4 w-4" />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export function ScorePill({ score }: { score: number }) {
  const tone =
    score >= 70
      ? 'bg-green-50 text-green-700 border-green-200'
      : score >= 40
        ? 'bg-amber-50 text-amber-700 border-amber-200'
        : 'bg-red-50 text-red-700 border-red-200';
  return (
    <span className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-semibold ${tone}`}>
      {score}%
    </span>
  );
}
