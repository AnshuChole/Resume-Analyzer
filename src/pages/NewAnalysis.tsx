import { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  FileText,
  Loader2,
  Lock,
  RefreshCw,
  Trash2,
  Upload,
  Wand2,
} from 'lucide-react';
import { extractFileText } from '../lib/pdfExtract';
import { analyzeResume } from '../lib/analyzer';
import { saveAnalysis } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';
import type { AnalysisResult } from '../lib/types';

interface InputSectionProps {
  title: string;
  subtitle: string;
  file: File | null;
  text: string;
  method: 'pdf' | 'paste';
  onMethodChange: (m: 'pdf' | 'paste') => void;
  onFileSelect: (file: File | null) => void;
  onTextChange: (t: string) => void;
  error?: string | null;
}

function InputSection({
  title,
  subtitle,
  file,
  text,
  method,
  onMethodChange,
  onFileSelect,
  onTextChange,
  error,
}: InputSectionProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [localError, setLocalError] = useState<string | null>(null);

  const handleFile = (f: File | null) => {
    setLocalError(null);
    if (!f) return;
    const name = f.name.toLowerCase();
    if (!name.endsWith('.pdf')) {
      setLocalError('Only PDF files are accepted. Please choose a PDF or paste the text instead.');
      return;
    }
    if (f.size > 10 * 1024 * 1024) {
      setLocalError('File is too large. Please upload a PDF under 10 MB.');
      return;
    }
    onFileSelect(f);
  };

  const shownError = localError ?? error;

  return (
    <section className="rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="px-6 py-4 border-b border-slate-200">
        <h2 className="text-base font-semibold text-slate-900">{title}</h2>
        <p className="mt-0.5 text-sm text-slate-500">{subtitle}</p>
      </div>

      <div className="px-6 py-5 space-y-4">
        <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-1">
          <button
            type="button"
            onClick={() => onMethodChange('pdf')}
            className={`inline-flex items-center gap-1.5 rounded-md px-3.5 py-1.5 text-sm font-medium transition-colors ${
              method === 'pdf' ? 'bg-white text-blue-600 shadow-sm border border-slate-200' : 'text-slate-600'
            }`}
          >
            <Upload className="h-3.5 w-3.5" /> Upload PDF
          </button>
          <button
            type="button"
            onClick={() => onMethodChange('paste')}
            className={`inline-flex items-center gap-1.5 rounded-md px-3.5 py-1.5 text-sm font-medium transition-colors ${
              method === 'paste' ? 'bg-white text-blue-600 shadow-sm border border-slate-200' : 'text-slate-600'
            }`}
          >
            <FileText className="h-3.5 w-3.5" /> Paste Text
          </button>
        </div>

        {method === 'pdf' ? (
          !file ? (
            <div
              onClick={() => inputRef.current?.click()}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                handleFile(e.dataTransfer.files[0] ?? null);
              }}
              className="cursor-pointer rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 hover:border-blue-400 hover:bg-blue-50/50 transition-colors px-6 py-10 text-center"
            >
              <Upload className="mx-auto h-8 w-8 text-slate-400" />
              <p className="mt-3 text-sm font-medium text-slate-700">
                Click to select a PDF or drag it here
              </p>
              <p className="mt-1 text-xs text-slate-500">PDF files only, up to 10 MB</p>
              <input
                ref={inputRef}
                type="file"
                accept="application/pdf,.pdf"
                className="hidden"
                onChange={(e) => handleFile(e.target.files?.[0] ?? null)}
              />
            </div>
          ) : (
            <div className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 bg-slate-50 px-4 py-3">
              <div className="flex items-center gap-3 min-w-0">
                <FileText className="h-5 w-5 text-blue-600 shrink-0" />
                <div className="min-w-0">
                  <p className="text-sm font-medium text-slate-900 truncate">{file.name}</p>
                  <p className="text-xs text-slate-500">{(file.size / 1024).toFixed(0)} KB</p>
                </div>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => inputRef.current?.click()}
                  className="p-2 text-slate-500 hover:text-blue-600 transition-colors"
                  title="Replace file"
                >
                  <RefreshCw className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onFileSelect(null);
                    if (inputRef.current) inputRef.current.value = '';
                  }}
                  className="p-2 text-slate-500 hover:text-red-600 transition-colors"
                  title="Remove file"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
              <input
                ref={inputRef}
                type="file"
                accept="application/pdf,.pdf"
                className="hidden"
                onChange={(e) => handleFile(e.target.files?.[0] ?? null)}
              />
            </div>
          )
        ) : (
          <textarea
            value={text}
            onChange={(e) => onTextChange(e.target.value)}
            rows={9}
            placeholder={`Paste the ${title.toLowerCase()} text here...`}
            className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-100 transition resize-y"
          />
        )}

        {shownError && (
          <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700">
            <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" />
            {shownError}
          </div>
        )}
      </div>
    </section>
  );
}

