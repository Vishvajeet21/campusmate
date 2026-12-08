import { useEffect, useMemo, useState } from 'react'
import {
  INITIAL_APPLICATIONS,
  INITIAL_PLACEMENT_SKILLS,
  INITIAL_SUBJECTS,
  INITIAL_TASKS,
  type PlacementApplication,
  type PlacementSkill,
  type StudyTask,
  type SubjectAttendance,
} from '../data/mockData'
import { computeStudentHealthScore } from '../utils/healthScore'

const STORAGE_KEY = 'campusmate_state_v1'

interface CampusState {
  subjects: SubjectAttendance[]
  tasks: StudyTask[]
  skills: PlacementSkill[]
  applications: PlacementApplication[]
}

function loadInitialState(): CampusState {
  if (typeof window === 'undefined') {
    return {
      subjects: INITIAL_SUBJECTS,
      tasks: INITIAL_TASKS,
      skills: INITIAL_PLACEMENT_SKILLS,
      applications: INITIAL_APPLICATIONS,
    }
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) {
      return {
        subjects: INITIAL_SUBJECTS,
        tasks: INITIAL_TASKS,
        skills: INITIAL_PLACEMENT_SKILLS,
        applications: INITIAL_APPLICATIONS,
      }
    }
    const parsed = JSON.parse(raw) as Partial<CampusState>
    return {
      subjects: parsed.subjects ?? INITIAL_SUBJECTS,
      tasks: parsed.tasks ?? INITIAL_TASKS,
      skills: parsed.skills ?? INITIAL_PLACEMENT_SKILLS,
      applications: parsed.applications ?? INITIAL_APPLICATIONS,
    }
  } catch {
    return {
      subjects: INITIAL_SUBJECTS,
      tasks: INITIAL_TASKS,
      skills: INITIAL_PLACEMENT_SKILLS,
      applications: INITIAL_APPLICATIONS,
    }
  }
}

export function useCampusData() {
  const [state, setState] = useState<CampusState>(loadInitialState)

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    } catch {
      // Ignore storage quota or private-mode errors
    }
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

  function addSubject(subject: Omit<SubjectAttendance, 'id'>) {
    const id = `sub-${Date.now()}`
    setState((prev) => ({
      ...prev,
      subjects: [...prev.subjects, { ...subject, id }],
    }))
  }

  function cycleTaskStatus(taskId: string) {
    const nextStatus: Record<StudyTask['status'], StudyTask['status']> = {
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

  function addTask(task: Omit<StudyTask, 'id'>) {
    const id = `task-${Date.now()}`
    setState((prev) => ({
      ...prev,
      tasks: [{ ...task, id }, ...prev.tasks],
    }))
  }

  function deleteTask(taskId: string) {
    setState((prev) => ({
      ...prev,
      tasks: prev.tasks.filter((task) => task.id !== taskId),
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

  function updateApplicationStatus(
    appId: string,
    status: PlacementApplication['status'],
  ) {
    setState((prev) => ({
      ...prev,
      applications: prev.applications.map((app) =>
        app.id === appId ? { ...app, status } : app,
      ),
    }))
  }

  function addApplication(app: Omit<PlacementApplication, 'id'>) {
    const id = `app-${Date.now()}`
    setState((prev) => ({
      ...prev,
      applications: [{ ...app, id }, ...prev.applications],
    }))
  }

  function resetDemoData() {
    setState({
      subjects: INITIAL_SUBJECTS,
      tasks: INITIAL_TASKS,
      skills: INITIAL_PLACEMENT_SKILLS,
      applications: INITIAL_APPLICATIONS,
    })
  }

  return {
    subjects: state.subjects,
    tasks: state.tasks,
    skills: state.skills,
    applications: state.applications,
    health,
    recordAttendance,
    addSubject,
    cycleTaskStatus,
    addTask,
    deleteTask,
    updateSkillProgress,
    updateApplicationStatus,
    addApplication,
    resetDemoData,
  }
}
