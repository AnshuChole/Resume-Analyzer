import { Link } from 'react-router-dom';
import { AtSign, Info, ShieldCheck, UserRound } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Profile() {
  const { user } = useAuth();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">My Profile</h1>
        <p className="mt-1 text-sm text-slate-600">Your ResumeFit account details.</p>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white shadow-sm p-6">
        <div className="flex items-center gap-4">
          <span className="h-14 w-14 rounded-full bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-600">
            <UserRound className="h-7 w-7" />
          </span>
          <div>
            <p className="text-lg font-semibold text-slate-900">
              {user?.demo ? 'Demo User' : user?.email?.split('@')[0]}
            </p>
            <p className="flex items-center gap-1.5 text-sm text-slate-600">
              <AtSign className="h-3.5 w-3.5" /> {user?.email}
            </p>
          </div>
        </div>

        {user?.demo && (
          <div className="mt-5 flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
            <Info className="h-4 w-4 mt-0.5 shrink-0" />
            You are using the demo mode. Any email and password combination works in this college
            project demo — no real authentication is performed.
          </div>
        )}

        <div className="mt-6 grid gap-4 sm:grid-cols-2 text-sm">
          <div className="rounded-lg border border-slate-200 bg-slate-50 px-4 py-3">
            <p className="text-xs uppercase tracking-wide text-slate-500">Plan</p>
            <p className="mt-1 font-medium text-slate-900">Free (College Demo)</p>
          </div>
          <div className="rounded-lg border border-slate-200 bg-slate-50 px-4 py-3">
            <p className="text-xs uppercase tracking-wide text-slate-500">Analyses stored</p>
            <p className="mt-1 font-medium text-slate-900">Unlimited during the demo</p>
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white shadow-sm p-6">
        <h2 className="flex items-center gap-2 text-base font-semibold text-slate-900">
          <ShieldCheck className="h-4.5 w-4.5 text-blue-600" /> Privacy
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-slate-600">
          Your resume and job description text are processed only to produce your analysis. Only the
          analysis results (score, detected role and report data) are stored in your history — full
          documents are never uploaded to storage. You can delete any analysis from the Analysis
          History page at any time.
        </p>
        <Link to="/history" className="mt-4 inline-flex text-sm font-medium text-blue-600 hover:underline">
          Manage my analysis history
        </Link>
      </div>
    </div>
  );
}
