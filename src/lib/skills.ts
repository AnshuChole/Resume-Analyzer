// Technical skill dictionary with synonyms for matching resume text against JD text.
// Each entry: canonical skill name -> list of lowercase phrases/synonyms that indicate it.

export interface SkillEntry {
  name: string;
  synonyms: string[];
  category: 'language' | 'framework' | 'database' | 'tool' | 'analytics' | 'ml' | 'web' | 'cloud' | 'soft';
}

export const SKILL_DICTIONARY: SkillEntry[] = [
  // Languages
  { name: 'Python', synonyms: ['python', 'python3'], category: 'language' },
  { name: 'Java', synonyms: ['java', 'core java', 'java se'], category: 'language' },
  { name: 'C++', synonyms: ['c++', 'cpp'], category: 'language' },
  { name: 'C', synonyms: ['c language', 'c programming'], category: 'language' },
  { name: 'C#', synonyms: ['c#', 'csharp', '.net c#'], category: 'language' },
  { name: 'JavaScript', synonyms: ['javascript', 'js', 'es6', 'ecmascript'], category: 'language' },
  { name: 'TypeScript', synonyms: ['typescript', 'ts'], category: 'language' },
  { name: 'SQL', synonyms: ['sql', 'structured query language'], category: 'language' },
  { name: 'R', synonyms: ['r programming', 'r language'], category: 'language' },
  { name: 'PHP', synonyms: ['php'], category: 'language' },
  { name: 'Go', synonyms: ['golang', 'go language'], category: 'language' },
  { name: 'Kotlin', synonyms: ['kotlin'], category: 'language' },
  { name: 'Swift', synonyms: ['swift'], category: 'language' },
  { name: 'MATLAB', synonyms: ['matlab'], category: 'language' },
  { name: 'Bash', synonyms: ['bash', 'shell scripting', 'shell script'], category: 'language' },

  // Web
  { name: 'HTML', synonyms: ['html', 'html5'], category: 'web' },
  { name: 'CSS', synonyms: ['css', 'css3'], category: 'web' },
  { name: 'React', synonyms: ['react', 'react.js', 'reactjs'], category: 'web' },
  { name: 'Angular', synonyms: ['angular', 'angularjs'], category: 'web' },
  { name: 'Vue', synonyms: ['vue', 'vue.js', 'vuejs'], category: 'web' },
  { name: 'Node.js', synonyms: ['node.js', 'nodejs', 'node js'], category: 'web' },
  { name: 'Next.js', synonyms: ['next.js', 'nextjs', 'next js'], category: 'web' },
  { name: 'Express', synonyms: ['express', 'express.js', 'expressjs'], category: 'web' },
  { name: 'Tailwind CSS', synonyms: ['tailwind', 'tailwindcss'], category: 'web' },
  { name: 'Bootstrap', synonyms: ['bootstrap'], category: 'web' },
  { name: 'Django', synonyms: ['django'], category: 'web' },
  { name: 'Flask', synonyms: ['flask'], category: 'web' },
  { name: 'FastAPI', synonyms: ['fastapi', 'fast api'], category: 'web' },
  { name: 'REST API', synonyms: ['rest api', 'restful', 'restful services', 'restful api', 'rest api development', 'rest apis', 'api development'], category: 'web' },
  { name: 'GraphQL', synonyms: ['graphql'], category: 'web' },

  // Databases
  { name: 'MySQL', synonyms: ['mysql'], category: 'database' },
  { name: 'PostgreSQL', synonyms: ['postgresql', 'postgres'], category: 'database' },
  { name: 'MongoDB', synonyms: ['mongodb', 'mongo'], category: 'database' },
  { name: 'SQLite', synonyms: ['sqlite'], category: 'database' },
  { name: 'Redis', synonyms: ['redis'], category: 'database' },
  { name: 'Oracle DB', synonyms: ['oracle', 'oracle db', 'oracle database'], category: 'database' },

  // Tools
  { name: 'Git', synonyms: ['git', 'github', 'gitlab', 'version control'], category: 'tool' },
  { name: 'Docker', synonyms: ['docker', 'containerization', 'containers'], category: 'tool' },
  { name: 'Kubernetes', synonyms: ['kubernetes', 'k8s'], category: 'tool' },
  { name: 'Linux', synonyms: ['linux', 'ubuntu'], category: 'tool' },
  { name: 'Jupyter', synonyms: ['jupyter', 'jupyter notebook'], category: 'tool' },
  { name: 'VS Code', synonyms: ['vs code', 'vscode', 'visual studio code'], category: 'tool' },
  { name: 'Postman', synonyms: ['postman', 'api testing'], category: 'tool' },
  { name: 'Jira', synonyms: ['jira'], category: 'tool' },
  { name: 'Figma', synonyms: ['figma'], category: 'tool' },
  { name: 'CI/CD', synonyms: ['ci/cd', 'cicd', 'continuous integration', 'continuous delivery', 'jenkins', 'github actions'], category: 'tool' },

  // Analytics
  { name: 'Excel', synonyms: ['excel', 'microsoft excel', 'ms excel', 'spreadsheets'], category: 'analytics' },
  { name: 'Power BI', synonyms: ['power bi', 'powerbi'], category: 'analytics' },
  { name: 'Tableau', synonyms: ['tableau'], category: 'analytics' },
  { name: 'Pandas', synonyms: ['pandas'], category: 'analytics' },
  { name: 'NumPy', synonyms: ['numpy'], category: 'analytics' },
  { name: 'Data Analysis', synonyms: ['data analysis', 'data analytics', 'data visualization', 'data cleaning'], category: 'analytics' },
  { name: 'Matplotlib', synonyms: ['matplotlib', 'seaborn'], category: 'analytics' },
  { name: 'Statistics', synonyms: ['statistics', 'statistical analysis', 'probability'], category: 'analytics' },

  // ML
  { name: 'Machine Learning', synonyms: ['machine learning', 'ml', 'scikit-learn', 'sklearn'], category: 'ml' },
  { name: 'Deep Learning', synonyms: ['deep learning', 'neural networks', 'tensorflow', 'pytorch', 'keras'], category: 'ml' },
  { name: 'NLP', synonyms: ['nlp', 'natural language processing'], category: 'ml' },
  { name: 'Computer Vision', synonyms: ['computer vision', 'opencv', 'image processing'], category: 'ml' },
  { name: 'AI', synonyms: ['artificial intelligence', ' ai ', 'genai', 'generative ai', 'llm'], category: 'ml' },

  // Cloud
  { name: 'AWS', synonyms: ['aws', 'amazon web services'], category: 'cloud' },
  { name: 'Azure', synonyms: ['azure', 'microsoft azure'], category: 'cloud' },
  { name: 'GCP', synonyms: ['gcp', 'google cloud'], category: 'cloud' },

  // Soft skills
  { name: 'Communication', synonyms: ['communication', 'communication skills'], category: 'soft' },
  { name: 'Teamwork', synonyms: ['teamwork', 'team collaboration', 'collaborative'], category: 'soft' },
  { name: 'Problem Solving', synonyms: ['problem solving', 'problem-solving', 'analytical thinking'], category: 'soft' },
  { name: 'Leadership', synonyms: ['leadership', 'led a team', 'team lead'], category: 'soft' },
  { name: 'Time Management', synonyms: ['time management'], category: 'soft' },
];

export interface ExtractedSkills {
  found: Set<string>;
  matchedEntries: { entry: SkillEntry; exact: boolean }[];
}

function hasWordBoundary(text: string, phrase: string): boolean {
  const escaped = phrase.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const pattern = new RegExp(`(^|[^a-z0-9+#.])${escaped}($|[^a-z0-9+#]|\\b)`, 'i');
  return pattern.test(text);
}

export function extractSkills(text: string): ExtractedSkills {
  const lower = ` ${text.toLowerCase().replace(/[\n\r]+/g, ' ')} `;
  const found = new Set<string>();
  const matchedEntries: { entry: SkillEntry; exact: boolean }[] = [];

  for (const entry of SKILL_DICTIONARY) {
    const main = entry.synonyms[0];
    let hit = false;
    let exact = false;

    if (hasWordBoundary(lower, main)) {
      hit = true;
      exact = true;
    } else {
      for (const syn of entry.synonyms.slice(1)) {
        if (hasWordBoundary(lower, syn)) {
          hit = true;
          break;
        }
      }
    }

    if (hit) {
      found.add(entry.name);
      matchedEntries.push({ entry, exact });
    }
  }

  return { found, matchedEntries };
}
