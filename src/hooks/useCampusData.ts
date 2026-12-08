import { useEffect, useMemo, useState } from 'react'
import {
  INITIAL_PLACEMENT_SKILLS,
  INITIAL_SUBJECTS,
  buildInitialApplications,
  buildInitialTasks,
  createInitialCampusState,
  getTodayDateString,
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
import { computeStudentHealthScore, generateAlerts } from '../utils/healthScore'
import {
  MAX_CLASSES_COUNT,
  MAX_CODE_LENGTH,
  MAX_COMPANY_LENGTH,
  MAX_EFFORT_HOURS,
  MAX_NAME_LENGTH,
  MAX_ROLE_LENGTH,
  MAX_SUBJECT_LENGTH,
  MAX_TITLE_LENGTH,
  isValidIsoDate,
  sanitizeText,
} from '../utils/validation'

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
  'Aptitude',
  'Projects',
  'Communication',
  'CS Fundamentals',
]

const LEGACY_SKILL_CATEGORY_MAP: Record<string, SkillCategory> = {
  'Core CS': 'CS Fundamentals',
  'System Design': 'CS Fundamentals',
  'Mock Interviews': 'Communication',
}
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

function migrateSubject(value: unknown): SubjectAttendance | null {
  if (!isPlainObject(value)) return null
  if (
    !isNonEmptyString(value.id) ||
    !isNonEmptyString(value.code) ||
    !isNonEmptyString(value.name) ||
    !isFiniteNonNegative(value.attended) ||
    !isFiniteNonNegative(value.total) ||
    value.attended > value.total
  ) {
    return null
  }

  const targetPercentage =
    isFiniteNonNegative(value.targetPercentage) &&
    value.targetPercentage > 0 &&
    value.targetPercentage <= 100
      ? value.targetPercentage
      : 75

  const credits = isFiniteNonNegative(value.credits) ? value.credits : 3

  return {
    id: value.id,
    code: value.code,
    name: value.name,
    attended: value.attended,
    total: value.total,
    targetPercentage,
    credits,
  }
}

function inferWeightageFromPriority(priority: TaskPriority): number {
  if (priority === 'high') return 8
  if (priority === 'low') return 3
  return 5
}

function migrateTask(value: unknown): StudyTask | null {
  if (!isPlainObject(value)) return null
  if (!isNonEmptyString(value.title) || !isNonEmptyString(value.subject)) {
    return null
  }

  const priority: TaskPriority = VALID_PRIORITIES.includes(
    value.priority as TaskPriority,
  )
    ? (value.priority as TaskPriority)
    : 'medium'

  const status: TaskStatus = VALID_TASK_STATUSES.includes(value.status as TaskStatus)
    ? (value.status as TaskStatus)
    : 'todo'

  const category: TaskCategory = VALID_TASK_CATEGORIES.includes(
    value.category as TaskCategory,
  )
    ? (value.category as TaskCategory)
    : 'revision'

  const dueDate =
    typeof value.dueDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value.dueDate)
      ? value.dueDate
      : getTodayDateString()

  const effortHours =
    typeof value.effortHours === 'number' &&
    Number.isFinite(value.effortHours) &&
    value.effortHours > 0
      ? value.effortHours
      : typeof value.estimatedHours === 'number' &&
          Number.isFinite(value.estimatedHours) &&
          value.estimatedHours > 0
        ? value.estimatedHours
        : 2

  const weightage =
    typeof value.weightage === 'number' && Number.isFinite(value.weightage)
      ? Math.max(1, Math.min(10, Math.round(value.weightage)))
      : inferWeightageFromPriority(priority)

  return {
    id: isNonEmptyString(value.id) ? value.id : createId('task'),
    title: value.title,
    subject: value.subject,
    dueDate,
    priority,
    status,
    effortHours,
    weightage,
    category,
  }
}

