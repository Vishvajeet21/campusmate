import { Link } from 'react-router-dom'
import { SummaryCard } from '../components/SummaryCard'
import { TodaysPlan } from '../components/TodaysPlan'
import { UpcomingDeadlines } from '../components/UpcomingDeadlines'
import { getTodayDateString } from '../data/mockData'
import type {
  AlertSeverity,
  DashboardAlert,
  PlacementSkill,
  StudentHealthBreakdown,
  StudentHealthStatus,
  StudyTask,
  SubjectAttendance,
} from '../types'
import { summarizeHealth, todaysPlan } from '../utils/healthScore'

interface DashboardProps {
  health: StudentHealthBreakdown
  alerts: DashboardAlert[]
  subjects: SubjectAttendance[]
  tasks: StudyTask[]
  skills: PlacementSkill[]
  onResetDemo: () => void
}

function getGreetingInfo(now = new Date()): {
  greeting: string
  dateLabel: string
} {
  const hour = now.getHours()
  const greeting =
    hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening'
  const dateLabel = new Intl.DateTimeFormat('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  }).format(now)

  return { greeting, dateLabel }
}

function getLabelStyle(label: StudentHealthStatus): {
  badge: string
  stroke: string
} {
  switch (label) {
    case 'Excellent':
      return {
        badge: 'bg-emerald-500/15 text-emerald-200 ring-1 ring-emerald-400/40',
        stroke: '#34d399',
      }
    case 'Good':
      return {
        badge: 'bg-sky-500/15 text-sky-200 ring-1 ring-sky-400/40',
        stroke: '#38bdf8',
      }
    case 'Needs Focus':
      return {
        badge: 'bg-amber-500/15 text-amber-200 ring-1 ring-amber-400/40',
        stroke: '#fbbf24',
      }
    case 'At Risk':
      return {
        badge: 'bg-rose-500/15 text-rose-200 ring-1 ring-rose-400/40',
        stroke: '#fb7185',
      }
  }
}

const SEVERITY_STYLES: Record<
  AlertSeverity,
  { card: string; badge: string; label: string; iconPath: string }
> = {
  high: {
    card: 'border-rose-200 bg-rose-50 hover:border-rose-300',
    badge: 'bg-rose-700 text-white',
    label: 'High',
    iconPath:
      'M12 9v3.75m9-.75a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9 3.75h.008v.008H12v-.008Z',
  },
  medium: {
    card: 'border-amber-200 bg-amber-50 hover:border-amber-300',
    badge: 'bg-amber-700 text-white',
    label: 'Medium',
    iconPath:
      'M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126ZM12 15.75h.007v.008H12v-.008Z',
  },
  low: {
    card: 'border-sky-200 bg-sky-50 hover:border-sky-300',
    badge: 'bg-sky-700 text-white',
    label: 'Low',
    iconPath:
      'm11.25 11.25.041-.02a.75.75 0 0 1 1.063.852l-.708 2.836a.75.75 0 0 0 1.063.853l.041-.021M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9-3.75h.008v.008H12V8.25Z',
  },
}

function HealthGauge({
  score,
  label,
}: {
  score: number
  label: StudentHealthStatus
}) {
  const radius = 64
  const circumference = 2 * Math.PI * radius
  const clamped = Math.max(0, Math.min(100, score))
  const offset = circumference - (clamped / 100) * circumference
  const style = getLabelStyle(label)

  return (
    <div className="flex flex-col items-center justify-center gap-3">
      <div className="relative flex h-44 w-44 items-center justify-center">
        <svg className="h-44 w-44 -rotate-90" viewBox="0 0 160 160" aria-hidden="true">
          <circle
            cx="80"
            cy="80"
            r={radius}
            fill="none"
            stroke="rgba(255,255,255,0.12)"
            strokeWidth="14"
          />
          <circle
            cx="80"
            cy="80"
            r={radius}
            fill="none"
            stroke={style.stroke}
            strokeWidth="14"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            className="transition-all duration-500"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="text-4xl font-extrabold tracking-tight text-white">
            {score}
          </span>
          <span className="text-xs font-medium text-indigo-200">out of 100</span>
        </div>
      </div>

      <span
        className={`inline-flex items-center rounded-full px-3.5 py-1 text-xs font-semibold ${style.badge}`}
      >
        {label}
      </span>
    </div>
  )
}

export function Dashboard({
  health,
  alerts,
  subjects,
  tasks,
  skills,
  onResetDemo,
}: DashboardProps) {
  const isEmpty =
    subjects.length === 0 && tasks.length === 0 && skills.length === 0

  const today = getTodayDateString()
  const { greeting, dateLabel } = getGreetingInfo()
  const summaryLine = summarizeHealth(subjects, tasks, skills, today)
  const planItems = todaysPlan(subjects, tasks, skills, today)
  const topAlerts = alerts.slice(0, 3)

  if (isEmpty) {
    return (
      <div className="mx-auto max-w-2xl py-8">
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center shadow-xs">
          <h1 className="text-2xl font-bold text-slate-900">Welcome to CampusMate</h1>
          <p className="mt-2 text-sm text-slate-600">
            No subjects, study tasks, or placement skills have been added yet. Start by adding
            your data or load the sample student profile.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              to="/attendance"
              className="rounded-lg border border-slate-200 bg-slate-50 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100"
            >
              Add Subjects
            </Link>
            <Link
              to="/planner"
              className="rounded-lg border border-slate-200 bg-slate-50 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100"
            >
              Add Study Tasks
            </Link>
            <Link
              to="/placement"
              className="rounded-lg border border-slate-200 bg-slate-50 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100"
            >
              Add Placement Skills
            </Link>
            <button
              type="button"
              onClick={onResetDemo}
              className="rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
            >
              Load Sample Data
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm font-semibold text-indigo-700">{greeting}</p>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Unified Student Dashboard
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Here&apos;s your focus for {dateLabel}.
          </p>
        </div>
        <button
          type="button"
          onClick={onResetDemo}
          className="self-start rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-xs transition hover:bg-slate-50"
        >
          Reset to Sample Data
        </button>
      </div>

      {/* Large Student Health Score Gauge Card */}
      <section className="rounded-2xl bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 p-6 text-white shadow-lg sm:p-8">
        <div className="grid gap-8 lg:grid-cols-3 lg:items-center">
          <div className="flex flex-col items-center text-center">
            <p className="mb-2 text-sm font-semibold uppercase tracking-wider text-indigo-200">
              Student Health Score
            </p>
            <HealthGauge score={health.score} label={health.label} />
            <p className="mt-3 max-w-xs text-xs leading-relaxed text-slate-200">
              {summaryLine}
            </p>
          </div>

          <div className="space-y-4 lg:col-span-2">
            <p className="text-xs text-slate-300">
              Weighted across Attendance (35%), Task Progress &amp; Deadline Pressure (35%), and
              Placement Readiness (30%).
            </p>
            {[
              {
                label: 'Attendance Contribution (max 35 pts)',
                score: health.attendanceScore,
                contribution: health.contributions.attendance,
                max: 35,
                bar: 'bg-indigo-400',
              },
              {
                label: 'Planner Contribution (max 35 pts)',
                score: health.plannerScore,
                contribution: health.contributions.planner,
                max: 35,
                bar: 'bg-sky-400',
              },
              {
                label: 'Placement Contribution (max 30 pts)',
                score: health.placementScore,
                contribution: health.contributions.placement,
                max: 30,
                bar: 'bg-emerald-400',
              },
            ].map((pillar) => (
              <div key={pillar.label} className="space-y-1.5">
                <div className="flex flex-wrap items-center justify-between gap-1 text-xs font-medium">
                  <span className="text-slate-200">{pillar.label}</span>
                  <span className="font-semibold text-white">
                    {pillar.contribution} / {pillar.max} pts ({pillar.score}%)
                  </span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-white/10">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${pillar.bar}`}
                    style={{ width: `${pillar.score}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Three Summary Cards (Attendance, Planner, Placement) */}
      <section className="grid gap-4 md:grid-cols-3">
        <SummaryCard
          title="Attendance"
          score={health.attendanceScore}
          to="/attendance"
          linkLabel="Inspect attendance →"
          accentBarClass="bg-indigo-600"
          hoverBorderClass="hover:border-indigo-300"
          linkTextClass="text-indigo-700"
        />
        <SummaryCard
          title="Planner"
          score={health.plannerScore}
          to="/planner"
          linkLabel="Open planner →"
          accentBarClass="bg-sky-600"
          hoverBorderClass="hover:border-sky-300"
          linkTextClass="text-sky-700"
        />
        <SummaryCard
          title="Placement"
          score={health.placementScore}
          to="/placement"
          linkLabel="View tracker →"
          accentBarClass="bg-emerald-600"
          hoverBorderClass="hover:border-emerald-300"
          linkTextClass="text-emerald-700"
        />
      </section>

      {/* Upcoming Deadlines + Today's Focus + Today's Plan */}
      <div className="grid gap-6 lg:grid-cols-2">
        <UpcomingDeadlines tasks={tasks} today={today} />

        <section
          aria-label="Today's Focus"
          className="min-w-0 space-y-4 rounded-xl border border-slate-200 bg-white p-5 shadow-xs"
        >
          <div>
            <h2 className="text-base font-semibold text-slate-900">Today&apos;s Focus</h2>
            <p className="text-xs text-slate-600">Top priority actions across your campus life</p>
          </div>

          {topAlerts.length === 0 ? (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-medium text-emerald-900">
              You&apos;re on track! No urgent attendance risks, overdue tasks, or placement gaps
              right now.
            </div>
          ) : (
            <ul className="space-y-2.5">
              {topAlerts.map((alert) => {
                const style = SEVERITY_STYLES[alert.severity]
                return (
                  <li key={alert.id}>
                    <Link
                      to={alert.link}
                      className={`block rounded-xl border p-3.5 text-xs transition ${style.card}`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${style.badge}`}
                        >
                          <svg
                            className="h-3 w-3"
                            fill="none"
                            viewBox="0 0 24 24"
                            strokeWidth={2}
                            stroke="currentColor"
                            aria-hidden="true"
                          >
                            <path strokeLinecap="round" strokeLinejoin="round" d={style.iconPath} />
                          </svg>
                          <span>{style.label}</span>
                        </span>
                        <span className="font-semibold text-slate-700">Open →</span>
                      </div>
                      <p className="mt-2 font-medium text-slate-900">{alert.message}</p>
                      {alert.reason && (
                        <p className="mt-1 text-[11px] text-slate-600">{alert.reason}</p>
                      )}
                    </Link>
                  </li>
                )
              })}
            </ul>
          )}
        </section>
      </div>

      <TodaysPlan items={planItems} />
    </div>
  )
}
