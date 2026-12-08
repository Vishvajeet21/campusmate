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
import {
  MAX_CLASSES_COUNT,
  MAX_CODE_LENGTH,
  MAX_NAME_LENGTH,
} from '../utils/validation'

interface AttendanceProps {
  subjects: SubjectAttendance[]
  onRecordAttendance: (subjectId: string, present: boolean) => void
  onAddSubject: (subject: Omit<SubjectAttendance, 'id'>) => void
  onUpdateSubject: (
    subjectId: string,
    updates: Partial<Omit<SubjectAttendance, 'id'>>,
  ) => void
  onDeleteSubject: (subjectId: string) => void
  onResetSubjects: () => void
}

interface SubjectFormValues {
  code: string
  name: string
  attended: string
  total: string
}

interface SubjectFormErrors {
  code?: string
  name?: string
  attended?: string
  total?: string
}

function validateSubjectForm(values: SubjectFormValues): SubjectFormErrors {
  const errors: SubjectFormErrors = {}
  const trimmedCode = values.code.trim()
  const trimmedName = values.name.trim()

  if (!trimmedCode) {
    errors.code = 'Subject code is required.'
  } else if (trimmedCode.length > MAX_CODE_LENGTH) {
    errors.code = `Subject code must be at most ${MAX_CODE_LENGTH} characters.`
  }

  if (!trimmedName) {
    errors.name = 'Subject name is required.'
  } else if (trimmedName.length > MAX_NAME_LENGTH) {
    errors.name = `Subject name must be at most ${MAX_NAME_LENGTH} characters.`
  }

  const attendedTrimmed = values.attended.trim()
  const totalTrimmed = values.total.trim()
  const attendedNum = Number(attendedTrimmed)
  const totalNum = Number(totalTrimmed)

  if (
    attendedTrimmed === '' ||
    !Number.isFinite(attendedNum) ||
    attendedNum < 0 ||
    !Number.isInteger(attendedNum)
  ) {
    errors.attended = 'Attended classes cannot be negative.'
  } else if (attendedNum > MAX_CLASSES_COUNT) {
    errors.attended = `Attended classes must be at most ${MAX_CLASSES_COUNT}.`
  }

  if (
    totalTrimmed === '' ||
    !Number.isFinite(totalNum) ||
    totalNum < 0 ||
    !Number.isInteger(totalNum)
  ) {
    errors.total = 'Total classes cannot be negative.'
  } else if (totalNum > MAX_CLASSES_COUNT) {
    errors.total = `Total classes must be at most ${MAX_CLASSES_COUNT}.`
  }

  if (
    !errors.attended &&
    !errors.total &&
    attendedNum > totalNum
  ) {
    errors.attended = 'Attended classes cannot exceed total classes.'
  }

  return errors
}

