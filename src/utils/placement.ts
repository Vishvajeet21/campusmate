import type { PlacementApplication, PlacementSkill } from '../types'

export function getSkillProgressPercentage(skill: PlacementSkill): number {
  return Math.round((Math.min(skill.completed, skill.target) / Math.max(1, skill.target)) * 100)
}

export function computePlacementScore(
  skills: PlacementSkill[],
  applications: PlacementApplication[],
): { score: number; readinessPercentage: number } {
  const skillCompletion =
    skills.length === 0
      ? 0
      : skills.reduce((acc, s) => acc + Math.min(1, s.completed / Math.max(1, s.target)), 0) /
        skills.length

  const readinessPercentage = Math.round(skillCompletion * 100)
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
