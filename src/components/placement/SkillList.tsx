import { useState, type FormEvent, type ReactNode } from 'react'
import type { PlacementSkill, SkillCategory } from '../../types'
import { SKILL_CATEGORIES, getSkillProgressPercentage } from '../../utils/placement'
import { MAX_NAME_LENGTH } from '../../utils/validation'
import {
  validateSkillForm,
  type SkillFormErrors,
  type SkillFormValues,
} from './SkillForm'

interface SkillListProps {
  skills: PlacementSkill[]
  onUpdateSkill: (
    skillId: string,
    updates: Partial<Omit<PlacementSkill, 'id'>>,
  ) => void
  onDeleteSkill: (skillId: string) => void
  onResetSkills: () => void
  children?: ReactNode
}

export function SkillList({
  skills,
  onUpdateSkill,
  onDeleteSkill,
  onResetSkills,
  children,
}: SkillListProps) {
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editValues, setEditValues] = useState<SkillFormValues>({
    name: '',
    category: 'DSA',
    currentLevel: 2,
    targetLevel: 4,
    weight: 3,
  })
  const [editErrors, setEditErrors] = useState<SkillFormErrors>({})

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

  return (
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

      {children}
    </section>
  )
}