function migrateSkill(value: unknown): PlacementSkill | null {
  if (!isPlainObject(value)) return null
  if (!isNonEmptyString(value.name)) {
    return null
  }

  let category: SkillCategory = 'DSA'
  if (VALID_SKILL_CATEGORIES.includes(value.category as SkillCategory)) {
    category = value.category as SkillCategory
  } else if (
    typeof value.category === 'string' &&
    value.category in LEGACY_SKILL_CATEGORY_MAP
  ) {
    category = LEGACY_SKILL_CATEGORY_MAP[value.category]
  } else {
    return null
  }

  const targetLevel =
    typeof value.targetLevel === 'number' && Number.isFinite(value.targetLevel)
      ? Math.max(1, Math.min(5, Math.round(value.targetLevel)))
      : 4

  let currentLevel = 2
  if (typeof value.currentLevel === 'number' && Number.isFinite(value.currentLevel)) {
    currentLevel = Math.max(0, Math.min(5, Math.round(value.currentLevel)))
  } else if (
    isFiniteNonNegative(value.completed) &&
    isFiniteNonNegative(value.target) &&
    value.target > 0
  ) {
    currentLevel = Math.max(
      0,
      Math.min(5, Math.round((value.completed / value.target) * targetLevel)),
    )
  } else if (value.completed === undefined && value.currentLevel === undefined) {
    // Require at least either currentLevel/targetLevel or legacy completed/target
    return null
  }

  const weight =
    typeof value.weight === 'number' && Number.isFinite(value.weight)
      ? Math.max(1, Math.min(5, Math.round(value.weight)))
      : 3

  return {
    id: isNonEmptyString(value.id) ? value.id : createId('skill'),
    name: value.name,
    category,
    currentLevel,
    targetLevel,
    weight,
  }
}

function migrateApplication(value: unknown): PlacementApplication | null {
  if (!isPlainObject(value)) return null
  if (
    !isNonEmptyString(value.id) ||
    !isNonEmptyString(value.company) ||
    !isNonEmptyString(value.role) ||
    !VALID_APPLICATION_STATUSES.includes(value.status as ApplicationStatus) ||
    typeof value.deadline !== 'string'
  ) {
    return null
  }

  return {
    id: value.id,
    company: value.company,
    role: value.role,
    status: value.status as ApplicationStatus,
    deadline: value.deadline,
  }
}

