import { useState, type FormEvent } from 'react'
import {
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
} from 'recharts'
import type {
  ApplicationStatus,
  PlacementApplication,
  PlacementSkill,
  SkillCategory,
} from '../types'
import {
  SKILL_CATEGORIES,
  categoryBreakdown,
  getSkillProgressPercentage,
  skillGaps,
  weeklyPlan,
} from '../utils/placement'
import {
  MAX_COMPANY_LENGTH,
  MAX_NAME_LENGTH,
  MAX_ROLE_LENGTH,
  isValidIsoDate,
} from '../utils/validation'

interface PlacementProps {
  skills: PlacementSkill[]
  applications: PlacementApplication[]
  readinessPercentage: number
  onAddSkill: (skill: Omit<PlacementSkill, 'id'>) => void
  onUpdateSkill: (
    skillId: string,
    updates: Partial<Omit<PlacementSkill, 'id'>>,
  ) => void
  onDeleteSkill: (skillId: string) => void
  onResetSkills: () => void
  onUpdateApplicationStatus: (appId: string, status: ApplicationStatus) => void
  onAddApplication: (app: Omit<PlacementApplication, 'id'>) => void
  onDeleteApplication: (appId: string) => void
  onResetApplications: () => void
}

interface SkillFormValues {
  name: string
  category: SkillCategory
  currentLevel: number
  targetLevel: number
  weight: number
}

interface SkillFormErrors {
  name?: string
  currentLevel?: string
  targetLevel?: string
  weight?: string
}

interface ApplicationFormErrors {
  company?: string
  role?: string
  deadline?: string
}

function validateSkillForm(values: SkillFormValues): SkillFormErrors {
  const errors: SkillFormErrors = {}
  const trimmedName = values.name.trim()

  if (!trimmedName) {
    errors.name = 'Skill name is required.'
  } else if (trimmedName.length > MAX_NAME_LENGTH) {
    errors.name = `Skill name must be at most ${MAX_NAME_LENGTH} characters.`
  }

  if (
    !Number.isFinite(values.currentLevel) ||
    values.currentLevel < 0 ||
    values.currentLevel > 5
  ) {
    errors.currentLevel = 'Current level must be between 0 and 5.'
  }

  if (
    !Number.isFinite(values.targetLevel) ||
    values.targetLevel < 1 ||
    values.targetLevel > 5
  ) {
    errors.targetLevel = 'Target level must be between 1 and 5.'
  }

  if (!Number.isFinite(values.weight) || values.weight < 1 || values.weight > 5) {
    errors.weight = 'Weight must be between 1 and 5.'
  }

  return errors
}

function validateApplicationForm(values: {
  company: string
  role: string
  deadline: string
}): ApplicationFormErrors {
  const errors: ApplicationFormErrors = {}
  const trimmedCompany = values.company.trim()
  const trimmedRole = values.role.trim()
  const trimmedDeadline = values.deadline.trim()

  if (!trimmedCompany) {
    errors.company = 'Company is required.'
  } else if (trimmedCompany.length > MAX_COMPANY_LENGTH) {
    errors.company = `Company must be at most ${MAX_COMPANY_LENGTH} characters.`
  }

  if (!trimmedRole) {
    errors.role = 'Role is required.'
  } else if (trimmedRole.length > MAX_ROLE_LENGTH) {
    errors.role = `Role must be at most ${MAX_ROLE_LENGTH} characters.`
  }

  if (!trimmedDeadline || !isValidIsoDate(trimmedDeadline)) {
    errors.deadline = 'Enter a valid application deadline.'
  }

  return errors
}

