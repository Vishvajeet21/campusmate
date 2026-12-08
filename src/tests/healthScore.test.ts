import { describe, expect, it } from 'vitest'
import {
  INITIAL_APPLICATIONS,
  INITIAL_PLACEMENT_SKILLS,
  INITIAL_SUBJECTS,
  INITIAL_TASKS,
} from '../data/mockData'
import { computeStudentHealthScore, predictAttendanceRisk } from '../utils/healthScore'

describe('predictAttendanceRisk', () => {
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
})

describe('computeStudentHealthScore', () => {
  it('returns bounded unified health score and domain breakdown', () => {
    const result = computeStudentHealthScore({
      subjects: INITIAL_SUBJECTS,
      tasks: INITIAL_TASKS,
      skills: INITIAL_PLACEMENT_SKILLS,
      applications: INITIAL_APPLICATIONS,
      referenceDate: '2026-12-08',
    })

    expect(result.overall).toBeGreaterThanOrEqual(0)
    expect(result.overall).toBeLessThanOrEqual(100)
    expect(result.atRiskSubjectsCount).toBe(2)
    expect(result.pendingTasksCount).toBe(3)
    expect(result.readinessPercentage).toBeGreaterThan(0)
  })
})
