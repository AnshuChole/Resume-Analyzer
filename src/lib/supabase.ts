import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export interface AnalysisRecord {
  id: string;
  user_email: string;
  resume_filename: string;
  job_role: string | null;
  match_score: number;
  result: unknown;
  created_at: string;
}

export async function saveAnalysis(
  userEmail: string,
  resumeFilename: string,
  jobRole: string | null,
  matchScore: number,
  result: unknown
): Promise<void> {
  const { error } = await supabase.from('analyses').insert({
    user_email: userEmail,
    resume_filename: resumeFilename,
    job_role: jobRole,
    match_score: matchScore,
    result,
  });
  if (error) throw new Error(`Could not save this analysis to history: ${error.message}`);
}

export async function listAnalyses(userEmail: string): Promise<AnalysisRecord[]> {
  const { data, error } = await supabase
    .from('analyses')
    .select('id, user_email, resume_filename, job_role, match_score, created_at, result')
    .eq('user_email', userEmail)
    .order('created_at', { ascending: false })
    .range(0, 199);
  if (error) throw new Error(`Could not load analysis history: ${error.message}`);
  return (data ?? []) as AnalysisRecord[];
}

export async function deleteAnalysis(id: string): Promise<void> {
  const { error } = await supabase.from('analyses').delete().eq('id', id);
  if (error) throw new Error(`Could not delete this analysis: ${error.message}`);
}
