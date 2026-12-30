import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import Logo from './Logo';
import { useAuth } from '../context/AuthContext';

const NAV_LINKS = [
  { label: 'Home', href: '#home' },
  { label: 'Features', href: '#features' },
  { label: 'How It Works', href: '#how-it-works' },
  { label: 'About', href: '#about' },
];

export default function LandingNavbar() {
  const [open, setOpen] = useState(false);
  const { user } = useAuth();
  const navigate = useNavigate();

  const go = (href: string) => {
    setOpen(false);
    if (user) {
      navigate('/dashboard');
      return;
    }
    const el = document.querySelector(href);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
    else navigate('/');
  };

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-slate-200">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
        <a href="#home" onClick={(e) => { e.preventDefault(); go('#home'); }}>
          <Logo />
        </a>

        <nav className="hidden md:flex items-center gap-8">
          {NAV_LINKS.map((l) => (
            <a
              key={l.href}
              href={l.href}
              onClick={(e) => { e.preventDefault(); go(l.href); }}
              className="text-sm font-medium text-slate-600 hover:text-blue-600 transition-colors"
            >
              {l.label}
            </a>
          ))}
        </nav>

        <div className="hidden md:flex items-center gap-3">
          <Link
            to={user ? '/dashboard' : '/login'}
            className="px-4 py-2 text-sm font-medium text-slate-700 hover:text-blue-600 transition-colors"
          >
            Login
          </Link>
          <Link
            to={user ? '/new-analysis' : '/login'}
            className="px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 transition-colors shadow-sm"
          >
            Get Started
          </Link>
        </div>

        <button
          className="md:hidden p-2 text-slate-600"
          onClick={() => setOpen((o) => !o)}
          aria-label="Toggle menu"
        >
          {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {open && (
        <div className="md:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-2">
          {NAV_LINKS.map((l) => (
            <a
              key={l.href}
              href={l.href}
              onClick={(e) => { e.preventDefault(); go(l.href); }}
              className="block px-2 py-2 text-sm font-medium text-slate-700 hover:text-blue-600"
            >
              {l.label}
            </a>
          ))}
          <Link
            to={user ? '/dashboard' : '/login'}
            className="block px-2 py-2 text-sm font-medium text-slate-700 hover:text-blue-600"
          >
            Login
          </Link>
          <Link
            to={user ? '/new-analysis' : '/login'}
            className="block px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-semibold text-center"
          >
            Get Started
          </Link>
        </div>
      )}
    </header>
  );
}
