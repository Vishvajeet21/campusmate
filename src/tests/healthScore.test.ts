import { describe, expect, it } from 'vitest'
import {
  INITIAL_APPLICATIONS,
  INITIAL_PLACEMENT_SKILLS,
  INITIAL_SUBJECTS,
  INITIAL_TASKS,
  getTodayDateString,
} from '../data/mockData'
import { computeAttendanceScore, predictAttendanceRisk } from '../utils/attendance'
import { computeStudentHealthScore } from '../utils/healthScore'
import { computePlacementScore, getSkillProgressPercentage } from '../utils/placement'
import { computePlannerScore, getRemainingStudyHours } from '../utils/planner'

describe('attendance utils', () => {
  it('computes safe skip buffer when above target', () => {
    const prediction = predictAttendanceRisk({
      id: '1',
      code: 'CS101',
      name: 'Intro to CS',
      attended: 16,
      total: 20,
      targetPercentage: 75,
      credits: 4,
    })

    expect(prediction.percentage).toBe(80)
    expect(prediction.riskLevel).toBe('safe')
    expect(prediction.safeToSkip).toBe(1)
    expect(prediction.classesNeeded).toBe(0)
  })

  it('computes classes needed when below target', () => {
    const prediction = predictAttendanceRisk({
      id: '2',
      code: 'CS102',
      name: 'OS',
      attended: 14,
      total: 20,
      targetPercentage: 75,
      credits: 4,
    })

    expect(prediction.percentage).toBe(70)
    expect(prediction.riskLevel).toBe('danger')
    expect(prediction.safeToSkip).toBe(0)
    expect(prediction.classesNeeded).toBe(4)
  })

  it('computes aggregate attendance score and at-risk count', () => {
    const { score, atRiskCount } = computeAttendanceScore(INITIAL_SUBJECTS)
    expect(score).toBeGreaterThan(0)
    expect(atRiskCount).toBe(2)
  })
})

describe('planner and placement utils', () => {
  it('computes planner score and remaining hours', () => {
    const today = getTodayDateString()
    const hours = getRemainingStudyHours(INITIAL_TASKS)
    const { score, pendingCount } = computePlannerScore(INITIAL_TASKS, today)
    expect(hours).toBe(8.5)
    expect(pendingCount).toBe(3)
    expect(score).toBe(50)
  })

  it('computes skill progress and placement score', () => {
    expect(getSkillProgressPercentage(INITIAL_PLACEMENT_SKILLS[0])).toBe(77)
    const { score, readinessPercentage } = computePlacementScore(
      INITIAL_PLACEMENT_SKILLS,
      INITIAL_APPLICATIONS,
    )
    expect(readinessPercentage).toBeGreaterThan(0)
    expect(score).toBeLessThanOrEqual(100)
  })
})

describe('computeStudentHealthScore', () => {
  it('returns bounded unified health score and domain breakdown', () => {
    const result = computeStudentHealthScore({
      subjects: INITIAL_SUBJECTS,
      tasks: INITIAL_TASKS,
      skills: INITIAL_PLACEMENT_SKILLS,
      applications: INITIAL_APPLICATIONS,
      referenceDate: getTodayDateString(),
    })

    expect(result.overall).toBeGreaterThanOrEqual(0)
    expect(result.overall).toBeLessThanOrEqual(100)
    expect(result.atRiskSubjectsCount).toBe(2)
    expect(result.pendingTasksCount).toBe(3)
    expect(result.readinessPercentage).toBeGreaterThan(0)
  })
})
