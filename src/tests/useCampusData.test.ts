import { act, renderHook } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'
import {
  INITIAL_APPLICATIONS,
  INITIAL_PLACEMENT_SKILLS,
  INITIAL_SUBJECTS,
  INITIAL_TASKS,
} from '../data/mockData'
import { STORAGE_KEY, useCampusData } from '../hooks/useCampusData'

describe('useCampusData', () => {
  beforeEach(() => {
    window.localStorage.clear()
  })

  it('resets to defaults if localStorage contains corrupted JSON', () => {
    window.localStorage.setItem(STORAGE_KEY, '{not-valid-json')

    const { result } = renderHook(() => useCampusData())

    expect(result.current.subjects).toHaveLength(INITIAL_SUBJECTS.length)
    expect(result.current.tasks).toHaveLength(INITIAL_TASKS.length)
    expect(result.current.skills).toHaveLength(INITIAL_PLACEMENT_SKILLS.length)
    expect(result.current.applications).toHaveLength(INITIAL_APPLICATIONS.length)
  })

  it('resets to defaults if localStorage has the wrong data shape', () => {
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        subjects: [{ id: 'bad', code: 123 }],
        tasks: 'wrong',
        skills: [],
        applications: [],
      }),
    )

    const { result } = renderHook(() => useCampusData())

    expect(result.current.subjects).toHaveLength(INITIAL_SUBJECTS.length)
    expect(result.current.tasks).toHaveLength(INITIAL_TASKS.length)
  })

  it('migrates old localStorage tasks missing weightage and effortHours without resetting everything', () => {
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        subjects: INITIAL_SUBJECTS,
        tasks: [
          {
            id: 'legacy-1',
            title: 'Legacy Task',
            subject: 'Algorithms',
            dueDate: '2026-12-15',
            priority: 'high',
            status: 'todo',
            estimatedHours: 3.5,
            category: 'assignment',
          },
        ],
        skills: INITIAL_PLACEMENT_SKILLS,
        applications: INITIAL_APPLICATIONS,
      }),
    )

    const { result } = renderHook(() => useCampusData())

    expect(result.current.tasks).toHaveLength(1)
    expect(result.current.tasks[0].title).toBe('Legacy Task')
    expect(result.current.tasks[0].effortHours).toBe(3.5)
    expect(result.current.tasks[0].weightage).toBe(8)
  })

  it('migrates old localStorage skills missing currentLevel, targetLevel, and weight', () => {
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        subjects: INITIAL_SUBJECTS,
        tasks: INITIAL_TASKS,
        skills: [
          {
            id: 'legacy-skill-1',
            name: 'System Design Prep',
            category: 'System Design',
            completed: 6,
            target: 10,
          },
        ],
        applications: INITIAL_APPLICATIONS,
      }),
    )

    const { result } = renderHook(() => useCampusData())

    expect(result.current.skills).toHaveLength(1)
    expect(result.current.skills[0].name).toBe('System Design Prep')
    expect(result.current.skills[0].category).toBe('CS Fundamentals')
    expect(result.current.skills[0].currentLevel).toBe(2)
    expect(result.current.skills[0].targetLevel).toBe(4)
    expect(result.current.skills[0].weight).toBe(3)
  })

  it('supports add, update, delete, and reset for subjects, tasks, skills, and applications', () => {
    const { result } = renderHook(() => useCampusData())

    // Subjects CRUD + reset
    act(() => {
      result.current.addSubject({
        code: 'CS499',
        name: 'Distributed Systems',
        attended: 9,
        total: 10,
        targetPercentage: 75,
        credits: 4,
      })
    })
    const addedSubject = result.current.subjects.find((s) => s.code === 'CS499')
    expect(addedSubject).toBeDefined()

    act(() => {
      result.current.updateSubject(addedSubject!.id, { attended: 10 })
    })
    expect(result.current.subjects.find((s) => s.id === addedSubject!.id)?.attended).toBe(10)

    act(() => {
      result.current.deleteSubject(addedSubject!.id)
    })
    expect(result.current.subjects.find((s) => s.id === addedSubject!.id)).toBeUndefined()

    act(() => {
      result.current.deleteSubject(INITIAL_SUBJECTS[0].id)
    })
    expect(result.current.subjects).toHaveLength(INITIAL_SUBJECTS.length - 1)

    act(() => {
      result.current.resetSubjects()
    })
    expect(result.current.subjects).toHaveLength(INITIAL_SUBJECTS.length)

    // Tasks CRUD + reset
    act(() => {
      result.current.addTask({
        title: 'Write unit tests',
        subject: 'Software Engineering',
        dueDate: '2026-12-20',
        priority: 'high',
        status: 'todo',
        effortHours: 2,
        weightage: 8,
        category: 'project',
      })
    })
    const addedTask = result.current.tasks.find((t) => t.title === 'Write unit tests')
    expect(addedTask).toBeDefined()

    act(() => {
      result.current.updateTask(addedTask!.id, { status: 'done' })
    })
    expect(result.current.tasks.find((t) => t.id === addedTask!.id)?.status).toBe('done')

    act(() => {
      result.current.deleteTask(addedTask!.id)
    })
    expect(result.current.tasks).toHaveLength(INITIAL_TASKS.length)

    act(() => {
      result.current.deleteTask(INITIAL_TASKS[0].id)
      result.current.resetTasks()
    })
    expect(result.current.tasks).toHaveLength(INITIAL_TASKS.length)

    // Skills CRUD + reset
    act(() => {
      result.current.addSkill({
        name: 'SQL Tuning',
        category: 'CS Fundamentals',
        currentLevel: 2,
        targetLevel: 4,
        weight: 3,
      })
    })
    const addedSkill = result.current.skills.find((s) => s.name === 'SQL Tuning')
    expect(addedSkill).toBeDefined()

    act(() => {
      result.current.updateSkill(addedSkill!.id, { currentLevel: 4 })
    })
    expect(result.current.skills.find((s) => s.id === addedSkill!.id)?.currentLevel).toBe(4)

    act(() => {
      result.current.deleteSkill(addedSkill!.id)
      result.current.deleteSkill(INITIAL_PLACEMENT_SKILLS[0].id)
      result.current.resetSkills()
    })
    expect(result.current.skills).toHaveLength(INITIAL_PLACEMENT_SKILLS.length)

    // Applications CRUD + reset
    act(() => {
      result.current.addApplication({
        company: 'Stripe',
        role: 'SWE Intern',
        status: 'applied',
        deadline: '2026-12-30',
      })
    })
    const addedApp = result.current.applications.find((a) => a.company === 'Stripe')
    expect(addedApp).toBeDefined()

    act(() => {
      result.current.updateApplication(addedApp!.id, { status: 'offer' })
    })
    expect(result.current.applications.find((a) => a.id === addedApp!.id)?.status).toBe('offer')

    act(() => {
      result.current.deleteApplication(addedApp!.id)
      result.current.deleteApplication(INITIAL_APPLICATIONS[0].id)
      result.current.resetApplications()
    })
    expect(result.current.applications).toHaveLength(INITIAL_APPLICATIONS.length)
  })
})
