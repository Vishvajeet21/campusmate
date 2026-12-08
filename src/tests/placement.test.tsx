import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it } from 'vitest'
import App from '../App'
import type { PlacementSkill } from '../types'
import {
  categoryBreakdown,
  readinessScore,
  skillGaps,
  weeklyPlan,
} from '../utils/placement'

function makeSkill(overrides: Partial<PlacementSkill> = {}): PlacementSkill {
  return {
    id: 'sk-1',
    name: 'Trees & Graphs',
    category: 'DSA',
    currentLevel: 2,
    targetLevel: 4,
    weight: 3,
    ...overrides,
  }
}

describe('readinessScore', () => {
  it('returns 0 for empty skill list', () => {
    expect(readinessScore([])).toBe(0)
  })

  it('computes weighted average for a single skill and multiple skills', () => {
    expect(
      readinessScore([makeSkill({ currentLevel: 3, targetLevel: 4, weight: 5 })]),
    ).toBe(75)

    // Weighted: skill1 (4/4 = 1.0, weight 1), skill2 (2/4 = 0.5, weight 3) => (1 + 1.5)/4 = 62.5 => 63
    const skills = [
      makeSkill({ id: '1', currentLevel: 4, targetLevel: 4, weight: 1 }),
      makeSkill({ id: '2', currentLevel: 2, targetLevel: 4, weight: 3 }),
    ]
    expect(readinessScore(skills)).toBe(63)
  })

  it('returns 100 when all skills are at or above target', () => {
    expect(
      readinessScore([
        makeSkill({ id: '1', currentLevel: 4, targetLevel: 4 }),
        makeSkill({ id: '2', currentLevel: 5, targetLevel: 4 }),
      ]),
    ).toBe(100)
  })
})

describe('skillGaps', () => {
  it('returns empty list when empty or all skills reached target', () => {
    expect(skillGaps([])).toEqual([])
    expect(
      skillGaps([
        makeSkill({ id: '1', currentLevel: 4, targetLevel: 4 }),
        makeSkill({ id: '2', currentLevel: 5, targetLevel: 4 }),
      ]),
    ).toEqual([])
  })

  it('sorts skills by biggest gap descending and ignores satisfied skills', () => {
    const gaps = skillGaps([
      makeSkill({ id: 'small', name: 'Small Gap', currentLevel: 3, targetLevel: 4 }),
      makeSkill({ id: 'done', name: 'At Target', currentLevel: 5, targetLevel: 5 }),
      makeSkill({ id: 'big', name: 'Big Gap', currentLevel: 1, targetLevel: 5 }),
    ])

    expect(gaps.map((g) => g.id)).toEqual(['big', 'small'])
    expect(gaps[0].gap).toBe(4)
    expect(gaps[1].gap).toBe(1)
  })
})

describe('weeklyPlan', () => {
  it('returns empty items for empty skills or when all skills are at target', () => {
    expect(weeklyPlan([], 10)).toEqual({
      hoursPerWeek: 10,
      totalAllocatedHours: 0,
      items: [],
    })
    expect(
      weeklyPlan([makeSkill({ currentLevel: 5, targetLevel: 5 })], 10).items,
    ).toEqual([])
  })

  it('gives all hours to a single skill with a gap and distributes proportionally rounded to 0.5h', () => {
    const single = weeklyPlan([makeSkill({ currentLevel: 2, targetLevel: 5 })], 10)
    expect(single.totalAllocatedHours).toBe(10)
    expect(single.items[0].hours).toBe(10)

    const multi = weeklyPlan(
      [
        makeSkill({ id: 'a', name: 'A', currentLevel: 1, targetLevel: 4 }), // gap 3
        makeSkill({ id: 'b', name: 'B', currentLevel: 3, targetLevel: 4 }), // gap 1
      ],
      10,
    )
    expect(multi.totalAllocatedHours).toBe(10)
    expect(multi.items.find((i) => i.skillId === 'a')?.hours).toBe(7.5)
    expect(multi.items.find((i) => i.skillId === 'b')?.hours).toBe(2.5)
  })
})

describe('categoryBreakdown', () => {
  it('returns 0% readiness for empty skill list and averages per category when populated', () => {
    const empty = categoryBreakdown([])
    expect(empty).toHaveLength(5)
    expect(empty.every((c) => c.readiness === 0 && c.skillCount === 0)).toBe(true)

    const populated = categoryBreakdown([
      makeSkill({ id: '1', category: 'DSA', currentLevel: 2, targetLevel: 4 }), // 50%
      makeSkill({ id: '2', category: 'DSA', currentLevel: 4, targetLevel: 4 }), // 100%
      makeSkill({ id: '3', category: 'Aptitude', currentLevel: 3, targetLevel: 5 }), // 60%
    ])

    expect(populated.find((c) => c.category === 'DSA')?.readiness).toBe(75)
    expect(populated.find((c) => c.category === 'Aptitude')?.readiness).toBe(60)
    expect(populated.find((c) => c.category === 'Projects')?.readiness).toBe(0)
  })
})

describe('Placement page UI and validation', () => {
  beforeEach(() => {
    window.localStorage.clear()
  })

  it('validates add skill form, updates hours per week, edits/deletes skills, and adds applications', async () => {
    const user = userEvent.setup()

    render(
      <MemoryRouter initialEntries={['/placement']}>
        <App />
      </MemoryRouter>,
    )

    expect(screen.getByRole('heading', { name: /Category Readiness/i })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: /Top Skill Gaps/i })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: /Suggested Weekly Plan/i })).toBeInTheDocument()
    expect(screen.getByLabelText(/Hours per week/i)).toHaveValue(10)

    // Validation when submitting empty skill name
    await user.click(screen.getByRole('button', { name: /Add Skill/i }))
    expect(screen.getByText('Skill name is required.')).toBeInTheDocument()

    // Add valid skill
    await user.type(screen.getByLabelText('Skill Name'), 'Dynamic Programming')
    await user.click(screen.getByRole('button', { name: /Add Skill/i }))
    expect(screen.getAllByText('Dynamic Programming').length).toBeGreaterThan(0)

    // Edit and save skill
    await user.click(screen.getByRole('button', { name: /Edit Dynamic Programming/i }))
    await user.click(screen.getByRole('button', { name: /Save Skill/i }))

    // Delete skill
    await user.click(screen.getByRole('button', { name: /Delete Dynamic Programming/i }))

    // Existing application pipeline still works
    await user.type(screen.getByPlaceholderText('Company'), 'Stripe')
    await user.type(screen.getByPlaceholderText(/Role/i), 'SWE Intern')
    await user.click(screen.getByRole('button', { name: /Add Application/i }))
    expect(screen.getByText('Stripe')).toBeInTheDocument()
  })
})
