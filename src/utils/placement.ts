import type {
  CategoryReadinessItem,
  PlacementApplication,
  PlacementSkill,
  SkillCategory,
  SkillGapItem,
  WeeklyPlanItem,
  WeeklySkillPlanResult,
} from '../types'

export const SKILL_CATEGORIES: readonly SkillCategory[] = [
  'DSA',
  'Aptitude',
  'Projects',
  'Communication',
  'CS Fundamentals',
]

function clamp(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min
  return Math.max(min, Math.min(max, value))
}

function normalizeSkill(skill: PlacementSkill): {
  current: number
  target: number
  weight: number
} {
  const target = clamp(skill.targetLevel, 1, 5)
  const current = clamp(skill.currentLevel, 0, 5)
  const weight = clamp(skill.weight, 1, 5)
  return { current, target, weight }
}

export function getSkillProgressPercentage(skill: PlacementSkill): number {
  const { current, target } = normalizeSkill(skill)
  return Math.round(Math.min(1, current / target) * 100)
}

export function readinessScore(skills: PlacementSkill[]): number {
  if (skills.length === 0) return 0

  let weightedSum = 0
  let totalWeight = 0

  for (const skill of skills) {
    const { current, target, weight } = normalizeSkill(skill)
    const ratio = Math.min(1, current / target)
    weightedSum += ratio * weight
    totalWeight += weight
  }

  if (totalWeight <= 0) return 0
  return Math.round((weightedSum / totalWeight) * 100)
}

export function skillGaps(skills: PlacementSkill[]): SkillGapItem[] {
  const items: SkillGapItem[] = []

  for (const skill of skills) {
    const { current, target, weight } = normalizeSkill(skill)
    const gap = Math.round((target - current) * 100) / 100
    if (gap <= 0) continue

    items.push({
      ...skill,
      currentLevel: current,
      targetLevel: target,
      weight,
      gap,
    })
  }

  return items.sort((a, b) => {
    if (b.gap !== a.gap) return b.gap - a.gap
    if (b.weight !== a.weight) return b.weight - a.weight
    return a.name.localeCompare(b.name)
  })
}

export function weeklyPlan(
  skills: PlacementSkill[],
  hoursPerWeek: number,
): WeeklySkillPlanResult {
  const safeHours =
    Number.isFinite(hoursPerWeek) && hoursPerWeek > 0
      ? Math.round(hoursPerWeek * 2) / 2
      : 0

  const topGaps = skillGaps(skills).slice(0, 5)

  if (topGaps.length === 0 || safeHours <= 0) {
    return {
      hoursPerWeek: safeHours,
      totalAllocatedHours: 0,
      items: [],
    }
  }

  const totalGap = topGaps.reduce((sum, item) => sum + item.gap, 0)
  const totalHalfHours = Math.round(safeHours * 2)

  const allocations = topGaps.map((item) => {
    const exactUnits = (item.gap / totalGap) * totalHalfHours
    const baseUnits = Math.floor(exactUnits)
    return {
      item,
      units: baseUnits,
      remainder: exactUnits - baseUnits,
    }
  })

  let remainingUnits =
    totalHalfHours - allocations.reduce((sum, entry) => sum + entry.units, 0)

  const byRemainder = [...allocations].sort((a, b) => {
    if (b.remainder !== a.remainder) return b.remainder - a.remainder
    return b.item.gap - a.item.gap
  })

  for (let i = 0; i < byRemainder.length && remainingUnits > 0; i += 1) {
    byRemainder[i].units += 1
    remainingUnits -= 1
  }

  const items: WeeklyPlanItem[] = allocations
    .filter((entry) => entry.units > 0)
    .map((entry) => ({
      skillId: entry.item.id,
      name: entry.item.name,
      category: entry.item.category,
      gap: entry.item.gap,
      hours: entry.units / 2,
    }))

  const totalAllocatedHours = items.reduce((sum, entry) => sum + entry.hours, 0)

  return {
    hoursPerWeek: safeHours,
    totalAllocatedHours,
    items,
  }
}

export function categoryBreakdown(
  skills: PlacementSkill[],
): CategoryReadinessItem[] {
  const buckets = new Map<SkillCategory, number[]>()
  for (const category of SKILL_CATEGORIES) {
    buckets.set(category, [])
  }

  for (const skill of skills) {
    const list = buckets.get(skill.category)
    if (list) {
      list.push(getSkillProgressPercentage(skill))
    }
  }

  return SKILL_CATEGORIES.map((category) => {
    const values = buckets.get(category) ?? []
    const readiness =
      values.length === 0
        ? 0
        : Math.round(values.reduce((sum, v) => sum + v, 0) / values.length)

    return {
      category,
      readiness,
      skillCount: values.length,
    }
  })
}

export function computePlacementScore(
  skills: PlacementSkill[],
  applications: PlacementApplication[],
): { score: number; readinessPercentage: number } {
  const readinessPercentage = readinessScore(skills)
  const activeAppsBonus = Math.min(
    15,
    applications.filter((a) => a.status !== 'wishlist').length * 4,
  )

  const score = Math.max(
    0,
    Math.min(100, Math.round(readinessPercentage * 0.85 + activeAppsBonus)),
  )
  return { score, readinessPercentage }
}
