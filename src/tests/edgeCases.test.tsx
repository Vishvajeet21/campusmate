import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it, vi } from 'vitest'
import App from '../App'
import { ErrorBoundary } from '../components/ErrorBoundary'
import type { PlacementSkill, StudyTask, SubjectAttendance } from '../types'
import {
  classesCanSkip,
  classesNeeded,
  computeAttendanceScore,
  getAttendancePercentage,
  predictAttendanceRisk,
} from '../utils/attendance'
import { generateAlerts, studentHealthScore } from '../utils/healthScore'
import {
  computePlacementScore,
  getSkillProgressPercentage,
  weeklyPlan,
} from '../utils/placement'
import {
  computePlannerScore,
  diffDays,
  generateStudyPlan,
  getOverdueTasksCount,
  priorityScore,
  sortByPriority,
} from '../utils/planner'
import { isValidIsoDate, sanitizeText } from '../utils/validation'

const TODAY = '2026-12-08'

describe('utils edge cases: zero values, empty lists, past dates', () => {
  it('handles attendance zero values, 100% target, and empty lists', () => {
    expect(getAttendancePercentage(0, 0)).toBe(100)
    expect(getAttendancePercentage(-3, 10)).toBe(0)
    expect(getAttendancePercentage(Number.NaN, 10)).toBe(0)

    expect(classesCanSkip(5, 10, 100)).toBe(0)
    expect(classesNeeded(5, 10, 100)).toBe(0)
    expect(classesCanSkip(5, 10, 0)).toBe(0)
    expect(classesNeeded(5, 10, 0)).toBe(0)

    const zeroTotalPrediction = predictAttendanceRisk({
      id: 'z1',
      code: 'CS000',
      name: 'Zero Classes',
      attended: 0,
      total: 0,
      targetPercentage: 75,
      credits: 3,
    })
    expect(zeroTotalPrediction.percentage).toBe(100)
    expect(zeroTotalPrediction.riskLevel).toBe('safe')
    expect(zeroTotalPrediction.safeToSkip).toBe(0)
    expect(zeroTotalPrediction.classesNeeded).toBe(0)

    expect(computeAttendanceScore([])).toEqual({ score: 100, atRiskCount: 0 })
  })

  it('handles planner zero effort, empty lists, and past dates', () => {
    expect(sortByPriority([], TODAY)).toEqual([])
    expect(computePlannerScore([], TODAY)).toEqual({ score: 100, pendingCount: 0 })
    expect(getOverdueTasksCount([], TODAY)).toBe(0)
    expect(diffDays('invalid', TODAY)).toBe(0)

    const pastDoneTask: StudyTask = {
      id: 'p1',
      title: 'Old Completed Task',
      subject: 'CS101',
      dueDate: '2026-12-01',
      priority: 'high',
      status: 'done',
      effortHours: 0,
      weightage: 8,
      category: 'assignment',
    }
    const pastTodoTask: StudyTask = {
      id: 'p2',
      title: 'Past Todo Zero Effort',
      subject: 'CS101',
      dueDate: '2026-12-01',
      priority: 'high',
      status: 'todo',
      effortHours: 0,
      weightage: 5,
      category: 'revision',
    }

    expect(getOverdueTasksCount([pastDoneTask, pastTodoTask], TODAY)).toBe(1)
    expect(priorityScore(pastTodoTask, TODAY)).toBeGreaterThan(1000)

    // Completed tasks sort after incomplete tasks regardless of due date
    const sorted = sortByPriority([pastDoneTask, pastTodoTask], TODAY)
    expect(sorted.map((t) => t.id)).toEqual(['p2', 'p1'])

    // Zero hours per day leaves incomplete effort unscheduled
    const activeTask: StudyTask = { ...pastTodoTask, id: 'p3', effortHours: 4 }
    const zeroCapacityPlan = generateStudyPlan([activeTask], TODAY, 0)
    expect(zeroCapacityPlan.totalPlannedHours).toBe(0)
    expect(zeroCapacityPlan.totalUnscheduledHours).toBe(4)

    // Past date penalty in computePlannerScore
    const plannerScore = computePlannerScore([activeTask], TODAY)
    expect(plannerScore.score).toBe(0)
    expect(plannerScore.pendingCount).toBe(1)
  })

  it('handles placement zero hours, zero level, and empty lists', () => {
    const zeroSkill: PlacementSkill = {
      id: 'sk-zero',
      name: 'Zero Skill',
      category: 'DSA',
      currentLevel: 0,
      targetLevel: 5,
      weight: 3,
    }
    expect(getSkillProgressPercentage(zeroSkill)).toBe(0)
    expect(weeklyPlan([zeroSkill], 0)).toEqual({
      hoursPerWeek: 0,
      totalAllocatedHours: 0,
      items: [],
    })
    expect(computePlacementScore([], [])).toEqual({
      score: 0,
      readinessPercentage: 0,
    })
  })

  it('handles partial empty lists in studentHealthScore and zero-total subjects in generateAlerts', () => {
    const subjects: SubjectAttendance[] = [
      {
        id: 's0',
        code: 'CS100',
        name: 'Zero Total',
        attended: 0,
        total: 0,
        targetPercentage: 75,
        credits: 3,
      },
    ]

    const partial = studentHealthScore(subjects, [], [], TODAY)
    expect(Number.isNaN(partial.score)).toBe(false)
    expect(partial.attendanceScore).toBe(100)
    expect(partial.plannerScore).toBe(100)
    expect(partial.placementScore).toBe(0)

    expect(generateAlerts(subjects, [], [], TODAY, 75)).toEqual([])
  })

  it('validates ISO dates and sanitizes text lengths', () => {
    expect(isValidIsoDate('2026-12-08')).toBe(true)
    expect(isValidIsoDate('2026-02-30')).toBe(false)
    expect(isValidIsoDate('2026-13-01')).toBe(false)
    expect(isValidIsoDate('not-a-date')).toBe(false)

    expect(sanitizeText('   hello world   ', 5)).toBe('hello')
  })
})

describe('404 NotFound route and ErrorBoundary recovery', () => {
  it('renders 404 Page not found for unknown routes', () => {
    render(
      <MemoryRouter initialEntries={['/unknown-route']}>
        <App />
      </MemoryRouter>,
    )

    expect(screen.getByRole('heading', { name: /Page not found/i })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Back to Dashboard/i })).toHaveAttribute('href', '/')
  })

  it('renders ErrorBoundary fallback on render crash and calls onResetData on Reset data click', async () => {
    const user = userEvent.setup()
    const onResetData = vi.fn()
    const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {})

    function CrashComponent(): never {
      throw new Error('Simulated crash')
    }

    render(
      <ErrorBoundary onResetData={onResetData}>
        <CrashComponent />
      </ErrorBoundary>,
    )

    expect(screen.getByRole('heading', { name: /Something went wrong/i })).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: /Reset data/i }))
    expect(onResetData).toHaveBeenCalledTimes(1)

    consoleErrorSpy.mockRestore()
  })
})
