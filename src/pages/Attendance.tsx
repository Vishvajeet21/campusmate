import { useState, type FormEvent } from 'react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import type { RiskLevel, SubjectAttendance } from '../types'
import { predictAttendanceRisk } from '../utils/attendance'

interface AttendanceProps {
  subjects: SubjectAttendance[]
  onRecordAttendance: (subjectId: string, present: boolean) => void
  onAddSubject: (subject: Omit<SubjectAttendance, 'id'>) => void
  onDeleteSubject: (subjectId: string) => void
  onResetSubjects: () => void
}

const RISK_BADGES: Record<RiskLevel, { label: string; classes: string; barColor: string }> = {
  safe: {
    label: 'Safe',
    classes: 'bg-emerald-100 text-emerald-800',
    barColor: '#10b981',
  },
  warning: {
    label: 'Borderline',
    classes: 'bg-amber-100 text-amber-800',
    barColor: '#f59e0b',
  },
  danger: {
    label: 'At Risk',
    classes: 'bg-rose-100 text-rose-800',
    barColor: '#ef4444',
  },
}

export function Attendance({
  subjects,
  onRecordAttendance,
  onAddSubject,
  onDeleteSubject,
  onResetSubjects,
}: AttendanceProps) {
  const [code, setCode] = useState('')
  const [name, setName] = useState('')
  const [attended, setAttended] = useState('10')
  const [total, setTotal] = useState('12')

  const enriched = subjects.map((subject) => ({
    subject,
    prediction: predictAttendanceRisk(subject),
  }))

  const chartData = enriched.map(({ subject, prediction }) => ({
    code: subject.code,
    percentage: prediction.percentage,
    color: RISK_BADGES[prediction.riskLevel].barColor,
  }))

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const cleanCode = code.trim().toUpperCase()
    const cleanName = name.trim()
    const attendedNum = Math.max(0, Number(attended) || 0)
    const totalNum = Math.max(attendedNum, Number(total) || 0)

    if (!cleanCode || !cleanName) return

    onAddSubject({
      code: cleanCode,
      name: cleanName,
      attended: attendedNum,
      total: totalNum,
      targetPercentage: 75,
      credits: 3,
    })

    setCode('')
    setName('')
    setAttended('10')
    setTotal('12')
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Attendance Risk Predictor
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Log classes and instantly see how many lectures you can safely skip or must attend to
            stay above 75%.
          </p>
        </div>
        <button
          type="button"
          onClick={onResetSubjects}
          className="self-start rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-xs transition hover:bg-slate-50"
        >
          Reset to sample data
        </button>
      </div>

      {/* Chart */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
        <h2 className="text-base font-semibold text-slate-900">Subject Attendance vs 75% Target</h2>
        <div className="mt-4 h-64 w-full">
          <ResponsiveContainer width="100%" height="100%" minWidth={200}>
            <BarChart data={chartData} margin={{ top: 10, right: 16, left: -16, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="code" tick={{ fontSize: 12, fill: '#475569' }} />
              <YAxis domain={[0, 100]} tick={{ fontSize: 12, fill: '#475569' }} />
              <Tooltip />
              <ReferenceLine y={75} stroke="#ef4444" strokeDasharray="4 4" label="75% Min" />
              <Bar dataKey="percentage" radius={[6, 6, 0, 0]}>
                {chartData.map((item) => (
                  <Cell key={item.code} fill={item.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>

      {/* Subject Cards */}
      <section className="grid gap-4 md:grid-cols-2">
        {enriched.map(({ subject, prediction }) => {
          const badge = RISK_BADGES[prediction.riskLevel]
          return (
            <div
              key={subject.id}
              className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-xs"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
                      {subject.code} · {subject.credits} Credits
                    </span>
                    <h3 className="mt-0.5 text-base font-semibold text-slate-900">
                      {subject.name}
                    </h3>
                  </div>
                  <span
                    className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-semibold ${badge.classes}`}
                  >
                    {badge.label}
                  </span>
                </div>

                <div className="mt-4 flex items-baseline justify-between">
                  <span className="text-3xl font-bold text-slate-900">
                    {prediction.percentage}%
                  </span>
                  <span className="text-xs text-slate-500">
                    {subject.attended} / {subject.total} classes attended
                  </span>
                </div>

                <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full transition-all"
                    style={{
                      width: `${Math.min(100, prediction.percentage)}%`,
                      backgroundColor: badge.barColor,
                    }}
                  />
                </div>

                <p className="mt-3 text-xs font-medium text-slate-700">
                  {prediction.riskLevel === 'danger'
                    ? `Action needed: Attend the next ${prediction.classesNeeded} consecutive class${
                        prediction.classesNeeded === 1 ? '' : 'es'
                      } to reach ${subject.targetPercentage}%.`
                    : `Safe buffer: You can miss ${prediction.safeToSkip} upcoming class${
                        prediction.safeToSkip === 1 ? '' : 'es'
                      } and stay ≥ ${subject.targetPercentage}%.`}
                </p>
              </div>

              <div className="mt-4 flex gap-2 border-t border-slate-100 pt-4">
                <button
                  type="button"
                  onClick={() => onRecordAttendance(subject.id, true)}
                  className="flex-1 rounded-lg bg-emerald-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-emerald-700"
                >
                  + Present
                </button>
                <button
                  type="button"
                  onClick={() => onRecordAttendance(subject.id, false)}
                  className="flex-1 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700 transition hover:bg-rose-100"
                >
                  + Absent
                </button>
                <button
                  type="button"
                  onClick={() => onDeleteSubject(subject.id)}
                  aria-label={`Delete ${subject.name}`}
                  className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-500 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700"
                >
                  Delete
                </button>
              </div>
            </div>
          )
        })}
      </section>

      {/* Add Subject Form */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
        <h2 className="text-base font-semibold text-slate-900">Add Subject</h2>
        <form onSubmit={handleSubmit} className="mt-3 grid gap-3 sm:grid-cols-5">
          <input
            type="text"
            placeholder="Code (e.g. CS401)"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            required
            className="rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
          />
          <input
            type="text"
            placeholder="Subject Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            className="rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none sm:col-span-2"
          />
          <div className="flex gap-2">
            <input
              type="number"
              min={0}
              aria-label="Attended classes"
              placeholder="Attended"
              value={attended}
              onChange={(e) => setAttended(e.target.value)}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
            />
            <input
              type="number"
              min={0}
              aria-label="Total classes"
              placeholder="Total"
              value={total}
              onChange={(e) => setTotal(e.target.value)}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
            />
          </div>
          <button
            type="submit"
            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-700"
          >
            Add Subject
          </button>
        </form>
      </section>
    </div>
  )
}
