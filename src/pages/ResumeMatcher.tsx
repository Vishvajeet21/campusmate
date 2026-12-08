import { Link } from 'react-router-dom'

export function ResumeMatcher() {
  return (
    <div className="mx-auto max-w-3xl space-y-6 py-4">
      <div className="rounded-2xl border border-indigo-200 bg-gradient-to-br from-indigo-50 via-white to-sky-50 p-8 shadow-xs">
        <span className="inline-flex items-center rounded-full bg-indigo-100 px-3 py-1 text-xs font-semibold text-indigo-700">
          Planned Module · Phase 2
        </span>
        <h1 className="mt-3 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          Resume Matcher
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          Compare your resume against target internship or placement job descriptions to uncover
          missing skills, ATS keyword match score, and tailored prep items for your Study Planner.
        </p>

        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          {[
            {
              title: 'JD Keyword Match',
              desc: 'Instant overlap score between your resume bullets and target role skills.',
            },
            {
              title: 'Skill Gap Actions',
              desc: 'Push missing topics directly into your Study Planner and Placement Tracker.',
            },
            {
              title: 'Health Score Sync',
              desc: 'Boost your Placement Readiness score as resume gaps are closed.',
            },
          ].map((feature) => (
            <div key={feature.title} className="rounded-xl border border-slate-200 bg-white p-4">
              <h2 className="text-sm font-semibold text-slate-900">{feature.title}</h2>
              <p className="mt-1 text-xs text-slate-600">{feature.desc}</p>
            </div>
          ))}
        </div>

        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            to="/placement"
            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-700"
          >
            Go to Placement Tracker
          </Link>
          <Link
            to="/"
            className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            Back to Dashboard
          </Link>
        </div>
      </div>
    </div>
  )
}
