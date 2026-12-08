import { useEffect, useMemo, useState } from 'react'
import {
  INITIAL_APPLICATIONS,
  INITIAL_PLACEMENT_SKILLS,
  INITIAL_SUBJECTS,
  INITIAL_TASKS,
  createInitialCampusState,
} from '../data/mockData'
import type {
  ApplicationStatus,
  CampusState,
  PlacementApplication,
  PlacementSkill,
  SkillCategory,
  StudyTask,
  SubjectAttendance,
  TaskCategory,
  TaskPriority,
  TaskStatus,
} from '../types'
import { computeStudentHealthScore } from '../utils/healthScore'

export const STORAGE_KEY = 'campusmate_state_v1'

const VALID_PRIORITIES: readonly TaskPriority[] = ['high', 'medium', 'low']
const VALID_TASK_STATUSES: readonly TaskStatus[] = ['todo', 'in-progress', 'done']
const VALID_TASK_CATEGORIES: readonly TaskCategory[] = [
  'assignment',
  'exam',
  'project',
  'revision',
]
const VALID_SKILL_CATEGORIES: readonly SkillCategory[] = [
  'DSA',
  'Core CS',
  'System Design',
  'Projects',
  'Mock Interviews',
]
const VALID_APPLICATION_STATUSES: readonly ApplicationStatus[] = [
  'wishlist',
  'applied',
  'interview',
  'offer',
]

let idCounter = 0
function createId(prefix: string): string {
  idCounter += 1
  return `${prefix}-${Date.now()}-${idCounter}`
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.length > 0
}

function isFiniteNonNegative(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0
}

function isValidSubject(value: unknown): value is SubjectAttendance {
  if (!isPlainObject(value)) return false
  return (
    isNonEmptyString(value.id) &&
    isNonEmptyString(value.code) &&
    isNonEmptyString(value.name) &&
    isFiniteNonNegative(value.attended) &&
    isFiniteNonNegative(value.total) &&
    value.attended <= value.total &&
    isFiniteNonNegative(value.targetPercentage) &&
    value.targetPercentage > 0 &&
    value.targetPercentage <= 100 &&
    isFiniteNonNegative(value.credits)
  )
}

function isValidTask(value: unknown): value is StudyTask {
  if (!isPlainObject(value)) return false
  return (
    isNonEmptyString(value.id) &&
    isNonEmptyString(value.title) &&
    isNonEmptyString(value.subject) &&
    typeof value.dueDate === 'string' &&
    VALID_PRIORITIES.includes(value.priority as TaskPriority) &&
    VALID_TASK_STATUSES.includes(value.status as TaskStatus) &&
    isFiniteNonNegative(value.estimatedHours) &&
    VALID_TASK_CATEGORIES.includes(value.category as TaskCategory)
  )
}

function isValidSkill(value: unknown): value is PlacementSkill {
  if (!isPlainObject(value)) return false
  return (
    isNonEmptyString(value.id) &&
    isNonEmptyString(value.name) &&
    VALID_SKILL_CATEGORIES.includes(value.category as SkillCategory) &&
    isFiniteNonNegative(value.completed) &&
    isFiniteNonNegative(value.target)
  )
}

function isValidApplication(value: unknown): value is PlacementApplication {
  if (!isPlainObject(value)) return false
  return (
    isNonEmptyString(value.id) &&
    isNonEmptyString(value.company) &&
    isNonEmptyString(value.role) &&
    VALID_APPLICATION_STATUSES.includes(value.status as ApplicationStatus) &&
    typeof value.deadline === 'string'
  )
}

export function isValidCampusState(value: unknown): value is CampusState {
  if (!isPlainObject(value)) return false
  return (
    Array.isArray(value.subjects) &&
    value.subjects.every(isValidSubject) &&
    Array.isArray(value.tasks) &&
    value.tasks.every(isValidTask) &&
    Array.isArray(value.skills) &&
    value.skills.every(isValidSkill) &&
    Array.isArray(value.applications) &&
    value.applications.every(isValidApplication)
  )
}

function writeStoredState(state: CampusState): void {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  } catch {
    // Ignore storage quota or private-mode errors
  }
}

function loadInitialState(): CampusState {
  const defaults = createInitialCampusState()
  if (typeof window === 'undefined') {
    return defaults
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) {
      return defaults
    }

    const parsed: unknown = JSON.parse(raw)
    if (!isValidCampusState(parsed)) {
      writeStoredState(defaults)
      return defaults
    }

    return parsed
  } catch {
    writeStoredState(defaults)
    return defaults
  }
}

