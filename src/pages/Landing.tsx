import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BarChart3,
  BookOpenCheck,
  Braces,
  Download,
  FileCheck2,
  GraduationCap,
  KeyRound,
  Lightbulb,
  ListChecks,
  Target,
  Upload,
  Wand2,
  XCircle,
} from 'lucide-react';
import LandingNavbar from '../components/LandingNavbar';
import Footer from '../components/Footer';
import { useAuth } from '../context/AuthContext';

const FEATURES = [
  {
    icon: Target,
    title: 'Resume vs JD Matching',
    desc: 'Get an overall match score that shows how well your resume aligns with a specific job description, with a transparent breakdown of how it was calculated.',
  },
  {
    icon: ListChecks,
    title: 'Required Skills Detection',
    desc: 'Automatically detects the technical skills a job description requires using a curated skill dictionary with synonym support.',
  },
  {
    icon: XCircle,
    title: 'Missing Skills Identification',
    desc: 'See exactly which required skills are missing from your resume so you know what to learn or highlight next.',
  },
  {
    icon: GraduationCap,
    title: 'CGPA & Education Analysis',
    desc: 'Extracts your degree, branch, college, CGPA or percentage and compares it against the eligibility criteria stated in the JD.',
  },
  {
    icon: BookOpenCheck,
    title: 'Project Relevance Analysis',
    desc: 'Evaluates how relevant each of your listed projects is to the job description and shows the overlapping keywords.',
  },
  {
    icon: FileCheck2,
    title: 'Resume Quality Checker',
    desc: 'Checks contact details, section coverage, resume length and basic formatting so your resume looks professional.',
  },
  {
    icon: Braces,
    title: 'Keyword Analysis',
    desc: 'Finds the important keywords the job description emphasizes and shows which ones appear in your resume and which are missing.',
  },
  {
    icon: Lightbulb,
    title: 'Improvement Suggestions',
    desc: 'Generates actionable, personalised suggestions based on your actual missing skills, keywords and resume content.',
  },
  {
    icon: Download,
    title: 'Downloadable PDF Report',
    desc: 'Download a complete branded PDF report with your score, skills, education analysis and suggestions to share or track progress.',
  },
];

const STEPS = [
  {
    icon: Upload,
    title: 'Upload or paste your resume',
    desc: 'Upload your resume as a PDF, or simply paste the resume text directly into the editor.',
  },
  {
    icon: FileCheck2,
    title: 'Upload or paste a job description',
    desc: 'Add the job description you are targeting — either as a PDF upload or pasted text.',
  },
  {
    icon: Wand2,
    title: 'Analyze skills, education, CGPA and keywords',
    desc: 'The analyzer matches skills, compares your academics with the requirements and measures text similarity.',
  },
  {
    icon: BarChart3,
    title: 'Get your match score and suggestions',
    desc: 'View your score with a full breakdown, matched and missing skills, and clear improvement suggestions.',
  },
];

