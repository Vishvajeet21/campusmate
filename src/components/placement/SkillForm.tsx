import { useState, type FormEvent } from 'react'
import type { PlacementSkill, SkillCategory } from '../../types'
import { SKILL_CATEGORIES } from '../../utils/placement'
import { MAX_NAME_LENGTH } from '../../utils/validation'

export interface SkillFormValues {
  name: string
  category: SkillCategory
  currentLevel: number
  targetLevel: number
  weight: number
}

export interface SkillFormErrors {
  name?: string
  currentLevel?: string
  targetLevel?: string
  weight?: string
}

export function validateSkillForm(values: SkillFormValues): SkillFormErrors {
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

interface SkillFormProps {
  onAddSkill: (skill: Omit<PlacementSkill, 'id'>) => void
}

export function SkillForm({ onAddSkill }: SkillFormProps) {
  const [addValues, setAddValues] = useState<SkillFormValues>({
    name: '',
    category: 'DSA',
    currentLevel: 2,
    targetLevel: 4,
    weight: 3,
  })
  const [addErrors, setAddErrors] = useState<SkillFormErrors>({})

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

  return (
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
  )
}
