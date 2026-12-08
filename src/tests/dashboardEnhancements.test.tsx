import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import App from '../App'
import { TodaysPlan } from '../components/TodaysPlan'
import { UpcomingDeadlines } from '../components/UpcomingDeadlines'
import type { PlacementSkill, StudyTask, SubjectAttendance } from '../types'
import { generateAlerts, summarizeHealth, todaysPlan } from '../utils/healthScore'

const TODAY = '2026-12-08'

const PERFECT_SUBJECTS: SubjectAttendance[] = [
  {
    id: 's1',
    code: 'CS301',
    name: 'DSA',
    attended: 20,
    total: 20,
    targetPercentage: 75,
    credits: 4,
  },
]

const PERFECT_TASKS: StudyTask[] = [
  {
    id: 't1',
    title: 'Done Task',
    subject: 'DSA',
    dueDate: '2026-12-10',
    priority: 'medium',
    status: 'done',
    effortHours: 2,
    weightage: 5,
    category: 'revision',
  },
]

const PERFECT_SKILLS: PlacementSkill[] = [
  {
    id: 'sk1',
    name: 'DSA',
    category: 'DSA',
    currentLevel: 5,
    targetLevel: 5,
    weight: 5,
  },
]

const PROBLEM_SUBJECTS: SubjectAttendance[] = [
  {
    id: 's1',
    code: 'CS303',
    name: 'DBMS',
    attended: 18,
    total: 25,
    targetPercentage: 75,
    credits: 3,
  },
  {
    id: 's2',
    code: 'CS302',
    name: 'OS',
    attended: 12,
    total: 20,
    targetPercentage: 75,
    credits: 4,
  },
]

const PROBLEM_TASKS: StudyTask[] = [
  {
    id: 't1',
    title: 'Overdue OS Lab',
    subject: 'OS',
    dueDate: '2026-12-06',
    priority: 'high',
    status: 'todo',
    effortHours: 3,
    weightage: 9,
    category: 'assignment',
  },
  {
    id: 't2',
    title: 'DBMS Exam Prep',
    subject: 'DBMS',
    dueDate: '2026-12-08',
    priority: 'high',
    status: 'todo',
    effortHours: 2,
    weightage: 8,
    category: 'exam',
  },
  {
    id: 't3',
    title: 'CN Summary',
    subject: 'CN',
    dueDate: '2026-12-11',
    priority: 'low',
    status: 'todo',
    effortHours: 2,
    weightage: 4,
    category: 'revision',
  },
]

const PROBLEM_SKILLS: PlacementSkill[] = [
  {
    id: 'sk1',
    name: 'DSA',
    category: 'DSA',
    currentLevel: 1,
    targetLevel: 5,
    weight: 5,
  },
]

describe('summarizeHealth', () => {
  it('handles empty data cleanly without NaN', () => {
    const line = summarizeHealth([], [], [], TODAY, 75)
    expect(line).toContain('No student data yet')
    expect(line).not.toContain('NaN')
  })

  it('summarizes all-perfect data positively', () => {
    const line = summarizeHealth(PERFECT_SUBJECTS, PERFECT_TASKS, PERFECT_SKILLS, TODAY, 75)
    expect(line).toMatch(/^Excellent:/)
    expect(line).toContain('on track')
  })

  it('summarizes key issues for a student with many problems', () => {
    const line = summarizeHealth(PROBLEM_SUBJECTS, PROBLEM_TASKS, PROBLEM_SKILLS, TODAY, 75)
    expect(line).toContain('attendance is below the minimum in 2 subjects')
    expect(line).toContain('1 task is overdue')
    expect(line).toContain('placement readiness is 20%')
  })
})

