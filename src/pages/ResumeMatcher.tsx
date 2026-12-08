import { useMemo, useState } from 'react'
import { MAX_RESUME_MATCH_CHARS, matchResume } from '../utils/resumeMatch'

const SAMPLE_RESUME = `Computer Science undergraduate with experience in React, TypeScript, JavaScript, Tailwind CSS, and Node.js.
Built CampusMate using Vite, Vitest, and REST APIs with PostgreSQL and Git.
Strong problem solving, teamwork, and communication skills in Agile projects.`

const SAMPLE_JD = `We are hiring an SDE Intern proficient in React, TypeScript, Node.js, PostgreSQL, Docker, AWS, and CI/CD.
Bonus points for Unit Testing (Vitest or Jest), System Design, Problem Solving, and strong Communication skills.`

function getMatchStatus(percentage: number): {
  label: string
  classes: string
  iconPath: string
} {
  if (percentage >= 75) {
    return {
      label: 'Strong Match',
      classes: 'border-emerald-200 bg-emerald-100 text-emerald-900',
      iconPath: 'M9 12.75 11.25 15 15 9.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z',
    }
  }
  if (percentage >= 45) {
    return {
      label: 'Partial Match',
      classes: 'border-amber-200 bg-amber-100 text-amber-900',
      iconPath:
        'M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126ZM12 15.75h.007v.008H12v-.008Z',
    }
  }
  return {
    label: 'Low Match',
    classes: 'border-rose-200 bg-rose-100 text-rose-900',
    iconPath:
      'm9.75 9.75 4.5 4.5m0-4.5-4.5 4.5M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z',
  }
}

