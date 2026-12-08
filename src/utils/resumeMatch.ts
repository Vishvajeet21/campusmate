import type { ResumeMatchResult } from '../types'

export const MAX_RESUME_MATCH_CHARS = 10_000

interface SkillEntry {
  canonical: string
  patterns: string[]
}

const BUILTIN_SKILLS: readonly SkillEntry[] = [
  // Tech skills
  { canonical: 'TypeScript', patterns: ['typescript', 'ts'] },
  { canonical: 'JavaScript', patterns: ['javascript', 'js'] },
  { canonical: 'React', patterns: ['react', 'reactjs', 'react.js'] },
  { canonical: 'Next.js', patterns: ['next.js', 'nextjs'] },
  { canonical: 'Node.js', patterns: ['node.js', 'nodejs'] },
  { canonical: 'Express', patterns: ['express', 'express.js', 'expressjs'] },
  { canonical: 'HTML', patterns: ['html', 'html5'] },
  { canonical: 'CSS', patterns: ['css', 'css3'] },
  { canonical: 'Tailwind CSS', patterns: ['tailwind', 'tailwindcss', 'tailwind css'] },
  { canonical: 'Python', patterns: ['python'] },
  { canonical: 'Java', patterns: ['java'] },
  { canonical: 'C++', patterns: ['c++'] },
  { canonical: 'C#', patterns: ['c#'] },
  { canonical: 'Go', patterns: ['golang'] },
  { canonical: 'SQL', patterns: ['sql'] },
  { canonical: 'PostgreSQL', patterns: ['postgresql', 'postgres'] },
  { canonical: 'MySQL', patterns: ['mysql'] },
  { canonical: 'MongoDB', patterns: ['mongodb', 'mongo'] },
  { canonical: 'Redis', patterns: ['redis'] },
  { canonical: 'GraphQL', patterns: ['graphql'] },
  { canonical: 'REST API', patterns: ['rest api', 'restful', 'rest apis'] },
  { canonical: 'Git', patterns: ['git'] },
  { canonical: 'GitHub', patterns: ['github'] },
  { canonical: 'Docker', patterns: ['docker'] },
  { canonical: 'Kubernetes', patterns: ['kubernetes', 'k8s'] },
  { canonical: 'AWS', patterns: ['aws', 'amazon web services'] },
  { canonical: 'Linux', patterns: ['linux'] },
  { canonical: 'CI/CD', patterns: ['ci/cd', 'cicd'] },
  { canonical: 'Vitest', patterns: ['vitest'] },
  { canonical: 'Jest', patterns: ['jest'] },
  { canonical: 'Unit Testing', patterns: ['unit testing', 'unit tests'] },
  { canonical: 'Data Structures', patterns: ['data structures', 'dsa'] },
  { canonical: 'Algorithms', patterns: ['algorithms', 'algorithmic'] },
  { canonical: 'System Design', patterns: ['system design'] },
  { canonical: 'Machine Learning', patterns: ['machine learning', 'ml'] },
  { canonical: 'Vite', patterns: ['vite'] },
  // Soft skills
  { canonical: 'Communication', patterns: ['communication', 'communicate'] },
  { canonical: 'Leadership', patterns: ['leadership', 'mentoring'] },
  { canonical: 'Teamwork', patterns: ['teamwork', 'team player'] },
  { canonical: 'Collaboration', patterns: ['collaboration', 'collaborative', 'cross-functional'] },
  { canonical: 'Problem Solving', patterns: ['problem solving', 'problem-solving'] },
  { canonical: 'Critical Thinking', patterns: ['critical thinking'] },
  { canonical: 'Time Management', patterns: ['time management'] },
  { canonical: 'Agile', patterns: ['agile'] },
  { canonical: 'Scrum', patterns: ['scrum'] },
  { canonical: 'Presentation', patterns: ['presentation', 'presentations'] },
  { canonical: 'Adaptability', patterns: ['adaptability', 'adaptable'] },
]

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

function matchesPattern(normalizedText: string, pattern: string): boolean {
  const escaped = escapeRegex(pattern)
  const regex = new RegExp(`(?<![a-z0-9_+#])${escaped}(?![a-z0-9_+#])`, 'i')
  return regex.test(normalizedText)
}

export function extractKeywords(text: string): string[] {
  if (typeof text !== 'string') return []
  const trimmed = text.trim().slice(0, MAX_RESUME_MATCH_CHARS)
  if (!trimmed) return []

  const found: string[] = []
  for (const skill of BUILTIN_SKILLS) {
    if (skill.patterns.some((pattern) => matchesPattern(trimmed, pattern))) {
      found.push(skill.canonical)
    }
  }
  return found
}

export function matchResume(resume: string, jd: string): ResumeMatchResult {
  const resumeKeywords = extractKeywords(resume)
  const jdKeywords = extractKeywords(jd)

  if (jdKeywords.length === 0) {
    return {
      matchPercentage: 0,
      matchedKeywords: [],
      missingKeywords: [],
      resumeKeywords,
      jdKeywords,
    }
  }

  const resumeSet = new Set(resumeKeywords)
  const matchedKeywords = jdKeywords.filter((kw) => resumeSet.has(kw))
  const missingKeywords = jdKeywords.filter((kw) => !resumeSet.has(kw))
  const matchPercentage = Math.round((matchedKeywords.length / jdKeywords.length) * 100)

  return {
    matchPercentage,
    matchedKeywords,
    missingKeywords,
    resumeKeywords,
    jdKeywords,
  }
}