export function useCampusData() {
  const [state, setState] = useState<CampusState>(loadInitialState)

  useEffect(() => {
    writeStoredState(state)
  }, [state])

  const health = useMemo(
    () =>
      computeStudentHealthScore({
        subjects: state.subjects,
        tasks: state.tasks,
        skills: state.skills,
        applications: state.applications,
      }),
    [state],
  )

  // Subjects CRUD + Reset
  function addSubject(subject: Omit<SubjectAttendance, 'id'>) {
    const id = createId('sub')
    setState((prev) => ({
      ...prev,
      subjects: [...prev.subjects, { ...subject, id }],
    }))
  }

  function updateSubject(
    subjectId: string,
    updates: Partial<Omit<SubjectAttendance, 'id'>>,
  ) {
    setState((prev) => ({
      ...prev,
      subjects: prev.subjects.map((sub) => {
        if (sub.id !== subjectId) return sub
        const merged = { ...sub, ...updates }
        const total = Math.max(0, merged.total)
        const attended = Math.max(0, Math.min(total, merged.attended))
        return { ...merged, attended, total }
      }),
    }))
  }

  function deleteSubject(subjectId: string) {
    setState((prev) => ({
      ...prev,
      subjects: prev.subjects.filter((sub) => sub.id !== subjectId),
    }))
  }

  function resetSubjects() {
    setState((prev) => ({
      ...prev,
      subjects: INITIAL_SUBJECTS.map((item) => ({ ...item })),
    }))
  }

  function recordAttendance(subjectId: string, present: boolean) {
    setState((prev) => ({
      ...prev,
      subjects: prev.subjects.map((sub) =>
        sub.id === subjectId
          ? {
              ...sub,
              attended: sub.attended + (present ? 1 : 0),
              total: sub.total + 1,
            }
          : sub,
      ),
    }))
  }

  // Tasks CRUD + Reset
  function addTask(task: Omit<StudyTask, 'id'>) {
    const id = createId('task')
    setState((prev) => ({
      ...prev,
      tasks: [{ ...task, id }, ...prev.tasks],
    }))
  }

  function updateTask(taskId: string, updates: Partial<Omit<StudyTask, 'id'>>) {
    setState((prev) => ({
      ...prev,
      tasks: prev.tasks.map((task) =>
        task.id === taskId ? { ...task, ...updates } : task,
      ),
    }))
  }

  function deleteTask(taskId: string) {
    setState((prev) => ({
      ...prev,
      tasks: prev.tasks.filter((task) => task.id !== taskId),
    }))
  }

  function resetTasks() {
    setState((prev) => ({
      ...prev,
      tasks: INITIAL_TASKS.map((item) => ({ ...item })),
    }))
  }

  function cycleTaskStatus(taskId: string) {
    const nextStatus: Record<TaskStatus, TaskStatus> = {
      todo: 'in-progress',
      'in-progress': 'done',
      done: 'todo',
    }
    setState((prev) => ({
      ...prev,
      tasks: prev.tasks.map((task) =>
        task.id === taskId ? { ...task, status: nextStatus[task.status] } : task,
      ),
    }))
  }

  // Placement Skills CRUD + Reset
  function addSkill(skill: Omit<PlacementSkill, 'id'>) {
    const id = createId('skill')
    setState((prev) => ({
      ...prev,
      skills: [...prev.skills, { ...skill, id }],
    }))
  }

  function updateSkill(
    skillId: string,
    updates: Partial<Omit<PlacementSkill, 'id'>>,
  ) {
    setState((prev) => ({
      ...prev,
      skills: prev.skills.map((skill) => {
        if (skill.id !== skillId) return skill
        const merged = { ...skill, ...updates }
        const target = Math.max(1, merged.target)
        const completed = Math.max(0, Math.min(target, merged.completed))
        return { ...merged, completed, target }
      }),
    }))
  }

  function deleteSkill(skillId: string) {
    setState((prev) => ({
      ...prev,
      skills: prev.skills.filter((skill) => skill.id !== skillId),
    }))
  }

  function resetSkills() {
    setState((prev) => ({
      ...prev,
      skills: INITIAL_PLACEMENT_SKILLS.map((item) => ({ ...item })),
    }))
  }

  function updateSkillProgress(skillId: string, delta: number) {
    setState((prev) => ({
      ...prev,
      skills: prev.skills.map((skill) => {
        if (skill.id !== skillId) return skill
        const completed = Math.max(0, Math.min(skill.target, skill.completed + delta))
        return { ...skill, completed }
      }),
    }))
  }

  // Placement Applications CRUD + Reset
  function addApplication(app: Omit<PlacementApplication, 'id'>) {
    const id = createId('app')
    setState((prev) => ({
      ...prev,
      applications: [{ ...app, id }, ...prev.applications],
    }))
  }

  function updateApplication(
    appId: string,
    updates: Partial<Omit<PlacementApplication, 'id'>>,
  ) {
    setState((prev) => ({
      ...prev,
      applications: prev.applications.map((app) =>
        app.id === appId ? { ...app, ...updates } : app,
      ),
    }))
  }

  function deleteApplication(appId: string) {
    setState((prev) => ({
      ...prev,
      applications: prev.applications.filter((app) => app.id !== appId),
    }))
  }

  function resetApplications() {
    setState((prev) => ({
      ...prev,
      applications: INITIAL_APPLICATIONS.map((item) => ({ ...item })),
    }))
  }

  function updateApplicationStatus(appId: string, status: ApplicationStatus) {
    updateApplication(appId, { status })
  }

  function resetToSampleData() {
    setState(createInitialCampusState())
  }

  return {
    subjects: state.subjects,
    tasks: state.tasks,
    skills: state.skills,
    applications: state.applications,
    health,
    addSubject,
    updateSubject,
    deleteSubject,
    resetSubjects,
    recordAttendance,
    addTask,
    updateTask,
    deleteTask,
    resetTasks,
    cycleTaskStatus,
    addSkill,
    updateSkill,
    deleteSkill,
    resetSkills,
    updateSkillProgress,
    addApplication,
    updateApplication,
    deleteApplication,
    resetApplications,
    updateApplicationStatus,
    resetToSampleData,
  }
}