export function ResumeMatcher() {
  const [resumeText, setResumeText] = useState('')
  const [jdText, setJdText] = useState('')

  const result = useMemo(
    () => matchResume(resumeText, jdText),
    [resumeText, jdText],
  )

  const hasResume = resumeText.trim().length > 0
  const hasJd = jdText.trim().length > 0
  const status = getMatchStatus(result.matchPercentage)

  function handleLoadSample() {
    setResumeText(SAMPLE_RESUME)
    setJdText(SAMPLE_JD)
  }

  function handleClear() {
    setResumeText('')
    setJdText('')
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Resume Matcher
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Compare your resume against a job description to spot matched and missing skills. Runs
            100% locally in your browser — nothing is uploaded.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleLoadSample}
            className="rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-xs transition hover:bg-slate-50"
          >
            Load Sample
          </button>
          <button
            type="button"
            onClick={handleClear}
            className="rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-xs transition hover:bg-slate-50"
          >
            Clear
          </button>
        </div>
      </div>

      {/* Two Textareas */}
      <section className="grid gap-6 lg:grid-cols-2">
        <div className="min-w-0 rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor="resume-text"
              className="text-sm font-semibold text-slate-900"
            >
              Your Resume Text
            </label>
            <span className="text-xs font-medium text-slate-600">
              {resumeText.length.toLocaleString()} / {MAX_RESUME_MATCH_CHARS.toLocaleString()}
            </span>
          </div>
          <textarea
            id="resume-text"
            rows={10}
            maxLength={MAX_RESUME_MATCH_CHARS}
            placeholder="Paste your resume summary, skills, and project bullets here..."
            value={resumeText}
            onChange={(e) =>
              setResumeText(e.target.value.slice(0, MAX_RESUME_MATCH_CHARS))
            }
            className="mt-2 w-full rounded-lg border border-slate-300 p-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none"
          />
        </div>

        <div className="min-w-0 rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor="jd-text"
              className="text-sm font-semibold text-slate-900"
            >
              Job Description
            </label>
            <span className="text-xs font-medium text-slate-600">
              {jdText.length.toLocaleString()} / {MAX_RESUME_MATCH_CHARS.toLocaleString()}
            </span>
          </div>
          <textarea
            id="jd-text"
            rows={10}
            maxLength={MAX_RESUME_MATCH_CHARS}
            placeholder="Paste the internship or placement job description here..."
            value={jdText}
            onChange={(e) =>
              setJdText(e.target.value.slice(0, MAX_RESUME_MATCH_CHARS))
            }
            className="mt-2 w-full rounded-lg border border-slate-300 p-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none"
          />
        </div>
      </section>

      {/* Results Panel */}
      <section
        aria-label="Match Results"
        className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs"
      >
        <h2 className="text-base font-semibold text-slate-900">Match Results</h2>

        {!hasResume && !hasJd ? (
          <div className="mt-3 rounded-xl border border-dashed border-slate-300 bg-slate-50 p-6 text-center text-sm text-slate-600">
            Paste your resume and a job description above (or click Load Sample) to see your
            keyword match score, matched skills, and missing skills.
          </div>
        ) : !hasJd ? (
          <div className="mt-3 rounded-xl border border-dashed border-slate-300 bg-slate-50 p-6 text-center text-sm text-slate-600">
            Paste a job description to compare your resume against target requirements.
          </div>
        ) : result.jdKeywords.length === 0 ? (
          <div className="mt-3 rounded-xl border border-dashed border-slate-300 bg-slate-50 p-6 text-center text-sm text-slate-600">
            No recognized tech or soft-skill keywords were detected in the job description yet.
          </div>
        ) : (
          <div className="mt-4 space-y-5">
            {!hasResume && (
              <div
                role="status"
                className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-2.5 text-xs font-medium text-amber-900"
              >
                Your resume box is empty — showing 0% match against {result.jdKeywords.length}{' '}
                job description keyword{result.jdKeywords.length === 1 ? '' : 's'}.
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-600">
                  Keyword Match Score
                </p>
                <p className="mt-1 text-3xl font-extrabold text-slate-900">
                  {result.matchPercentage}%
                </p>
              </div>

              <span
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${status.classes}`}
              >
                <svg
                  className="h-4 w-4"
                  fill="none"
                  viewBox="0 0 24 24"
                  strokeWidth={2}
                  stroke="currentColor"
                  aria-hidden="true"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d={status.iconPath} />
                </svg>
                <span>{status.label}</span>
              </span>
            </div>

            <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-indigo-600 transition-all duration-300"
                style={{ width: `${result.matchPercentage}%` }}
              />
            </div>

            <div className="grid gap-6 md:grid-cols-2">
              <div className="min-w-0 rounded-xl border border-emerald-200 bg-emerald-50/50 p-4">
                <h3 className="text-sm font-semibold text-emerald-950">
                  Matched Keywords ({result.matchedKeywords.length})
                </h3>
                {result.matchedKeywords.length === 0 ? (
                  <p className="mt-2 text-xs text-slate-600">No matching keywords found yet.</p>
                ) : (
                  <ul className="mt-3 flex flex-wrap gap-2">
                    {result.matchedKeywords.map((kw) => (
                      <li
                        key={kw}
                        className="inline-flex items-center gap-1 rounded-full border border-emerald-300 bg-emerald-100 px-2.5 py-1 text-xs font-semibold text-emerald-900"
                      >
                        <span aria-hidden="true">✓</span>
                        <span>{kw}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="min-w-0 rounded-xl border border-rose-200 bg-rose-50/50 p-4">
                <h3 className="text-sm font-semibold text-rose-950">
                  Missing Keywords ({result.missingKeywords.length})
                </h3>
                {result.missingKeywords.length === 0 ? (
                  <p className="mt-2 text-xs font-medium text-emerald-800">
                    Great job — your resume covers all detected job description keywords!
                  </p>
                ) : (
                  <ul className="mt-3 flex flex-wrap gap-2">
                    {result.missingKeywords.map((kw) => (
                      <li
                        key={kw}
                        className="inline-flex items-center gap-1 rounded-full border border-rose-300 bg-rose-100 px-2.5 py-1 text-xs font-semibold text-rose-900"
                      >
                        <span aria-hidden="true">!</span>
                        <span>{kw}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </div>
        )}
      </section>
    </div>
  )
}
