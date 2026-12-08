import type {
  ClashWarning,
  PlanProgressSummary,
  StudyPlanDay,
  StudyPlanResult,
  StudyTask,
  UnscheduledTaskHours,
} from '../types'

const MS_PER_DAY = 86_400_000

function roundHours(value: number): number {
  return Math.round(value * 100) / 100
}

function parseIsoDayNumber(isoDate: string): number | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate)
  if (!match) return null
  const year = Number(match[1])
  const month = Number(match[2])
  const day = Number(match[3])
  return Math.floor(Date.UTC(year, month - 1, day) / MS_PER_DAY)
}

function addDays(isoDate: string, offsetDays: number): string {
  const dayNum = parseIsoDayNumber(isoDate)
  if (dayNum === null) return isoDate
  const utc = new Date((dayNum + offsetDays) * MS_PER_DAY)
  const y = utc.getUTCFullYear()
  const m = String(utc.getUTCMonth() + 1).padStart(2, '0')
  const d = String(utc.getUTCDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export function diffDays(fromIsoDate: string, toIsoDate: string): number {
  const fromDay = parseIsoDayNumber(fromIsoDate)
  const toDay = parseIsoDayNumber(toIsoDate)
  if (fromDay === null || toDay === null) return 0
  return toDay - fromDay
}

export function priorityScore(task: StudyTask, today: string): number {
  const weightage = Number.isFinite(task.weightage)
    ? Math.max(1, Math.min(10, task.weightage))
    : 5
  const effort = Number.isFinite(task.effortHours) ? Math.max(0, task.effortHours) : 0
  const daysUntilDue = diffDays(today, task.dueDate)
  const effortBonus = Math.min(20, Math.round(effort * 2))

  if (daysUntilDue < 0) {
    return 1000 + Math.abs(daysUntilDue) * 20 + weightage * 10 + effortBonus
  }

  const urgency = Math.round(100 / (daysUntilDue + 1))
  return urgency + weightage * 10 + effortBonus
}

export function sortByPriority(tasks: StudyTask[], today: string): StudyTask[] {
  return [...tasks].sort((a, b) => {
    const aDone = a.status === 'done'
    const bDone = b.status === 'done'
    if (aDone !== bDone) return aDone ? 1 : -1

    const scoreDiff = priorityScore(b, today) - priorityScore(a, today)
    if (scoreDiff !== 0) return scoreDiff

    const dateDiff = a.dueDate.localeCompare(b.dueDate)
    if (dateDiff !== 0) return dateDiff

    return a.title.localeCompare(b.title)
  })
}

export function detectClashes(tasks: StudyTask[]): ClashWarning[] {
  const activeTasks = tasks.filter((task) => task.status !== 'done')
  const grouped = new Map<string, StudyTask[]>()

  for (const task of activeTasks) {
    const list = grouped.get(task.dueDate)
    if (list) {
      list.push(task)
    } else {
      grouped.set(task.dueDate, [task])
    }
  }

  const warnings: ClashWarning[] = []

  for (const [date, dayTasks] of grouped.entries()) {
    const totalHours = roundHours(
      dayTasks.reduce((sum, task) => sum + Math.max(0, task.effortHours), 0),
    )
    const examCount = dayTasks.filter((task) => task.category === 'exam').length
    const exceedsHours = totalHours > 8
    const multipleExams = examCount >= 2

    if (!exceedsHours && !multipleExams) continue

    const reasons: string[] = []
    if (exceedsHours) {
      reasons.push(`Total estimated effort is ${totalHours}h (exceeds 8h limit).`)
    }
    if (multipleExams) {
      reasons.push(`${examCount} exams fall on the same day.`)
    }

    warnings.push({
      date,
      totalHours,
      examCount,
      exceedsHours,
      multipleExams,
      reasons,
      taskIds: dayTasks.map((task) => task.id),
    })
  }

  return warnings.sort((a, b) => a.date.localeCompare(b.date))
}

export function generateStudyPlan(
  tasks: StudyTask[],
  today: string,
  hoursPerDay: number,
): StudyPlanResult {
  const dailyCapacity =
    Number.isFinite(hoursPerDay) && hoursPerDay > 0 ? roundHours(hoursPerDay) : 0

  const days: StudyPlanDay[] = Array.from({ length: 7 }, (_, idx) => ({
    date: addDays(today, idx),
    plannedHours: 0,
    capacityHours: dailyCapacity,
    allocations: [],
  }))

  const incompleteTasks = tasks
    .filter((task) => task.status !== 'done' && task.effortHours > 0)
    .sort((a, b) => {
      const dateDiff = a.dueDate.localeCompare(b.dueDate)
      if (dateDiff !== 0) return dateDiff
      return priorityScore(b, today) - priorityScore(a, today)
    })

  const unscheduledTasks: UnscheduledTaskHours[] = []
  let totalPlannedHours = 0
  let totalUnscheduledHours = 0

  for (const task of incompleteTasks) {
    let remaining = roundHours(task.effortHours)
    const daysUntilDue = diffDays(today, task.dueDate)
    const maxDayIndex = Math.min(6, Math.max(0, daysUntilDue))

    for (let dayIdx = 0; dayIdx <= maxDayIndex && remaining > 0; dayIdx += 1) {
      const daySlot = days[dayIdx]
      const freeHours = roundHours(daySlot.capacityHours - daySlot.plannedHours)
      if (freeHours <= 0) continue

      const allocated = roundHours(Math.min(remaining, freeHours))
      if (allocated <= 0) continue

      daySlot.plannedHours = roundHours(daySlot.plannedHours + allocated)
      daySlot.allocations.push({
        taskId: task.id,
        title: task.title,
        subject: task.subject,
        dueDate: task.dueDate,
        hours: allocated,
      })

      remaining = roundHours(remaining - allocated)
      totalPlannedHours = roundHours(totalPlannedHours + allocated)
    }

    if (remaining > 0) {
      totalUnscheduledHours = roundHours(totalUnscheduledHours + remaining)
      unscheduledTasks.push({
        taskId: task.id,
        title: task.title,
        dueDate: task.dueDate,
        unscheduledHours: remaining,
      })
    }
  }

  return {
    days,
    totalPlannedHours,
    totalUnscheduledHours,
    unscheduledTasks,
  }
}

export function planProgress(tasks: StudyTask[]): PlanProgressSummary {
  const plannedHours = roundHours(
    tasks.reduce((sum, task) => sum + Math.max(0, task.effortHours), 0),
  )
  const completedHours = roundHours(
    tasks
      .filter((task) => task.status === 'done')
      .reduce((sum, task) => sum + Math.max(0, task.effortHours), 0),
  )
  const remainingHours = roundHours(Math.max(0, plannedHours - completedHours))
  const percentage =
    plannedHours <= 0 ? 0 : Math.round((completedHours / plannedHours) * 100)

  return {
    completedHours,
    plannedHours,
    remainingHours,
    percentage,
  }
}

export function getRemainingStudyHours(tasks: StudyTask[]): number {
  return planProgress(tasks).remainingHours
}

export function getOverdueTasksCount(tasks: StudyTask[], today: string): number {
  return tasks.filter((task) => task.status !== 'done' && task.dueDate < today).length
}

function getLocalTodayIso(): string {
  const now = new Date()
  const y = now.getFullYear()
  const m = String(now.getMonth() + 1).padStart(2, '0')
  const d = String(now.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export function computePlannerScore(
  tasks: StudyTask[],
  today = getLocalTodayIso(),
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
  const overdueCount = getOverdueTasksCount(tasks, today)

  const progressRatio = (doneCount + inProgressCount * 0.5) / tasks.length
  const baseScore = progressRatio * 100
  const score = Math.max(0, Math.min(100, Math.round(baseScore - overdueCount * 10)))

  return { score, pendingCount }
}