export function Placement({
  skills,
  applications,
  readinessPercentage,
  onAddSkill,
  onUpdateSkill,
  onDeleteSkill,
  onResetSkills,
  onUpdateApplicationStatus,
  onAddApplication,
  onDeleteApplication,
  onResetApplications,
}: PlacementProps) {
  // Hours per week setting
  const [hoursPerWeek, setHoursPerWeek] = useState(10)
  const [hoursInput, setHoursInput] = useState('10')
  const [hoursError, setHoursError] = useState<string | null>(null)

  // Add skill form state
  const [addValues, setAddValues] = useState<SkillFormValues>({
    name: '',
    category: 'DSA',
    currentLevel: 2,
    targetLevel: 4,
    weight: 3,
  })
  const [addErrors, setAddErrors] = useState<SkillFormErrors>({})

  // Edit skill inline state
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editValues, setEditValues] = useState<SkillFormValues>({
    name: '',
    category: 'DSA',
    currentLevel: 2,
    targetLevel: 4,
    weight: 3,
  })
  const [editErrors, setEditErrors] = useState<SkillFormErrors>({})

  // Application form state
  const [company, setCompany] = useState('')
  const [role, setRole] = useState('')
  const [deadline, setDeadline] = useState('2026-12-28')
  const [appErrors, setAppErrors] = useState<ApplicationFormErrors>({})

  const radarData = categoryBreakdown(skills)
  const gaps = skillGaps(skills)
  const plan = weeklyPlan(skills, hoursPerWeek)

  function handleHoursChange(rawValue: string) {
    setHoursInput(rawValue)
    const parsed = Number(rawValue)
    if (rawValue.trim() === '' || !Number.isFinite(parsed) || parsed <= 0 || parsed > 80) {
      setHoursError('Hours per week must be between 0.5 and 80.')
      return
    }
    setHoursError(null)
    setHoursPerWeek(parsed)
  }

  function handleAddSkillSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const validationErrors = validateSkillForm(addValues)
    setAddErrors(validationErrors)
    if (Object.keys(validationErrors).length > 0) return

    onAddSkill({
      name: addValues.name.trim(),
      category: addValues.category,
      currentLevel: addValues.currentLevel,
      targetLevel: addValues.targetLevel,
      weight: addValues.weight,
    })

    setAddValues({
      name: '',
      category: 'DSA',
      currentLevel: 2,
      targetLevel: 4,
      weight: 3,
    })
    setAddErrors({})
  }

  function startEditingSkill(skill: PlacementSkill) {
    setEditingId(skill.id)
    setEditValues({
      name: skill.name,
      category: skill.category,
      currentLevel: skill.currentLevel,
      targetLevel: skill.targetLevel,
      weight: skill.weight,
    })
    setEditErrors({})
  }

  function handleEditSkillSubmit(event: FormEvent<HTMLFormElement>, skillId: string) {
    event.preventDefault()
    const validationErrors = validateSkillForm(editValues)
    setEditErrors(validationErrors)
    if (Object.keys(validationErrors).length > 0) return

    onUpdateSkill(skillId, {
      name: editValues.name.trim(),
      category: editValues.category,
      currentLevel: editValues.currentLevel,
      targetLevel: editValues.targetLevel,
      weight: editValues.weight,
    })

    setEditingId(null)
    setEditErrors({})
  }

  function handleAddApp(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const validationErrors = validateApplicationForm({ company, role, deadline })
    setAppErrors(validationErrors)
    if (Object.keys(validationErrors).length > 0) return

    onAddApplication({
      company: company.trim(),
      role: role.trim(),
      status: 'applied',
      deadline: deadline.trim(),
    })

    setCompany('')
    setRole('')
    setAppErrors({})
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Placement Readiness Tracker
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Track category readiness, prioritize skill gaps, plan weekly prep hours, and manage
            your application pipeline.
          </p>
        </div>

        <div className="flex flex-wrap items-start gap-3">
          <div className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 shadow-xs">
            <label
              htmlFor="hours-per-week"
              className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500"
            >
              Hours per week
            </label>
            <div className="mt-1 flex items-center gap-1.5">
              <input
                id="hours-per-week"
                type="number"
                step="0.5"
                min="0.5"
                max="80"
                value={hoursInput}
                onChange={(e) => handleHoursChange(e.target.value)}
                className="w-20 rounded-md border border-slate-200 px-2 py-1 text-sm font-semibold text-slate-900 focus:border-emerald-500 focus:outline-none"
              />
              <span className="text-xs font-medium text-slate-500">hrs/wk</span>
            </div>
            {hoursError && (
              <p role="alert" className="mt-1 text-xs text-rose-600">
                {hoursError}
              </p>
            )}
          </div>

          <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm font-bold text-emerald-800">
            Overall Readiness: {readinessPercentage}%
          </div>
        </div>
      </div>

      {/* Radar Chart + Skill Gaps + Weekly Plan */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Category Readiness Radar Chart */}
        <section className="min-w-0 rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <h2 className="text-base font-semibold text-slate-900">Category Readiness</h2>
          <p className="text-xs text-slate-600">Average weighted readiness (%) across 5 pillars</p>
          <div className="mt-2 h-64 w-full min-w-0">
            <ResponsiveContainer width="100%" height="100%" minWidth={200}>
              <RadarChart data={radarData} outerRadius="72%">
                <PolarGrid stroke="#e2e8f0" />
                <PolarAngleAxis
                  dataKey="category"
                  tick={{ fontSize: 11, fill: '#475569' }}
                />
                <PolarRadiusAxis
                  angle={90}
                  domain={[0, 100]}
                  tick={{ fontSize: 10, fill: '#94a3b8' }}
                />
                <Tooltip />
                <Radar
                  name="Readiness %"
                  dataKey="readiness"
                  stroke="#10b981"
                  fill="#10b981"
                  fillOpacity={0.3}
                />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </section>

        {/* Skill Gaps */}
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <h2 className="text-base font-semibold text-slate-900">Top Skill Gaps</h2>
          <p className="text-xs text-slate-500">
            Sorted by largest gap (target minus current level)
          </p>
          <div className="mt-4 space-y-2.5">
            {gaps.length === 0 ? (
              <div className="rounded-lg bg-emerald-50 p-3 text-xs text-emerald-800">
                All tracked skills have reached their target levels!
              </div>
            ) : (
              gaps.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
                >
                  <div>
                    <p className="font-semibold text-slate-900">{item.name}</p>
                    <p className="text-[11px] text-slate-500">
                      {item.category} · Level {item.currentLevel}/{item.targetLevel} · Weight{' '}
                      {item.weight}
                    </p>
                  </div>
                  <span className="rounded-full bg-amber-100 px-2.5 py-0.5 font-bold text-amber-800">
                    -{item.gap} lvl
                  </span>
                </div>
              ))
            )}
          </div>
        </section>

        {/* Suggested Weekly Plan */}
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-semibold text-slate-900">Suggested Weekly Plan</h2>
              <p className="text-xs text-slate-500">
                {plan.totalAllocatedHours}h allocated across top gaps
              </p>
            </div>
          </div>
          <div className="mt-4 space-y-2.5">
            {plan.items.length === 0 ? (
              <div className="rounded-lg bg-slate-50 p-3 text-xs text-slate-500">
                No pending skill gaps to schedule.
              </div>
            ) : (
              plan.items.map((item) => (
                <div
                  key={item.skillId}
                  className="flex items-center justify-between rounded-lg border border-emerald-100 bg-emerald-50/50 px-3 py-2 text-xs"
                >
                  <div>
                    <p className="font-semibold text-slate-900">{item.name}</p>
                    <p className="text-[11px] text-slate-500">
                      {item.category} · Gap {item.gap}
                    </p>
                  </div>
                  <span className="rounded-full bg-emerald-600 px-2.5 py-0.5 font-bold text-white">
                    {item.hours}h / wk
                  </span>
                </div>
              ))
            )}
          </div>
        </section>
      </div>

      {/* Skills CRUD + Sliders */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-semibold text-slate-900">Skill Milestones & Levels</h2>
          <button
            type="button"
            onClick={onResetSkills}
            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-600 transition hover:bg-slate-50"
          >
            Reset skills
          </button>
        </div>

        <div className="mt-4 grid gap-4 md:grid-cols-2">
          {skills.length === 0 && (
            <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-6 text-center text-sm text-slate-600 md:col-span-2">
              No skills added yet. Use the form below to add your first placement skill.
            </div>
          )}
          {skills.map((skill) => {
            const pct = getSkillProgressPercentage(skill)
            const isEditing = editingId === skill.id

            return (
              <div
                key={skill.id}
                className="rounded-xl border border-slate-200 bg-slate-50/50 p-4"
              >
                {isEditing ? (
                  <form
                    noValidate
                    onSubmit={(e) => handleEditSkillSubmit(e, skill.id)}
                    className="space-y-3"
                  >
                    <div className="flex items-center justify-between">
                      <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700">
                        Edit Skill
                      </h3>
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
                          htmlFor={`edit-skill-name-${skill.id}`}
                          className="mb-1 block text-xs font-medium text-slate-600"
                        >
                          Skill Name
                        </label>
                        <input
                          id={`edit-skill-name-${skill.id}`}
                          type="text"
                          maxLength={MAX_NAME_LENGTH}
                          value={editValues.name}
                          onChange={(e) =>
                            setEditValues((prev) => ({ ...prev, name: e.target.value }))
                          }
                          className="w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm focus:border-emerald-500 focus:outline-none"
                        />
                        {editErrors.name && (
                          <p role="alert" className="mt-1 text-xs text-rose-600">
                            {editErrors.name}
                          </p>
                        )}
                      </div>

                      <div>
                        <label
                          htmlFor={`edit-skill-cat-${skill.id}`}
                          className="mb-1 block text-xs font-medium text-slate-600"
                        >
                          Category
                        </label>
                        <select
                          id={`edit-skill-cat-${skill.id}`}
                          value={editValues.category}
                          onChange={(e) =>
                            setEditValues((prev) => ({
                              ...prev,
                              category: e.target.value as SkillCategory,
                            }))
                          }
                          className="w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm focus:border-emerald-500 focus:outline-none"
                        >
                          {SKILL_CATEGORIES.map((cat) => (
                            <option key={cat} value={cat}>
                              {cat}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="grid gap-3 sm:grid-cols-3">
                      <div>
                        <label
                          htmlFor={`edit-skill-current-${skill.id}`}
                          className="flex justify-between text-xs font-medium text-slate-600"
                        >
                          <span>Current</span>
                          <span className="font-bold text-slate-900">
                            {editValues.currentLevel}/5
                          </span>
                        </label>
                        <input
                          id={`edit-skill-current-${skill.id}`}
                          type="range"
                          min={0}
                          max={5}
                          step={1}
                          value={editValues.currentLevel}
                          onChange={(e) =>
                            setEditValues((prev) => ({
                              ...prev,
                              currentLevel: Number(e.target.value),
                            }))
                          }
                          className="mt-1 w-full accent-emerald-600"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor={`edit-skill-target-${skill.id}`}
                          className="flex justify-between text-xs font-medium text-slate-600"
                        >
                          <span>Target</span>
                          <span className="font-bold text-slate-900">
                            {editValues.targetLevel}/5
                          </span>
                        </label>
                        <input
                          id={`edit-skill-target-${skill.id}`}
                          type="range"
                          min={1}
                          max={5}
                          step={1}
                          value={editValues.targetLevel}
                          onChange={(e) =>
                            setEditValues((prev) => ({
                              ...prev,
                              targetLevel: Number(e.target.value),
                            }))
                          }
                          className="mt-1 w-full accent-emerald-600"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor={`edit-skill-weight-${skill.id}`}
                          className="flex justify-between text-xs font-medium text-slate-600"
                        >
                          <span>Weight</span>
                          <span className="font-bold text-slate-900">
                            {editValues.weight}/5
                          </span>
                        </label>
                        <input
                          id={`edit-skill-weight-${skill.id}`}
                          type="range"
                          min={1}
                          max={5}
                          step={1}
                          value={editValues.weight}
                          onChange={(e) =>
                            setEditValues((prev) => ({
                              ...prev,
                              weight: Number(e.target.value),
                            }))
                          }
                          className="mt-1 w-full accent-emerald-600"
                        />
                      </div>
                    </div>

                    <div className="flex justify-end">
                      <button
                        type="submit"
                        className="rounded-lg bg-emerald-600 px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-emerald-700"
                      >
                        Save Skill
                      </button>
                    </div>
                  </form>
                ) : (
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="rounded bg-emerald-100 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-emerald-800">
                          {skill.category}
                        </span>
                        <h3 className="mt-1 text-sm font-semibold text-slate-900">
                          {skill.name}
                        </h3>
                        <p className="text-xs text-slate-500">
                          Level {skill.currentLevel} / {skill.targetLevel} · Weight{' '}
                          {skill.weight}/5 · {pct}% ready
                        </p>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => startEditingSkill(skill)}
                          aria-label={`Edit ${skill.name}`}
                          className="rounded border border-slate-200 bg-white px-2 py-1 text-xs font-medium text-slate-600 hover:bg-slate-100"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteSkill(skill.id)}
                          aria-label={`Delete ${skill.name}`}
                          className="rounded border border-slate-200 bg-white px-2 py-1 text-xs font-medium text-slate-500 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700"
                        >
                          Delete
                        </button>
                      </div>
                    </div>

                    <div>
                      <div className="flex items-center justify-between text-[11px] text-slate-500">
                        <span>Quick Level Adjust</span>
                        <span className="font-semibold text-slate-700">
                          {skill.currentLevel} / 5
                        </span>
                      </div>
                      <input
                        type="range"
                        min={0}
                        max={5}
                        step={1}
                        aria-label={`Current level for ${skill.name}`}
                        value={skill.currentLevel}
                        onChange={(e) =>
                          onUpdateSkill(skill.id, {
                            currentLevel: Number(e.target.value),
                          })
                        }
                        className="mt-1 w-full accent-emerald-600"
                      />
                    </div>

                    <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200">
                      <div
                        className="h-full rounded-full bg-emerald-500 transition-all"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                )}
              </div>
            )
          })}
        </div>

        {/* Add Skill Form */}
        <form
          noValidate
          onSubmit={handleAddSkillSubmit}
          className="mt-6 border-t border-slate-200 pt-5"
        >
          <h3 className="text-sm font-semibold text-slate-900">Add Skill</h3>
          <div className="mt-3 grid gap-4 sm:grid-cols-6">
            <div className="sm:col-span-2">
              <label htmlFor="new-skill-name" className="mb-1 block text-xs font-medium text-slate-600">
                Skill Name
              </label>
              <input
                id="new-skill-name"
                type="text"
                maxLength={MAX_NAME_LENGTH}
                placeholder="e.g. Dynamic Programming"
                value={addValues.name}
                onChange={(e) => setAddValues((prev) => ({ ...prev, name: e.target.value }))}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none"
              />
              {addErrors.name && (
                <p role="alert" className="mt-1 text-xs text-rose-600">
                  {addErrors.name}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="new-skill-category"
                className="mb-1 block text-xs font-medium text-slate-600"
              >
                Category
              </label>
              <select
                id="new-skill-category"
                value={addValues.category}
                onChange={(e) =>
                  setAddValues((prev) => ({
                    ...prev,
                    category: e.target.value as SkillCategory,
                  }))
                }
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none"
              >
                {SKILL_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="new-skill-current"
                className="flex justify-between text-xs font-medium text-slate-600"
              >
                <span>Current Level</span>
                <span className="font-bold text-slate-900">{addValues.currentLevel}/5</span>
              </label>
              <input
                id="new-skill-current"
                type="range"
                min={0}
                max={5}
                step={1}
                value={addValues.currentLevel}
                onChange={(e) =>
                  setAddValues((prev) => ({
                    ...prev,
                    currentLevel: Number(e.target.value),
                  }))
                }
                className="mt-2 w-full accent-emerald-600"
              />
              {addErrors.currentLevel && (
                <p role="alert" className="mt-1 text-xs text-rose-600">
                  {addErrors.currentLevel}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="new-skill-target"
                className="flex justify-between text-xs font-medium text-slate-600"
              >
                <span>Target Level</span>
                <span className="font-bold text-slate-900">{addValues.targetLevel}/5</span>
              </label>
              <input
                id="new-skill-target"
                type="range"
                min={1}
                max={5}
                step={1}
                value={addValues.targetLevel}
                onChange={(e) =>
                  setAddValues((prev) => ({
                    ...prev,
                    targetLevel: Number(e.target.value),
                  }))
                }
                className="mt-2 w-full accent-emerald-600"
              />
              {addErrors.targetLevel && (
                <p role="alert" className="mt-1 text-xs text-rose-600">
                  {addErrors.targetLevel}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="new-skill-weight"
                className="flex justify-between text-xs font-medium text-slate-600"
              >
                <span>Weight</span>
                <span className="font-bold text-slate-900">{addValues.weight}/5</span>
              </label>
              <input
                id="new-skill-weight"
                type="range"
                min={1}
                max={5}
                step={1}
                value={addValues.weight}
                onChange={(e) =>
                  setAddValues((prev) => ({
                    ...prev,
                    weight: Number(e.target.value),
                  }))
                }
                className="mt-2 w-full accent-emerald-600"
              />
              {addErrors.weight && (
                <p role="alert" className="mt-1 text-xs text-rose-600">
                  {addErrors.weight}
                </p>
              )}
            </div>
          </div>

          <div className="mt-3 flex justify-end">
            <button
              type="submit"
              className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-emerald-700"
            >
              Add Skill
            </button>
          </div>
        </form>
      </section>

      {/* Application Pipeline */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-base font-semibold text-slate-900">Application Pipeline</h2>
          <button
            type="button"
            onClick={onResetApplications}
            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-600 transition hover:bg-slate-50"
          >
            Reset applications
          </button>
        </div>

        <form noValidate onSubmit={handleAddApp} className="mt-3 grid gap-3 sm:grid-cols-4">
          <div>
            <label htmlFor="app-company" className="mb-1 block text-xs font-medium text-slate-700">
              Company
            </label>
            <input
              id="app-company"
              type="text"
              maxLength={MAX_COMPANY_LENGTH}
              placeholder="Company"
              value={company}
              onChange={(e) => setCompany(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
            />
            {appErrors.company && (
              <p role="alert" className="mt-1 text-xs text-rose-700">
                {appErrors.company}
              </p>
            )}
          </div>
          <div>
            <label htmlFor="app-role" className="mb-1 block text-xs font-medium text-slate-700">
              Role
            </label>
            <input
              id="app-role"
              type="text"
              maxLength={MAX_ROLE_LENGTH}
              placeholder="Role (e.g. SDE Intern)"
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
            />
            {appErrors.role && (
              <p role="alert" className="mt-1 text-xs text-rose-700">
                {appErrors.role}
              </p>
            )}
          </div>
          <div>
            <label htmlFor="app-deadline" className="mb-1 block text-xs font-medium text-slate-700">
              Application deadline
            </label>
            <input
              id="app-deadline"
              type="date"
              value={deadline}
              onChange={(e) => setDeadline(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
            />
            {appErrors.deadline && (
              <p role="alert" className="mt-1 text-xs text-rose-700">
                {appErrors.deadline}
              </p>
            )}
          </div>
          <div className="flex items-end">
            <button
              type="submit"
              className="w-full rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-emerald-700"
            >
              Add Application
            </button>
          </div>
        </form>

        {applications.length === 0 ? (
          <div className="mt-4 rounded-xl border border-dashed border-slate-300 bg-slate-50 p-6 text-center text-sm text-slate-600">
            No applications tracked yet. Add an application above to start your pipeline.
          </div>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs uppercase text-slate-600">
                  <th className="py-2 pr-4">Company</th>
                  <th className="py-2 pr-4">Role</th>
                  <th className="py-2 pr-4">Deadline</th>
                  <th className="py-2 pr-4">Stage</th>
                  <th className="py-2 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {applications.map((app) => (
                  <tr key={app.id}>
                    <td className="py-3 pr-4 font-semibold text-slate-900">{app.company}</td>
                    <td className="py-3 pr-4 text-slate-700">{app.role}</td>
                    <td className="py-3 pr-4 text-slate-600">{app.deadline}</td>
                    <td className="py-3 pr-4">
                      <select
                        aria-label={`Stage for ${app.company}`}
                        value={app.status}
                        onChange={(e) =>
                          onUpdateApplicationStatus(
                            app.id,
                            e.target.value as ApplicationStatus,
                          )
                        }
                        className="rounded-lg border border-slate-300 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-800"
                      >
                        <option value="wishlist">Wishlist</option>
                        <option value="applied">Applied</option>
                        <option value="interview">Interview</option>
                        <option value="offer">Offer</option>
                      </select>
                    </td>
                    <td className="py-3 text-right">
                      <button
                        type="button"
                        onClick={() => onDeleteApplication(app.id)}
                        aria-label={`Delete ${app.company}`}
                        className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 transition hover:border-rose-300 hover:bg-rose-50 hover:text-rose-800"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  )
}
