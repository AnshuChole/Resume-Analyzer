import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, History as HistoryIcon, Trash2, FilePlus2 } from 'lucide-react';
import { deleteAnalysis, listAnalyses, type AnalysisRecord } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';
import { ScorePill } from './Dashboard';

export default function History() {
  const { user } = useAuth();
  const [records, setRecords] = useState<AnalysisRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;
    let cancelled = false;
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

  const handleDelete = async (id: string) => {
    setDeletingId(id);
    try {
      await deleteAnalysis(id);
      setRecords((rs) => rs.filter((r) => r.id !== id));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not delete this analysis.');
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">Analysis History</h1>
        <p className="mt-1 text-sm text-slate-600">
          All analyses are saved for your account. Open a report to view full results.
        </p>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>
      )}

      {loading ? (
        <div className="space-y-3">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-16 rounded-xl border border-slate-200 bg-white shadow-sm animate-pulse" />
          ))}
        </div>
      ) : records.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-12 text-center shadow-sm">
          <HistoryIcon className="mx-auto h-10 w-10 text-slate-300" />
          <p className="mt-4 text-sm text-slate-600">No analyses recorded yet.</p>
          <Link
            to="/new-analysis"
            className="mt-5 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 transition-colors"
          >
            <FilePlus2 className="h-4 w-4" /> Start a New Analysis
          </Link>
        </div>
      ) : (
        <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs uppercase tracking-wide text-slate-500 border-b border-slate-200 bg-slate-50">
                  <th className="px-6 py-3 font-medium">Date</th>
                  <th className="px-6 py-3 font-medium">Resume File</th>
                  <th className="px-6 py-3 font-medium">Job Role</th>
                  <th className="px-6 py-3 font-medium">Match Score</th>
                  <th className="px-6 py-3 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {records.map((r) => (
                  <tr key={r.id} className="border-b border-slate-100 last:border-0 hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-3.5 text-slate-600 whitespace-nowrap">
                      {new Date(r.created_at).toLocaleString([], {
                        year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit',
                      })}
                    </td>
                    <td className="px-6 py-3.5 font-medium text-slate-900 max-w-48 truncate">{r.resume_filename}</td>
                    <td className="px-6 py-3.5 text-slate-600">{r.job_role ?? '—'}</td>
                    <td className="px-6 py-3.5">
                      <ScorePill score={r.match_score} />
                    </td>
                    <td className="px-6 py-3.5 text-right whitespace-nowrap">
                      <Link
                        to={`/results/${r.id}`}
                        className="inline-flex items-center gap-1 text-sm font-medium text-blue-600 hover:underline"
                      >
                        View Report <ChevronRight className="h-4 w-4" />
                      </Link>
                      <button
                        onClick={() => handleDelete(r.id)}
                        disabled={deletingId === r.id}
                        className="ml-4 inline-flex p-1.5 text-slate-400 hover:text-red-600 disabled:opacity-50 transition-colors"
                        title="Delete record"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
