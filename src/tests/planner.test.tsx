import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it } from 'vitest'
import App from '../App'
import { addDaysToIsoDate, getTodayDateString } from '../data/mockData'
import type { StudyTask } from '../types'
import {
  detectClashes,
  generateStudyPlan,
  planProgress,
  priorityScore,
  sortByPriority,
} from '../utils/planner'

const TODAY = '2026-12-08'

function makeTask(overrides: Partial<StudyTask> = {}): StudyTask {
  return {
    id: 't-1',
    title: 'Sample Task',
    subject: 'CS301',
    dueDate: '2026-12-10',
    priority: 'medium',
    status: 'todo',
    effortHours: 2,
    weightage: 5,
    category: 'revision',
    ...overrides,
  }
}

describe('priorityScore and sortByPriority', () => {
  it('gives overdue tasks the highest score, and ranks closer deadlines and higher weightage higher', () => {
    const overdue = makeTask({ id: 'overdue', dueDate: '2026-12-06', weightage: 2 })
    const dueTodayHigh = makeTask({ id: 'today-hi', dueDate: '2026-12-08', weightage: 9 })
    const dueTodayLow = makeTask({ id: 'today-lo', dueDate: '2026-12-08', weightage: 3 })
    const dueLater = makeTask({ id: 'later', dueDate: '2026-12-15', weightage: 9 })

    expect(priorityScore(overdue, TODAY)).toBeGreaterThan(priorityScore(dueTodayHigh, TODAY))
    expect(priorityScore(dueTodayHigh, TODAY)).toBeGreaterThan(priorityScore(dueTodayLow, TODAY))
    expect(priorityScore(dueTodayHigh, TODAY)).toBeGreaterThan(priorityScore(dueLater, TODAY))

    const sorted = sortByPriority([dueLater, dueTodayLow, overdue, dueTodayHigh], TODAY)
    expect(sorted.map((t) => t.id)).toEqual(['overdue', 'today-hi', 'today-lo', 'later'])
  })
})

describe('detectClashes', () => {
  it('returns empty array for empty tasks', () => {
    expect(detectClashes([])).toEqual([])
  })

  it('flags days exceeding 8 hours and days with 2+ exams', () => {
    const tasks: StudyTask[] = [
      makeTask({ id: '1', dueDate: '2026-12-10', effortHours: 5, category: 'exam' }),
      makeTask({ id: '2', dueDate: '2026-12-10', effortHours: 4, category: 'exam' }),
      makeTask({ id: '3', dueDate: '2026-12-11', effortHours: 9, category: 'assignment' }),
      makeTask({ id: '4', dueDate: '2026-12-12', effortHours: 4, category: 'exam' }),
      makeTask({ id: '5', dueDate: '2026-12-12', effortHours: 4, category: 'revision' }),
    ]

    const clashes = detectClashes(tasks)
    expect(clashes).toHaveLength(2)

    expect(clashes[0].date).toBe('2026-12-10')
    expect(clashes[0].exceedsHours).toBe(true)
    expect(clashes[0].multipleExams).toBe(true)

    expect(clashes[1].date).toBe('2026-12-11')
    expect(clashes[1].exceedsHours).toBe(true)
    expect(clashes[1].multipleExams).toBe(false)
  })
})

describe('generateStudyPlan', () => {
  it('handles empty task list cleanly', () => {
    const plan = generateStudyPlan([], TODAY, 4)
    expect(plan.days).toHaveLength(7)
    expect(plan.totalPlannedHours).toBe(0)
    expect(plan.totalUnscheduledHours).toBe(0)
    expect(plan.unscheduledTasks).toEqual([])
  })

  it('schedules due-today and overdue tasks onto today and reports hours that do not fit', () => {
    const tasks: StudyTask[] = [
      makeTask({ id: 'ov', title: 'Overdue Essay', dueDate: '2026-12-07', effortHours: 3 }),
      makeTask({ id: 'td', title: 'Due Today Lab', dueDate: '2026-12-08', effortHours: 3 }),
      makeTask({ id: 'later', title: 'Project Prep', dueDate: '2026-12-10', effortHours: 5 }),
    ]

    const plan = generateStudyPlan(tasks, TODAY, 4)

    expect(plan.days).toHaveLength(7)
    // Day 0 (Today): 3h overdue + 1h due-today = 4h capacity full; 2h of due-today didn't fit
    expect(plan.days[0].plannedHours).toBe(4)
    // Day 1 & Day 2: Project Prep (5h) -> 4h on day 1, 1h on day 2
    expect(plan.days[1].plannedHours).toBe(4)
    expect(plan.days[2].plannedHours).toBe(1)

    expect(plan.totalPlannedHours).toBe(9)
    expect(plan.totalUnscheduledHours).toBe(2)
    expect(plan.unscheduledTasks).toEqual([
      {
        taskId: 'td',
        title: 'Due Today Lab',
        dueDate: '2026-12-08',
        unscheduledHours: 2,
      },
    ])
  })
})