function migrateCollection<T>(
  rawList: unknown,
  migrator: (item: unknown) => T | null,
  fallback: T[],
): { items: T[]; changed: boolean } {
  if (!Array.isArray(rawList)) {
    return { items: fallback, changed: true }
  }

  const migrated: T[] = []
  for (const item of rawList) {
    const converted = migrator(item)
    if (!converted) {
      return { items: fallback, changed: true }
    }
    migrated.push(converted)
  }

  return { items: migrated, changed: false }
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
    if (!isPlainObject(parsed)) {
      writeStoredState(defaults)
      return defaults
    }

    const subjectsRes = migrateCollection(
      parsed.subjects,
      migrateSubject,
      defaults.subjects,
    )
    const tasksRes = migrateCollection(parsed.tasks, migrateTask, defaults.tasks)
    const skillsRes = migrateCollection(
      parsed.skills,
      migrateSkill,
      defaults.skills,
    )
    const appsRes = migrateCollection(
      parsed.applications,
      migrateApplication,
      defaults.applications,
    )

    const nextState: CampusState = {
      subjects: subjectsRes.items,
      tasks: tasksRes.items,
      skills: skillsRes.items,
      applications: appsRes.items,
    }

    writeStoredState(nextState)
    return nextState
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

  const today = getTodayDateString()

  const health = useMemo(
    () =>
      computeStudentHealthScore({
        subjects: state.subjects,
        tasks: state.tasks,
        skills: state.skills,
        applications: state.applications,
        referenceDate: today,
      }),
    [state, today],
  )

  const alerts = useMemo(
    () =>
      generateAlerts(state.subjects, state.tasks, state.skills, today, 75),
    [state.subjects, state.tasks, state.skills, today],
  )

  // Subjects CRUD + Reset
  function addSubject(subject: Omit<SubjectAttendance, 'id'>) {
    const code = sanitizeText(subject.code, MAX_CODE_LENGTH).toUpperCase()
    const name = sanitizeText(subject.name, MAX_NAME_LENGTH)
    if (!code || !name) return
    const total = Number.isFinite(subject.total)
      ? Math.max(0, Math.min(MAX_CLASSES_COUNT, Math.round(subject.total)))
      : 0
    const attended = Number.isFinite(subject.attended)
      ? Math.max(0, Math.min(total, Math.round(subject.attended)))
      : 0
    const targetPercentage = Number.isFinite(subject.targetPercentage)
      ? Math.max(50, Math.min(100, Math.round(subject.targetPercentage)))
      : 75
    const credits = Number.isFinite(subject.credits)
      ? Math.max(0, Math.min(20, subject.credits))
      : 3

    const id = createId('sub')
    setState((prev) => ({
      ...prev,
      subjects: [
        ...prev.subjects,
        { id, code, name, attended, total, targetPercentage, credits },
      ],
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
        const code = sanitizeText(merged.code, MAX_CODE_LENGTH).toUpperCase() || sub.code
        const name = sanitizeText(merged.name, MAX_NAME_LENGTH) || sub.name
        const total = Number.isFinite(merged.total)
          ? Math.max(0, Math.min(MAX_CLASSES_COUNT, Math.round(merged.total)))
          : sub.total
        const attended = Number.isFinite(merged.attended)
          ? Math.max(0, Math.min(total, Math.round(merged.attended)))
          : Math.min(sub.attended, total)
        return { ...merged, code, name, attended, total }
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
    const title = sanitizeText(task.title, MAX_TITLE_LENGTH)
    const subject = sanitizeText(task.subject, MAX_SUBJECT_LENGTH)
    if (!title || !subject) return
    const dueDate = isValidIsoDate(task.dueDate) ? task.dueDate.trim() : today
    const effortHours = Number.isFinite(task.effortHours)
      ? Math.max(0.5, Math.min(MAX_EFFORT_HOURS, task.effortHours))
      : 1
    const weightage = Number.isFinite(task.weightage)
      ? Math.max(1, Math.min(10, Math.round(task.weightage)))
      : 5

    const id = createId('task')
    setState((prev) => ({
      ...prev,
      tasks: [
        { ...task, id, title, subject, dueDate, effortHours, weightage },
        ...prev.tasks,
      ],
    }))
  }

  function updateTask(taskId: string, updates: Partial<Omit<StudyTask, 'id'>>) {
    setState((prev) => ({
      ...prev,
      tasks: prev.tasks.map((task) => {
        if (task.id !== taskId) return task
        const merged = { ...task, ...updates }
        const title = sanitizeText(merged.title, MAX_TITLE_LENGTH) || task.title
        const subject = sanitizeText(merged.subject, MAX_SUBJECT_LENGTH) || task.subject
        const dueDate = isValidIsoDate(merged.dueDate) ? merged.dueDate.trim() : task.dueDate
        const effortHours = Number.isFinite(merged.effortHours)
          ? Math.max(0.5, Math.min(MAX_EFFORT_HOURS, merged.effortHours))
          : task.effortHours
        const weightage = Number.isFinite(merged.weightage)
          ? Math.max(1, Math.min(10, Math.round(merged.weightage)))
          : task.weightage
        return { ...merged, title, subject, dueDate, effortHours, weightage }
      }),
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
      tasks: buildInitialTasks(),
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
    const name = sanitizeText(skill.name, MAX_NAME_LENGTH)
    if (!name) return
    const targetLevel = Number.isFinite(skill.targetLevel)
      ? Math.max(1, Math.min(5, Math.round(skill.targetLevel)))
      : 4
    const currentLevel = Number.isFinite(skill.currentLevel)
      ? Math.max(0, Math.min(5, Math.round(skill.currentLevel)))
      : 0
    const weight = Number.isFinite(skill.weight)
      ? Math.max(1, Math.min(5, Math.round(skill.weight)))
      : 3

    const id = createId('skill')
    setState((prev) => ({
      ...prev,
      skills: [
        ...prev.skills,
        { ...skill, id, name, currentLevel, targetLevel, weight },
      ],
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
        const name = sanitizeText(merged.name, MAX_NAME_LENGTH) || skill.name
        const targetLevel = Number.isFinite(merged.targetLevel)
          ? Math.max(1, Math.min(5, Math.round(merged.targetLevel)))
          : skill.targetLevel
        const currentLevel = Number.isFinite(merged.currentLevel)
          ? Math.max(0, Math.min(5, Math.round(merged.currentLevel)))
          : skill.currentLevel
        const weight = Number.isFinite(merged.weight)
          ? Math.max(1, Math.min(5, Math.round(merged.weight)))
          : skill.weight
        return { ...merged, name, currentLevel, targetLevel, weight }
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

  // Placement Applications CRUD + Reset
  function addApplication(app: Omit<PlacementApplication, 'id'>) {
    const company = sanitizeText(app.company, MAX_COMPANY_LENGTH)
    const role = sanitizeText(app.role, MAX_ROLE_LENGTH)
    if (!company || !role) return
    const deadline = isValidIsoDate(app.deadline) ? app.deadline.trim() : today

    const id = createId('app')
    setState((prev) => ({
      ...prev,
      applications: [{ ...app, id, company, role, deadline }, ...prev.applications],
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
      applications: buildInitialApplications(),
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
    alerts,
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
    addApplication,
    updateApplication,
    deleteApplication,
    resetApplications,
    updateApplicationStatus,
    resetToSampleData,
  }
}
