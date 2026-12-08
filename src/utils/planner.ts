import type { StudyTask } from '../types'

export function getRemainingStudyHours(tasks: StudyTask[]): number {
  return tasks
    .filter((task) => task.status !== 'done')
    .reduce((sum, task) => sum + task.estimatedHours, 0)
}

export function getOverdueTasksCount(
  tasks: StudyTask[],
  referenceDate = '2026-12-08',
): number {
  return tasks.filter(
    (task) => task.status !== 'done' && task.dueDate < referenceDate,
  ).length
}

export function computePlannerScore(
  tasks: StudyTask[],
  referenceDate = '2026-12-08',
): {
  score: number
  pendingCount: number
} {
  if (tasks.length === 0) {
    return { score: 100, pendingCount: 0 }
  }

  const doneCount = tasks.filter((t) => t.status === 'done').length
  const inProgressCount = tasks.filter((t) => t.status === 'in-progress').length
  const pendingCount = tasks.length - doneCount
  const overdueCount = getOverdueTasksCount(tasks, referenceDate)

  const progressRatio = (doneCount + inProgressCount * 0.5) / tasks.length
  const baseScore = progressRatio * 100
  const score = Math.max(0, Math.min(100, Math.round(baseScore - overdueCount * 10)))

  return { score, pendingCount }
}