export default function Landing() {
  const { user } = useAuth();
  const primaryHref = user ? '/new-analysis' : '/login';

  return (
    <div id="home" className="min-h-screen bg-white text-slate-900">
      <LandingNavbar />

      {/* Hero */}
      <section className="bg-slate-50 border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-16 lg:py-24 grid lg:grid-cols-2 gap-12 items-center">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full bg-blue-50 border border-blue-100 px-3 py-1 text-xs font-medium text-blue-700">
              <Target className="h-3.5 w-3.5" /> Built for students &amp; freshers
            </span>
            <h1 className="mt-5 text-4xl sm:text-5xl font-bold tracking-tight leading-[1.15] text-slate-900">
              Build a Stronger Resume.{' '}
              <span className="text-blue-600">Get Job Ready.</span>
            </h1>
            <p className="mt-5 text-lg leading-relaxed text-slate-600 max-w-xl">
              Compare your resume with any job description, identify missing skills, evaluate your
              qualifications and discover ways to improve your chances of getting shortlisted.
            </p>
            <div className="mt-8 flex flex-col sm:flex-row gap-3">
              <Link
                to={primaryHref}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-6 py-3 text-sm font-semibold text-white hover:bg-blue-700 transition-colors shadow-sm"
              >
                Analyze Your Resume <ArrowRight className="h-4 w-4" />
              </Link>
              <a
                href="#features"
                className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-6 py-3 text-sm font-semibold text-slate-700 hover:border-blue-600 hover:text-blue-600 transition-colors"
              >
                Explore Features
              </a>
            </div>
          </div>

          {/* Illustration: resume vs JD comparison */}
          <div className="relative hidden lg:block" aria-hidden="true">
            <div className="relative mx-auto w-full max-w-md">
              <div className="absolute -top-6 -left-6 w-full h-full rounded-2xl bg-blue-100" aria-hidden="true" />
              <div className="relative grid grid-cols-2 gap-4">
                <div className="rounded-xl border border-slate-200 bg-white shadow-sm p-4">
                  <div className="flex items-center gap-2 border-b border-slate-100 pb-2">
                    <FileCheck2 className="h-4 w-4 text-blue-600" />
                    <span className="text-xs font-semibold text-slate-700">Resume.pdf</span>
                  </div>
                  <div className="mt-3 space-y-2">
                    {[80, 95, 65, 85, 70, 90, 55].map((w, i) => (
                      <div key={i} className="h-2 rounded bg-slate-100" style={{ width: `${w}%` }} />
                    ))}
                  </div>
                  <div className="mt-4 rounded-lg bg-blue-50 px-3 py-2 text-center">
                    <span className="text-[11px] font-semibold text-blue-700">Skills · Projects · CGPA</span>
                  </div>
                </div>
                <div className="rounded-xl border border-slate-200 bg-white shadow-sm p-4 mt-6">
                  <div className="flex items-center gap-2 border-b border-slate-100 pb-2">
                    <KeyRound className="h-4 w-4 text-blue-600" />
                    <span className="text-xs font-semibold text-slate-700">Job Description</span>
                  </div>
                  <div className="mt-3 space-y-2">
                    {[70, 90, 60, 85, 75, 65].map((w, i) => (
                      <div key={i} className="h-2 rounded bg-slate-100" style={{ width: `${w}%` }} />
                    ))}
                  </div>
                  <div className="mt-4 rounded-lg bg-blue-600 px-3 py-2 text-center">
                    <span className="text-sm font-bold text-white">82% Match</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-16 lg:py-24">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="text-center max-w-2xl mx-auto">
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900">
              Everything you need to tailor your resume
            </h2>
            <p className="mt-4 text-slate-600 leading-relaxed">
              ResumeFit breaks down exactly how your resume measures up against one specific job
              description — no guessing, no vague advice.
            </p>
          </div>

          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((f) => (
              <div
                key={f.title}
                className="group rounded-xl border border-slate-200 bg-white p-6 shadow-sm hover:shadow-md hover:border-blue-200 transition-all"
              >
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-lg bg-blue-50 border border-blue-100 text-blue-600 group-hover:bg-blue-600 group-hover:text-white transition-colors">
                  <f.icon className="h-5 w-5" />
                </span>
                <h3 className="mt-4 text-base font-semibold text-slate-900">{f.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="py-16 lg:py-24 bg-slate-50 border-y border-slate-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="text-center max-w-2xl mx-auto">
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900">How It Works</h2>
            <p className="mt-4 text-slate-600 leading-relaxed">
              Four simple steps from your current resume to a targeted, job-ready application.
            </p>
          </div>

          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((s, i) => (
              <div key={s.title} className="relative rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
                <span className="absolute -top-3 left-6 rounded-full bg-blue-600 px-2.5 py-0.5 text-xs font-bold text-white">
                  Step {i + 1}
                </span>
                <span className="mt-2 inline-flex h-11 w-11 items-center justify-center rounded-lg bg-blue-50 border border-blue-100 text-blue-600">
                  <s.icon className="h-5 w-5" />
                </span>
                <h3 className="mt-4 text-sm font-semibold text-slate-900">{s.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{s.desc}</p>
              </div>
            ))}
          </div>

          <div className="mt-12 text-center">
            <Link
              to={primaryHref}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-8 py-3 text-sm font-semibold text-white hover:bg-blue-700 transition-colors shadow-sm"
            >
              Start Your First Analysis <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* About */}
      <section id="about" className="py-16 lg:py-24">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 text-center">
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900">About ResumeFit</h2>
          <p className="mt-6 text-lg leading-relaxed text-slate-600">
            ResumeFit is designed for college students, freshers and job seekers who want to
            evaluate their resumes against real job descriptions before they apply. Instead of
            sending the same resume everywhere, you can see exactly which required skills are
            missing, whether your academics meet the stated criteria, how relevant your projects
            are, and what to improve — all compared against one specific job posting at a time.
          </p>
          <p className="mt-4 text-sm leading-relaxed text-slate-500">
            Match scores are illustrative and calculated from a transparent weighted model. ResumeFit
            is an educational tool and is not affiliated with any employer or ATS provider.
          </p>
        </div>
      </section>

      <Footer />
    </div>
  );
}
