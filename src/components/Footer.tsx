import { Link } from 'react-router-dom';
import Logo from './Logo';

const FOOTER_LINKS = [
  { label: 'About', href: '#about' },
  { label: 'Features', href: '#features' },
  { label: 'How It Works', href: '#how-it-works' },
  { label: 'Contact', href: '#contact' },
  { label: 'Privacy Policy', href: '#privacy' },
];

export default function Footer() {
  return (
    <footer className="bg-slate-50 border-t border-slate-200">
      <div id="privacy" className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div className="space-y-2">
            <Logo size="sm" />
            <p className="text-sm text-slate-500 max-w-sm">
              Smart Resume &amp; Job Description Analyzer for students, freshers and job seekers.
            </p>
          </div>
          <nav className="flex flex-wrap gap-x-6 gap-y-2">
            {FOOTER_LINKS.map((l) => (
              <a
                key={l.label}
                href={l.href}
                className="text-sm text-slate-600 hover:text-blue-600 transition-colors"
              >
                {l.label}
              </a>
            ))}
          </nav>
        </div>

        <div id="contact" className="mt-8 pt-6 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <p className="text-xs text-slate-500">
            Contact: <a href="mailto:support@resumefit.app" className="text-blue-600 hover:underline">support@resumefit.app</a>
          </p>
          <p className="text-xs text-slate-400">
            © {new Date().getFullYear()} ResumeFit. Educational project — scores are illustrative, not official ATS results.
          </p>
        </div>
      </div>
    </footer>
  );
}