describe('generateAlerts reason field', () => {
  it('returns empty alerts for empty and all-perfect data, and populates reason for problems', () => {
    expect(generateAlerts([], [], [], TODAY, 75)).toEqual([])
    expect(generateAlerts(PERFECT_SUBJECTS, PERFECT_TASKS, PERFECT_SKILLS, TODAY, 75)).toEqual([])

    const alerts = generateAlerts(PROBLEM_SUBJECTS, PROBLEM_TASKS, PROBLEM_SKILLS, TODAY, 75)
    expect(alerts.length).toBeGreaterThanOrEqual(4)
    for (const alert of alerts) {
      expect(typeof alert.reason).toBe('string')
      expect(alert.reason!.length).toBeGreaterThan(0)
    }
    expect(alerts.some((a) => a.reason?.includes('Currently 72%, minimum 75%'))).toBe(true)
  })
})

describe('todaysPlan', () => {
  it('returns empty array for empty or all-perfect data', () => {
    expect(todaysPlan([], [], [], TODAY, 4, 75)).toEqual([])
    expect(todaysPlan(PERFECT_SUBJECTS, PERFECT_TASKS, PERFECT_SKILLS, TODAY, 4, 75)).toEqual([])
  })

  it('returns 3 to 5 action items with links and optional hours when problems and study tasks exist', () => {
    const items = todaysPlan(PROBLEM_SUBJECTS, PROBLEM_TASKS, PROBLEM_SKILLS, TODAY, 4, 75)
    expect(items.length).toBeGreaterThanOrEqual(3)
    expect(items.length).toBeLessThanOrEqual(5)
    expect(items.some((i) => i.hours !== undefined && i.link === '/planner')).toBe(true)
    expect(items.some((i) => i.link === '/attendance')).toBe(true)
  })
})

describe('UpcomingDeadlines and TodaysPlan components', () => {
  it('renders UpcomingDeadlines sorted by priorityScore and shows empty state when all done', () => {
    const { rerender } = render(
      <MemoryRouter>
        <UpcomingDeadlines tasks={PROBLEM_TASKS} today={TODAY} />
      </MemoryRouter>,
    )

    expect(screen.getByRole('heading', { name: /Upcoming Deadlines/i })).toBeInTheDocument()
    expect(screen.getByText('Overdue')).toBeInTheDocument()
    expect(screen.getByText('Due today')).toBeInTheDocument()
    expect(screen.getByText('3 days')).toBeInTheDocument()
    expect(screen.getAllByText('High').length).toBeGreaterThanOrEqual(2)
    expect(screen.getByText('Low')).toBeInTheDocument()

    rerender(
      <MemoryRouter>
        <UpcomingDeadlines tasks={PERFECT_TASKS} today={TODAY} />
      </MemoryRouter>,
    )
    expect(screen.getByText(/All caught up! No upcoming deadlines right now/i)).toBeInTheDocument()
  })

  it('renders TodaysPlan items with hours and positive empty state when empty', () => {
    const { rerender } = render(
      <MemoryRouter>
        <TodaysPlan
          items={[
            { id: '1', label: 'Study: OS Lab (OS)', link: '/planner', hours: 3 },
            { id: '2', label: 'DBMS attendance is 72%', link: '/attendance' },
          ]}
        />
      </MemoryRouter>,
    )

    expect(screen.getByRole('heading', { name: /Today's Plan/i })).toBeInTheDocument()
    expect(screen.getByText('Study: OS Lab (OS)')).toBeInTheDocument()
    expect(screen.getByText('3h')).toBeInTheDocument()

    rerender(
      <MemoryRouter>
        <TodaysPlan items={[]} />
      </MemoryRouter>,
    )
    expect(screen.getByText(/Nothing urgent on your plan today/i)).toBeInTheDocument()
  })

  it('renders greeting, summary line, progress bars, and Today Plan on Dashboard', () => {
    window.localStorage.clear()
    render(
      <MemoryRouter initialEntries={['/']}>
        <App />
      </MemoryRouter>,
    )

    expect(screen.getByText(/Good (morning|afternoon|evening)/i)).toBeInTheDocument()
    expect(screen.getByText(/Here's your focus for/i)).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: /Upcoming Deadlines/i })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: /Today's Plan/i })).toBeInTheDocument()
    expect(screen.getAllByRole('progressbar')).toHaveLength(3)
  })
})
