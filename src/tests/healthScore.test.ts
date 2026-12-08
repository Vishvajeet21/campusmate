import { describe, expect, it } from 'vitest'
import {
  INITIAL_APPLICATIONS,
  INITIAL_PLACEMENT_SKILLS,
  INITIAL_SUBJECTS,
  INITIAL_TASKS,
  getTodayDateString,
} from '../data/mockData'
import type { PlacementSkill, StudyTask, SubjectAttendance } from '../types'
import { computeAttendanceScore, predictAttendanceRisk } from '../utils/attendance'
import {
  computeStudentHealthScore,
  generateAlerts,
  studentHealthScore,
} from '../utils/healthScore'
import { computePlacementScore, getSkillProgressPercentage } from '../utils/placement'
import { computePlannerScore, getRemainingStudyHours } from '../utils/planner'

const TODAY = '2026-12-08'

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
    expect(getSkillProgressPercentage(INITIAL_PLACEMENT_SKILLS[0])).toBe(80)
    const { score, readinessPercentage } = computePlacementScore(
      INITIAL_PLACEMENT_SKILLS,
      INITIAL_APPLICATIONS,
    )
    expect(readinessPercentage).toBeGreaterThan(0)
    expect(score).toBeLessThanOrEqual(100)
  })
})

describe('studentHealthScore', () => {
  it('handles empty data cleanly without NaN', () => {
    const result = studentHealthScore([], [], [], TODAY)
    expect(result.score).toBe(0)
    expect(Number.isNaN(result.score)).toBe(false)
    expect(result.label).toBe('At Risk')
    expect(result.contributions).toEqual({
      attendance: 0,
      planner: 0,
      placement: 0,
    })
  })

  it('returns 100 and Excellent for all-perfect data', () => {
    const subjects: SubjectAttendance[] = [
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
    const tasks: StudyTask[] = [
      {
        id: 't1',
        title: 'Finish lab',
        subject: 'CS301',
        dueDate: '2026-12-10',
        priority: 'high',
        status: 'done',
        effortHours: 3,
        weightage: 8,
        category: 'assignment',
      },
    ]
    const skills: PlacementSkill[] = [
      {
        id: 'sk1',
        name: 'DSA',
        category: 'DSA',
        currentLevel: 5,
        targetLevel: 5,
        weight: 5,
      },
    ]

    const result = studentHealthScore(subjects, tasks, skills, TODAY)
    expect(result.score).toBe(100)
    expect(result.label).toBe('Excellent')
    expect(result.contributions).toEqual({
      attendance: 35,
      planner: 35,
      placement: 30,
    })
  })

  it('returns At Risk for a student with many problems', () => {
    const subjects: SubjectAttendance[] = [
      {
        id: 's1',
        code: 'CS303',
        name: 'DBMS',
        attended: 10,
        total: 20,
        targetPercentage: 75,
        credits: 3,
      },
      {
        id: 's2',
        code: 'CS302',
        name: 'OS',
        attended: 9,
        total: 20,
        targetPercentage: 75,
        credits: 4,
      },
    ]
    const tasks: StudyTask[] = [
      {
        id: 't1',
        title: 'Overdue 1',
        subject: 'DBMS',
        dueDate: '2026-12-05',
        priority: 'high',
        status: 'todo',
        effortHours: 4,
        weightage: 9,
        category: 'exam',
      },
      {
        id: 't2',
        title: 'Overdue 2',
        subject: 'OS',
        dueDate: '2026-12-06',
        priority: 'high',
        status: 'todo',
        effortHours: 4,
        weightage: 8,
        category: 'assignment',
      },
    ]
    const skills: PlacementSkill[] = [
      {
        id: 'sk1',
        name: 'DSA',
        category: 'DSA',
        currentLevel: 0,
        targetLevel: 5,
        weight: 5,
      },
    ]

    const result = studentHealthScore(subjects, tasks, skills, TODAY)
    expect(result.score).toBeLessThan(50)
    expect(result.label).toBe('At Risk')
  })
})

describe('generateAlerts', () => {
  it('returns empty alerts for empty data or all-perfect data', () => {
    expect(generateAlerts([], [], [], TODAY, 75)).toEqual([])

    const perfectSubjects: SubjectAttendance[] = [
      {
        id: 's1',
        code: 'CS301',
        name: 'DSA',
        attended: 18,
        total: 20,
        targetPercentage: 75,
        credits: 4,
      },
    ]
    const perfectTasks: StudyTask[] = [
      {
        id: 't1',
        title: 'Done task',
        subject: 'DSA',
        dueDate: '2026-12-10',
        priority: 'medium',
        status: 'done',
        effortHours: 2,
        weightage: 5,
        category: 'revision',
      },
    ]
    const perfectSkills: PlacementSkill[] = [
      {
        id: 'sk1',
        name: 'DSA',
        category: 'DSA',
        currentLevel: 4,
        targetLevel: 4,
        weight: 4,
      },
    ]

    expect(generateAlerts(perfectSubjects, perfectTasks, perfectSkills, TODAY, 75)).toEqual([])
  })

  it('sorts high severity alerts first and respects minPercent', () => {
    const subjects: SubjectAttendance[] = [
      {
        id: 's1',
        code: 'CS303',
        name: 'DBMS',
        attended: 18,
        total: 25, // 72% -> attend next 3 classes for 75%
        targetPercentage: 75,
        credits: 3,
      },
      {
        id: 's2',
        code: 'CS301',
        name: 'DSA',
        attended: 16,
        total: 20, // 80% -> safe at 75%, danger at 85%
        targetPercentage: 75,
        credits: 4,
      },
    ]
    const tasks: StudyTask[] = [
      {
        id: 't1',
        title: 'Overdue A',
        subject: 'OS',
        dueDate: '2026-12-06',
        priority: 'high',
        status: 'todo',
        effortHours: 3,
        weightage: 8,
        category: 'assignment',
      },
      {
        id: 't2',
        title: 'Overdue B',
        subject: 'CN',
        dueDate: '2026-12-07',
        priority: 'high',
        status: 'todo',
        effortHours: 3,
        weightage: 7,
        category: 'assignment',
      },
      {
        id: 't3',
        title: 'DBMS Exam',
        subject: 'DBMS',
        dueDate: '2026-12-13', // 5 days away
        priority: 'high',
        status: 'todo',
        effortHours: 4,
        weightage: 9,
        category: 'exam',
      },
      {
        id: 't4',
        title: 'Completed prep',
        subject: 'DBMS',
        dueDate: '2026-12-10',
        priority: 'medium',
        status: 'done',
        effortHours: 4,
        weightage: 6,
        category: 'revision',
      },
    ]
    const skills: PlacementSkill[] = [
      {
        id: 'sk1',
        name: 'DSA',
        category: 'DSA',
        currentLevel: 3,
        targetLevel: 5,
        weight: 5,
      },
    ]

    const alerts75 = generateAlerts(subjects, tasks, skills, TODAY, 75)
    expect(alerts75.length).toBeGreaterThanOrEqual(4)
    expect(alerts75[0].severity).toBe('high')
    expect(alerts75[alerts75.length - 1].severity).toBe('low')

    expect(alerts75.some((a) => a.message.includes('DBMS') && a.link === '/attendance')).toBe(true)
    expect(alerts75.some((a) => a.message.includes('2 tasks are overdue') && a.link === '/planner')).toBe(true)
    expect(alerts75.some((a) => a.message.includes('exam in 5 days') && a.link === '/planner')).toBe(true)
    expect(alerts75.some((a) => a.message.includes('DSA') && a.link === '/placement')).toBe(true)

    const alerts85 = generateAlerts(subjects, tasks, skills, TODAY, 85)
    expect(alerts85.some((a) => a.id === 'att-danger-s2')).toBe(true)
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

    expect(result.score).toBeGreaterThanOrEqual(0)
    expect(result.score).toBeLessThanOrEqual(100)
    expect(result.atRiskSubjectsCount).toBe(2)
    expect(result.pendingTasksCount).toBe(3)
    expect(result.readinessPercentage).toBeGreaterThan(0)
  })
})