export default function NewAnalysis() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [resumeMethod, setResumeMethod] = useState<'pdf' | 'paste'>('pdf');
  const [jdMethod, setJdMethod] = useState<'pdf' | 'paste'>('pdf');
  const [resumeFile, setResumeFile] = useState<File | null>(null);
  const [jdFile, setJdFile] = useState<File | null>(null);
  const [resumeText, setResumeText] = useState('');
  const [jdText, setJdText] = useState('');

  const [analyzing, setAnalyzing] = useState(false);
  const [statusStep, setStatusStep] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleAnalyze = async () => {
    setError(null);

    if (resumeMethod === 'pdf' && !resumeFile) {
      setError('Please upload your resume PDF or switch to "Paste Text" and paste your resume.');
      return;
    }
    if (resumeMethod === 'paste' && resumeText.trim().length < 50) {
      setError('Please paste your resume text (at least 50 characters) or upload a PDF.');
      return;
    }
    if (jdMethod === 'pdf' && !jdFile) {
      setError('Please upload the job description PDF or switch to "Paste Text" and paste it.');
      return;
    }
    if (jdMethod === 'paste' && jdText.trim().length < 50) {
      setError('Please paste the job description text (at least 50 characters) or upload a PDF.');
      return;
    }

    setAnalyzing(true);
    try {
      let finalResume = resumeText;
      let finalJd = jdText;

      if (resumeMethod === 'pdf' && resumeFile) {
        setStatusStep('Extracting text from your resume PDF...');
        finalResume = await extractFileText(resumeFile);
        if (finalResume.trim().length < 50) {
          throw new Error(
            'Very little text could be read from the resume PDF. It may be a scanned document — OCR is not supported, so please paste the text instead.'
          );
        }
      }
      if (jdMethod === 'pdf' && jdFile) {
        setStatusStep('Extracting text from the job description PDF...');
        finalJd = await extractFileText(jdFile);
        if (finalJd.trim().length < 50) {
          throw new Error(
            'Very little text could be read from the job description PDF. It may be a scanned document — OCR is not supported, so please paste the text instead.'
          );
        }
      }

      setStatusStep('Comparing skills, education, projects and keywords...');
      await new Promise((r) => setTimeout(r, 400));
      const result: AnalysisResult = analyzeResume(finalResume, finalJd);

      setStatusStep('Saving to your history...');
      const filename = resumeMethod === 'pdf' && resumeFile ? resumeFile.name : 'Pasted Resume';
      if (user) {
        await saveAnalysis(user.email, filename, result.jobRole, result.overallScore, result);
      }

      navigate('/results/latest', { state: { result, filename } });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong during analysis. Please try again.');
    } finally {
      setAnalyzing(false);
      setStatusStep('');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">New Resume Analysis</h1>
        <p className="mt-1 text-sm text-slate-600">
          Add your resume and the job description you are targeting, then run the analysis.
        </p>
      </div>

      <InputSection
        title="A. Resume Input"
        subtitle="Upload your resume as a PDF, or paste the resume text."
        file={resumeFile}
        text={resumeText}
        method={resumeMethod}
        onMethodChange={setResumeMethod}
        onFileSelect={setResumeFile}
        onTextChange={setResumeText}
      />

      <InputSection
        title="B. Job Description Input"
        subtitle="Upload the job description as a PDF, or paste the job description text."
        file={jdFile}
        text={jdText}
        method={jdMethod}
        onMethodChange={setJdMethod}
        onFileSelect={setJdFile}
        onTextChange={setJdText}
      />

      {error && (
        <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" />
          {error}
        </div>
      )}

      <div className="flex flex-col sm:flex-row items-center gap-4">
        <button
          onClick={handleAnalyze}
          disabled={analyzing}
          className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-lg bg-blue-600 px-8 py-3 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60 disabled:cursor-not-allowed transition-colors shadow-sm"
        >
          {analyzing ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" /> Analyzing...
            </>
          ) : (
            <>
              <Wand2 className="h-4 w-4" /> Analyze Resume
            </>
          )}
        </button>
        {analyzing && statusStep && (
          <p className="flex items-center gap-2 text-sm text-slate-600">
            <Lock className="h-3.5 w-3.5 text-slate-400" />
            {statusStep}
          </p>
        )}
      </div>
    </div>
  );
}