describe('planProgress', () => {
  it('handles empty tasks and computes completed vs planned hours', () => {
    expect(planProgress([])).toEqual({
      completedHours: 0,
      plannedHours: 0,
      remainingHours: 0,
      percentage: 0,
    })

    const tasks = [
      makeTask({ id: '1', effortHours: 4, status: 'done' }),
      makeTask({ id: '2', effortHours: 6, status: 'todo' }),
    ]
    expect(planProgress(tasks)).toEqual({
      completedHours: 4,
      plannedHours: 10,
      remainingHours: 6,
      percentage: 40,
    })
  })
})

describe('Planner page UI, validation, clashes, and 7-day plan', () => {
  beforeEach(() => {
    window.localStorage.clear()
  })

  it('validates task inputs, updates hours per day, and renders 7-day plan and clash warnings', async () => {
    const user = userEvent.setup()
    const today = getTodayDateString()
    const yesterday = addDaysToIsoDate(today, -1)

    render(
      <MemoryRouter initialEntries={['/planner']}>
        <App />
      </MemoryRouter>,
    )

    expect(screen.getByRole('heading', { name: /7-Day Study Plan/i })).toBeInTheDocument()
    expect(screen.getByLabelText(/Hours per day/i)).toHaveValue(4)

    // Submit empty title & past due date & invalid weightage/effort
    await user.clear(screen.getByLabelText('Task Title'))
    await user.clear(screen.getByLabelText('Due Date'))
    await user.type(screen.getByLabelText('Due Date'), yesterday)
    await user.clear(screen.getByLabelText('Weightage (1–10)'))
    await user.type(screen.getByLabelText('Weightage (1–10)'), '12')
    await user.clear(screen.getByLabelText('Effort (hrs)'))
    await user.type(screen.getByLabelText('Effort (hrs)'), '0')
    await user.click(screen.getByRole('button', { name: /Add Task/i }))

    expect(screen.getByText('Task title is required.')).toBeInTheDocument()
    expect(screen.getByText('Subject is required.')).toBeInTheDocument()
    expect(screen.getByText('Due date cannot be in the past.')).toBeInTheDocument()
    expect(screen.getByText('Weightage must be between 1 and 10.')).toBeInTheDocument()
    expect(screen.getByText('Effort must be greater than 0 hours.')).toBeInTheDocument()

    // Add a valid high-effort task today to trigger a clash warning (> 8h)
    await user.type(screen.getByLabelText('Task Title'), 'Marathon Capstone Sprint')
    await user.type(screen.getByLabelText('Subject'), 'CS490')
    await user.clear(screen.getByLabelText('Due Date'))
    await user.type(screen.getByLabelText('Due Date'), today)
    await user.clear(screen.getByLabelText('Weightage (1–10)'))
    await user.type(screen.getByLabelText('Weightage (1–10)'), '9')
    await user.clear(screen.getByLabelText('Effort (hrs)'))
    await user.type(screen.getByLabelText('Effort (hrs)'), '9')
    await user.click(screen.getByRole('button', { name: /Add Task/i }))

    expect(screen.getByLabelText(/Schedule clash warnings/i)).toBeInTheDocument()
    expect(screen.getByText(/could not fit within 4h\/day/i)).toBeInTheDocument()
  })
})