function RiskBadge({ level }: { level: RiskLevel }) {
  const config: Record<
    RiskLevel,
    { label: string; classes: string; iconPath: string }
  > = {
    safe: {
      label: 'Safe',
      classes: 'bg-emerald-100 text-emerald-800 border-emerald-200',
      iconPath: 'M9 12.75 11.25 15 15 9.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z',
    },
    warning: {
      label: 'Warning',
      classes: 'bg-amber-100 text-amber-800 border-amber-200',
      iconPath:
        'M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126ZM12 15.75h.007v.008H12v-.008Z',
    },
    danger: {
      label: 'Danger',
      classes: 'bg-rose-100 text-rose-800 border-rose-200',
      iconPath:
        'm9.75 9.75 4.5 4.5m0-4.5-4.5 4.5M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z',
    },
  }

  const item = config[level]

  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${item.classes}`}
    >
      <svg
        className="h-3.5 w-3.5"
        fill="none"
        viewBox="0 0 24 24"
        strokeWidth={2}
        stroke="currentColor"
        aria-hidden="true"
      >
        <path strokeLinecap="round" strokeLinejoin="round" d={item.iconPath} />
      </svg>
      <span>{item.label}</span>
    </span>
  )
}

const BAR_COLORS: Record<RiskLevel, string> = {
  safe: '#10b981',
  warning: '#f59e0b',
  danger: '#ef4444',
}

export function Attendance({
  subjects,
  onRecordAttendance,
  onAddSubject,
  onUpdateSubject,
  onDeleteSubject,
  onResetSubjects,
}: AttendanceProps) {
  const [minPercent, setMinPercent] = useState(75)
  const [minPercentInput, setMinPercentInput] = useState('75')
  const [minPercentError, setMinPercentError] = useState<string | null>(null)

  // Add Subject form state
  const [addValues, setAddValues] = useState<SubjectFormValues>({
    code: '',
    name: '',
    attended: '10',
    total: '12',
  })
  const [addErrors, setAddErrors] = useState<SubjectFormErrors>({})

  // Edit Subject inline form state
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editValues, setEditValues] = useState<SubjectFormValues>({
    code: '',
    name: '',
    attended: '',
    total: '',
  })
  const [editErrors, setEditErrors] = useState<SubjectFormErrors>({})

  const enriched = subjects.map((subject) => ({
    subject,
    prediction: predictAttendanceRisk(subject, minPercent),
  }))

  const chartData = enriched.map(({ subject, prediction }) => ({
    code: subject.code,
    percentage: prediction.percentage,
    color: BAR_COLORS[prediction.riskLevel],
  }))

  function handleMinPercentChange(rawValue: string) {
    setMinPercentInput(rawValue)
    const parsed = Number(rawValue)
    if (rawValue.trim() === '' || !Number.isFinite(parsed) || parsed < 50 || parsed > 100) {
      setMinPercentError('Minimum percentage must be between 50 and 100.')
      return
    }
    setMinPercentError(null)
    setMinPercent(parsed)
  }

  function handleAddSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const validationErrors = validateSubjectForm(addValues)
    setAddErrors(validationErrors)
    if (Object.keys(validationErrors).length > 0) return

    onAddSubject({
      code: addValues.code.trim().toUpperCase(),
      name: addValues.name.trim(),
      attended: Number(addValues.attended),
      total: Number(addValues.total),
      targetPercentage: minPercent,
      credits: 3,
    })

    setAddValues({
      code: '',
      name: '',
      attended: '10',
      total: '12',
    })
    setAddErrors({})
  }

  function startEditing(subject: SubjectAttendance) {
    setEditingId(subject.id)
    setEditValues({
      code: subject.code,
      name: subject.name,
      attended: String(subject.attended),
      total: String(subject.total),
    })
    setEditErrors({})
  }

  function handleEditSubmit(event: FormEvent<HTMLFormElement>, subjectId: string) {
    event.preventDefault()
    const validationErrors = validateSubjectForm(editValues)
    setEditErrors(validationErrors)
    if (Object.keys(validationErrors).length > 0) return

    onUpdateSubject(subjectId, {
      code: editValues.code.trim().toUpperCase(),
      name: editValues.name.trim(),
      attended: Number(editValues.attended),
      total: Number(editValues.total),
      targetPercentage: minPercent,
    })

    setEditingId(null)
    setEditErrors({})
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Attendance Risk Predictor
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Log classes and instantly see how many lectures you can safely skip or must attend to
            stay above {minPercent}%.
          </p>
        </div>

        <div className="flex flex-wrap items-start gap-3">
          <div className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 shadow-xs">
            <label
              htmlFor="min-percent-setting"
              className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500"
            >
              Minimum % (50–100)
            </label>
            <div className="mt-1 flex items-center gap-1.5">
              <input
                id="min-percent-setting"
                type="number"
                min={50}
                max={100}
                value={minPercentInput}
                onChange={(e) => handleMinPercentChange(e.target.value)}
                className="w-20 rounded-md border border-slate-200 px-2 py-1 text-sm font-semibold text-slate-900 focus:border-indigo-500 focus:outline-none"
              />
              <span className="text-sm font-semibold text-slate-500">%</span>
            </div>
            {minPercentError && (
              <p role="alert" className="mt-1 text-xs text-rose-600">
                {minPercentError}
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={onResetSubjects}
            className="rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-xs transition hover:bg-slate-50"
          >
            Reset to sample data
          </button>
        </div>
      </div>

      {/* Chart */}
      <section className="min-w-0 rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
        <h2 className="text-base font-semibold text-slate-900">
          Subject Attendance vs {minPercent}% Target
        </h2>
        <div className="mt-4 h-64 w-full min-w-0">
          <ResponsiveContainer width="100%" height="100%" minWidth={200}>
            <BarChart data={chartData} margin={{ top: 10, right: 16, left: -16, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="code" tick={{ fontSize: 12, fill: '#475569' }} />
              <YAxis domain={[0, 100]} tick={{ fontSize: 12, fill: '#475569' }} />
              <Tooltip />
              <ReferenceLine
                y={minPercent}
                stroke="#ef4444"
                strokeDasharray="4 4"
                label={`${minPercent}% Min`}
              />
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
      {enriched.length === 0 ? (
        <section className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center">
          <p className="text-sm font-medium text-slate-700">
            No subjects tracked yet. Add your first subject below or reset to sample data.
          </p>
        </section>
      ) : (
        <section className="grid gap-4 md:grid-cols-2">
          {enriched.map(({ subject, prediction }) => {
            const isEditing = editingId === subject.id
            const barColor = BAR_COLORS[prediction.riskLevel]

            return (
              <div
                key={subject.id}
                className="min-w-0 flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-xs"
              >
              {isEditing ? (
                <form
                  noValidate
                  onSubmit={(e) => handleEditSubmit(e, subject.id)}
                  className="space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-semibold text-slate-900">Edit Subject</h3>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingId(null)
                        setEditErrors({})
                      }}
                      className="text-xs font-medium text-slate-500 hover:text-slate-700"
                    >
                      Cancel
                    </button>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor={`edit-code-${subject.id}`}
                        className="mb-1 block text-xs font-medium text-slate-600"
                      >
                        Subject Code
                      </label>
                      <input
                        id={`edit-code-${subject.id}`}
                        type="text"
                        maxLength={MAX_CODE_LENGTH}
                        value={editValues.code}
                        onChange={(e) =>
                          setEditValues((prev) => ({ ...prev, code: e.target.value }))
                        }
                        className="w-full rounded-lg border border-slate-200 px-3 py-1.5 text-sm focus:border-indigo-500 focus:outline-none"
                      />
                      {editErrors.code && (
                        <p role="alert" className="mt-1 text-xs text-rose-600">
                          {editErrors.code}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor={`edit-name-${subject.id}`}
                        className="mb-1 block text-xs font-medium text-slate-600"
                      >
                        Subject Name
                      </label>
                      <input
                        id={`edit-name-${subject.id}`}
                        type="text"
                        maxLength={MAX_NAME_LENGTH}
                        value={editValues.name}
                        onChange={(e) =>
                          setEditValues((prev) => ({ ...prev, name: e.target.value }))
                        }
                        className="w-full rounded-lg border border-slate-200 px-3 py-1.5 text-sm focus:border-indigo-500 focus:outline-none"
                      />
                      {editErrors.name && (
                        <p role="alert" className="mt-1 text-xs text-rose-600">
                          {editErrors.name}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor={`edit-attended-${subject.id}`}
                        className="mb-1 block text-xs font-medium text-slate-600"
                      >
                        Attended Classes
                      </label>
                      <input
                        id={`edit-attended-${subject.id}`}
                        type="number"
                        value={editValues.attended}
                        onChange={(e) =>
                          setEditValues((prev) => ({ ...prev, attended: e.target.value }))
                        }
                        className="w-full rounded-lg border border-slate-200 px-3 py-1.5 text-sm focus:border-indigo-500 focus:outline-none"
                      />
                      {editErrors.attended && (
                        <p role="alert" className="mt-1 text-xs text-rose-600">
                          {editErrors.attended}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor={`edit-total-${subject.id}`}
                        className="mb-1 block text-xs font-medium text-slate-600"
                      >
                        Total Classes
                      </label>
                      <input
                        id={`edit-total-${subject.id}`}
                        type="number"
                        value={editValues.total}
                        onChange={(e) =>
                          setEditValues((prev) => ({ ...prev, total: e.target.value }))
                        }
                        className="w-full rounded-lg border border-slate-200 px-3 py-1.5 text-sm focus:border-indigo-500 focus:outline-none"
                      />
                      {editErrors.total && (
                        <p role="alert" className="mt-1 text-xs text-rose-600">
                          {editErrors.total}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex justify-end gap-2 pt-1">
                    <button
                      type="submit"
                      className="rounded-lg bg-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-indigo-700"
                    >
                      Save Changes
                    </button>
                  </div>
                </form>
              ) : (
                <>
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
                      <RiskBadge level={prediction.riskLevel} />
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
                          backgroundColor: barColor,
                        }}
                      />
                    </div>

                    <p className="mt-3 text-xs font-medium text-slate-700">
                      {subject.total === 0
                        ? 'No classes recorded yet — You can skip 0 more classes.'
                        : prediction.classesNeeded > 0
                          ? `Attend the next ${prediction.classesNeeded} class${
                              prediction.classesNeeded === 1 ? '' : 'es'
                            } to reach ${minPercent}%`
                          : `You can skip ${prediction.safeToSkip} more class${
                              prediction.safeToSkip === 1 ? '' : 'es'
                            }`}
                    </p>
                  </div>

                  <div className="mt-4 flex flex-wrap gap-2 border-t border-slate-100 pt-4">
                    <button
                      type="button"
                      onClick={() => onRecordAttendance(subject.id, true)}
                      className="min-w-[84px] flex-1 rounded-lg bg-emerald-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-emerald-700"
                    >
                      + Present
                    </button>
                    <button
                      type="button"
                      onClick={() => onRecordAttendance(subject.id, false)}
                      className="min-w-[84px] flex-1 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-800 transition hover:bg-rose-100"
                    >
                      + Absent
                    </button>
                    <button
                      type="button"
                      onClick={() => startEditing(subject)}
                      aria-label={`Edit ${subject.name}`}
                      className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteSubject(subject.id)}
                      aria-label={`Delete ${subject.name}`}
                      className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:border-rose-300 hover:bg-rose-50 hover:text-rose-800"
                    >
                      Delete
                    </button>
                  </div>
                </>
              )}
            </div>
          )
        })}
        </section>
      )}

      {/* Add Subject Form */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
        <h2 className="text-base font-semibold text-slate-900">Add Subject</h2>
        <form noValidate onSubmit={handleAddSubmit} className="mt-3 grid gap-3 sm:grid-cols-5">
          <div>
            <label
              htmlFor="add-subject-code"
              className="mb-1 block text-xs font-medium text-slate-700"
            >
              Subject code
            </label>
            <input
              id="add-subject-code"
              type="text"
              maxLength={MAX_CODE_LENGTH}
              placeholder="Code (e.g. CS401)"
              value={addValues.code}
              onChange={(e) => setAddValues((prev) => ({ ...prev, code: e.target.value }))}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
            />
            {addErrors.code && (
              <p role="alert" className="mt-1 text-xs text-rose-700">
                {addErrors.code}
              </p>
            )}
          </div>

          <div className="sm:col-span-2">
            <label
              htmlFor="add-subject-name"
              className="mb-1 block text-xs font-medium text-slate-700"
            >
              Subject name
            </label>
            <input
              id="add-subject-name"
              type="text"
              maxLength={MAX_NAME_LENGTH}
              placeholder="Subject Name"
              value={addValues.name}
              onChange={(e) => setAddValues((prev) => ({ ...prev, name: e.target.value }))}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
            />
            {addErrors.name && (
              <p role="alert" className="mt-1 text-xs text-rose-700">
                {addErrors.name}
              </p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label
                htmlFor="add-subject-attended"
                className="mb-1 block text-xs font-medium text-slate-700"
              >
                Attended classes
              </label>
              <input
                id="add-subject-attended"
                type="number"
                placeholder="Attended"
                value={addValues.attended}
                onChange={(e) =>
                  setAddValues((prev) => ({ ...prev, attended: e.target.value }))
                }
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
              />
              {addErrors.attended && (
                <p role="alert" className="mt-1 text-xs text-rose-700">
                  {addErrors.attended}
                </p>
              )}
            </div>
            <div>
              <label
                htmlFor="add-subject-total"
                className="mb-1 block text-xs font-medium text-slate-700"
              >
                Total classes
              </label>
              <input
                id="add-subject-total"
                type="number"
                placeholder="Total"
                value={addValues.total}
                onChange={(e) =>
                  setAddValues((prev) => ({ ...prev, total: e.target.value }))
                }
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
              />
              {addErrors.total && (
                <p role="alert" className="mt-1 text-xs text-rose-700">
                  {addErrors.total}
                </p>
              )}
            </div>
          </div>

          <div className="flex items-end">
            <button
              type="submit"
              className="w-full rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-700"
            >
              Add Subject
            </button>
          </div>
        </form>
      </section>
    </div>
  )
}
