import { Link } from 'react-router-dom'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import type {
  PlacementApplication,
  StudentHealthBreakdown,
  StudyTask,
  SubjectAttendance,
} from '../types'
import { predictAttendanceRisk } from '../utils/attendance'

interface DashboardProps {
  health: StudentHealthBreakdown
  subjects: SubjectAttendance[]
  tasks: StudyTask[]
  applications: PlacementApplication[]
  onResetDemo: () => void
}

function getStatusAccent(status: StudentHealthBreakdown['status']): string {
  switch (status) {
    case 'Thriving':
      return 'bg-emerald-500/15 text-emerald-200 ring-1 ring-emerald-400/40'
    case 'On Track':
      return 'bg-sky-500/15 text-sky-200 ring-1 ring-sky-400/40'
    case 'Needs Attention':
      return 'bg-amber-500/15 text-amber-200 ring-1 ring-amber-400/40'
    case 'At Risk':
      return 'bg-rose-500/15 text-rose-200 ring-1 ring-rose-400/40'
  }
}

export function Dashboard({
  health,
  subjects,
  tasks,
  applications,
  onResetDemo,
}: DashboardProps) {
  const chartData = [
    { name: 'Attendance', score: health.attendanceScore, color: '#4f46e5' },
    { name: 'Planner', score: health.plannerScore, color: '#0284c7' },
    { name: 'Placement', score: health.placementScore, color: '#10b981' },
    { name: 'Overall', score: health.overall, color: '#7c3aed' },
  ]

  const riskySubjects = subjects
    .map((subject) => ({ subject, prediction: predictAttendanceRisk(subject) }))
    .filter((item) => item.prediction.riskLevel !== 'safe')

  const urgentTasks = tasks
    .filter((task) => task.status !== 'done')
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate))
    .slice(0, 3)

  const activeInterviews = applications.filter((a) => a.status === 'interview').length

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Unified Student Dashboard
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Attendance risk, study deadlines, and placement readiness combined into one Student
            Health Score.
          </p>
        </div>
        <button
          type="button"
          onClick={onResetDemo}
          className="self-start rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-xs transition hover:bg-slate-50"
        >
          Reset to Sample Data
        </button>
      </div>

      {/* Student Health Score Hero Card */}
      <section className="rounded-2xl bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 p-6 text-white shadow-lg sm:p-8">
        <div className="grid gap-6 lg:grid-cols-3 lg:items-center">
          <div className="space-y-3">
            <span
              className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold ${getStatusAccent(
                health.status,
              )}`}
            >
              Status: {health.status}
            </span>
            <div>
              <p className="text-sm font-medium text-indigo-200">Student Health Score</p>
              <div className="mt-1 flex items-baseline gap-2">
                <span className="text-5xl font-extrabold tracking-tight">{health.overall}</span>
                <span className="text-lg text-indigo-300">/ 100</span>
              </div>
            </div>
            <p className="text-xs text-slate-300">
              Weighted across Attendance (40%), Study Planner (30%), and Placement Readiness (30%).
            </p>
          </div>

          <div className="space-y-4 lg:col-span-2">
            {[
              { label: 'Attendance Health (40%)', value: health.attendanceScore, bar: 'bg-indigo-400' },
              { label: 'Planner Execution (30%)', value: health.plannerScore, bar: 'bg-sky-400' },
              { label: 'Placement Readiness (30%)', value: health.placementScore, bar: 'bg-emerald-400' },
            ].map((pillar) => (
              <div key={pillar.label} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs font-medium">
                  <span className="text-slate-200">{pillar.label}</span>
                  <span className="font-semibold text-white">{pillar.value}%</span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-white/10">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${pillar.bar}`}
                    style={{ width: `${pillar.value}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Quick Pillar Cards */}
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Link
          to="/attendance"
          className="group rounded-xl border border-slate-200 bg-white p-5 shadow-xs transition hover:border-indigo-300 hover:shadow-md"
        >
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Attendance Predictor
          </p>
          <p className="mt-2 text-2xl font-bold text-slate-900">
            {health.atRiskSubjectsCount} At Risk
          </p>
          <p className="mt-1 text-xs text-slate-600">
            Out of {subjects.length} enrolled subjects (75% target).
          </p>
          <span className="mt-3 inline-block text-xs font-semibold text-indigo-600 group-hover:underline">
            Inspect attendance →
          </span>
        </Link>

        <Link
          to="/planner"
          className="group rounded-xl border border-slate-200 bg-white p-5 shadow-xs transition hover:border-sky-300 hover:shadow-md"
        >
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Study & Deadlines
          </p>
          <p className="mt-2 text-2xl font-bold text-slate-900">
            {health.pendingTasksCount} Pending
          </p>
          <p className="mt-1 text-xs text-slate-600">
            {tasks.length - health.pendingTasksCount} of {tasks.length} tasks completed.
          </p>
          <span className="mt-3 inline-block text-xs font-semibold text-sky-600 group-hover:underline">
            Open planner →
          </span>
        </Link>

        <Link
          to="/placement"
          className="group rounded-xl border border-slate-200 bg-white p-5 shadow-xs transition hover:border-emerald-300 hover:shadow-md"
        >
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Placement Readiness
          </p>
          <p className="mt-2 text-2xl font-bold text-slate-900">
            {health.readinessPercentage}% Ready
          </p>
          <p className="mt-1 text-xs text-slate-600">
            {activeInterviews} active interview{activeInterviews === 1 ? '' : 's'} tracked.
          </p>
          <span className="mt-3 inline-block text-xs font-semibold text-emerald-600 group-hover:underline">
            View tracker →
          </span>
        </Link>

        <Link
          to="/resume-matcher"
          className="group rounded-xl border border-dashed border-slate-300 bg-slate-50 p-5 transition hover:border-indigo-300 hover:bg-white"
        >
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Resume Matcher
            </p>
            <span className="rounded-full bg-indigo-100 px-2 py-0.5 text-[10px] font-semibold text-indigo-700">
              Next Up
            </span>
          </div>
          <p className="mt-2 text-lg font-bold text-slate-900">JD Skill Gap</p>
          <p className="mt-1 text-xs text-slate-600">
            Match your resume against job descriptions (coming soon).
          </p>
          <span className="mt-3 inline-block text-xs font-semibold text-indigo-600 group-hover:underline">
            Preview module →
          </span>
        </Link>
      </section>

      {/* Chart + Actionable Alerts */}
      <div className="grid gap-6 lg:grid-cols-5">
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-3">
          <h2 className="text-base font-semibold text-slate-900">Health Pillar Breakdown</h2>
          <p className="mb-4 text-xs text-slate-500">
            Normalized 0–100 scores feeding into your Student Health Score.
          </p>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%" minWidth={200}>
              <BarChart data={chartData} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#475569' }} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 12, fill: '#475569' }} />
                <Tooltip />
                <Bar dataKey="score" radius={[6, 6, 0, 0]}>
                  {chartData.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-2">
          <div>
            <h2 className="text-base font-semibold text-slate-900">Immediate Focus</h2>
            <p className="text-xs text-slate-500">Top risks & upcoming deadlines</p>
          </div>

          <div className="space-y-2.5">
            {riskySubjects.length === 0 ? (
              <div className="rounded-lg bg-emerald-50 p-3 text-xs text-emerald-800">
                All subjects are comfortably above the safe attendance buffer.
              </div>
            ) : (
              riskySubjects.map(({ subject, prediction }) => (
                <div
                  key={subject.id}
                  className={`rounded-lg border p-3 text-xs ${
                    prediction.riskLevel === 'danger'
                      ? 'border-rose-200 bg-rose-50 text-rose-900'
                      : 'border-amber-200 bg-amber-50 text-amber-900'
                  }`}
                >
                  <div className="flex items-center justify-between font-semibold">
                    <span>
                      {subject.code} · {subject.name}
                    </span>
                    <span>{prediction.percentage}%</span>
                  </div>
                  <p className="mt-1">
                    {prediction.classesNeeded > 0
                      ? `Attend next ${prediction.classesNeeded} class${
                          prediction.classesNeeded === 1 ? '' : 'es'
                        } to reach ${subject.targetPercentage}%.`
                      : `Borderline: only ${prediction.safeToSkip} safe skip${
                          prediction.safeToSkip === 1 ? '' : 's'
                        } left.`}
                  </p>
                </div>
              ))
            )}
          </div>

          <div className="border-t border-slate-100 pt-3">
            <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
              Upcoming Deadlines
            </h3>
            <ul className="space-y-2">
              {urgentTasks.map((task) => (
                <li
                  key={task.id}
                  className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2 text-xs"
                >
                  <span className="truncate pr-2 font-medium text-slate-800">{task.title}</span>
                  <span className="shrink-0 text-slate-500">{task.dueDate}</span>
                </li>
              ))}
              {urgentTasks.length === 0 && (
                <li className="text-xs text-slate-500">No pending tasks!</li>
              )}
            </ul>
          </div>
        </section>
      </div>
    </div>
  )
}
