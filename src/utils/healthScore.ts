import type {
  AlertSeverity,
  DashboardAlert,
  PlacementApplication,
  PlacementSkill,
  StudentHealthBreakdown,
  StudentHealthResult,
  StudentHealthStatus,
  StudyTask,
  SubjectAttendance,
} from '../types'
import {
  classesCanSkip,
  classesNeeded,
  computeAttendanceScore,
  getAttendancePercentage,
  riskLevel,
} from './attendance'
import { readinessScore, skillGaps } from './placement'
import {
  detectClashes,
  diffDays,
  getOverdueTasksCount,
  planProgress,
} from './planner'

export function getHealthStatus(score: number): StudentHealthStatus {
  if (score >= 85) return 'Excellent'
  if (score >= 70) return 'Good'
  if (score >= 50) return 'Needs Focus'
  return 'At Risk'
}

function computeTaskHealthScore(tasks: StudyTask[], today: string): number {
  if (tasks.length === 0) return 100

  const progress = planProgress(tasks)
  const doneCount = tasks.filter((t) => t.status === 'done').length
  const inProgressCount = tasks.filter((t) => t.status === 'in-progress').length

  const hoursRatio =
    progress.plannedHours > 0
      ? progress.completedHours / progress.plannedHours
      : doneCount / tasks.length
  const taskRatio = (doneCount + inProgressCount * 0.5) / tasks.length

  const base = (hoursRatio * 0.6 + taskRatio * 0.4) * 100
  const overdueCount = getOverdueTasksCount(tasks, today)
  const dueSoonIncomplete = tasks.filter((task) => {
    if (task.status === 'done') return false
    const days = diffDays(today, task.dueDate)
    return days >= 0 && days <= 2
  }).length

  const pressurePenalty = overdueCount * 15 + dueSoonIncomplete * 4
  return Math.max(0, Math.min(100, Math.round(base - pressurePenalty)))
}

export function studentHealthScore(
  subjects: SubjectAttendance[],
  tasks: StudyTask[],
  skills: PlacementSkill[],
  today: string,
): StudentHealthResult {
  if (subjects.length === 0 && tasks.length === 0 && skills.length === 0) {
    return {
      score: 0,
      label: 'At Risk',
      attendanceScore: 0,
      plannerScore: 0,
      placementScore: 0,
      contributions: {
        attendance: 0,
        planner: 0,
        placement: 0,
      },
    }
  }

  const attendanceScore =
    subjects.length === 0 ? 100 : computeAttendanceScore(subjects).score
  const plannerScore = computeTaskHealthScore(tasks, today)
  const placementScore = skills.length === 0 ? 0 : readinessScore(skills)

  const attendanceContribution = Math.round(attendanceScore * 0.35 * 10) / 10
  const plannerContribution = Math.round(plannerScore * 0.35 * 10) / 10
  const placementContribution = Math.round(placementScore * 0.3 * 10) / 10

  const rawScore =
    attendanceScore * 0.35 + plannerScore * 0.35 + placementScore * 0.3
  const score = Number.isFinite(rawScore)
    ? Math.max(0, Math.min(100, Math.round(rawScore)))
    : 0

  return {
    score,
    label: getHealthStatus(score),
    attendanceScore,
    plannerScore,
    placementScore,
    contributions: {
      attendance: attendanceContribution,
      planner: plannerContribution,
      placement: placementContribution,
    },
  }
}

const SEVERITY_ORDER: Record<AlertSeverity, number> = {
  high: 0,
  medium: 1,
  low: 2,
}

export function generateAlerts(
  subjects: SubjectAttendance[],
  tasks: StudyTask[],
  skills: PlacementSkill[],
  today: string,
  minPercent = 75,
): DashboardAlert[] {
  const alerts: DashboardAlert[] = []

  // 1. Attendance alerts
  for (const subject of subjects) {
    if (subject.total <= 0) continue
    const pct = getAttendancePercentage(subject.attended, subject.total)
    const level = riskLevel(pct, minPercent)

    if (level === 'danger') {
      const needed = classesNeeded(subject.attended, subject.total, minPercent)
      alerts.push({
        id: `att-danger-${subject.id}`,
        severity: 'high',
        message: `${subject.name} (${subject.code}) attendance is ${pct}%: attend the next ${needed} class${
          needed === 1 ? '' : 'es'
        }`,
        link: '/attendance',
      })
    } else if (level === 'warning') {
      const skip = classesCanSkip(subject.attended, subject.total, minPercent)
      alerts.push({
        id: `att-warn-${subject.id}`,
        severity: 'medium',
        message: `${subject.name} (${subject.code}) attendance is ${pct}%: ${skip} safe skip${
          skip === 1 ? '' : 's'
        } left`,
        link: '/attendance',
      })
    }
  }

  // 2. Planner alerts
  const overdueTasks = tasks.filter(
    (task) => task.status !== 'done' && task.dueDate < today,
  )
  if (overdueTasks.length > 0) {
    alerts.push({
      id: 'planner-overdue',
      severity: 'high',
      message: `${overdueTasks.length} task${
        overdueTasks.length === 1 ? ' is' : 's are'
      } overdue`,
      link: '/planner',
    })
  }

  const clashes = detectClashes(tasks)
  if (clashes.length > 0) {
    alerts.push({
      id: `planner-clash-${clashes[0].date}`,
      severity: 'high',
      message: `Schedule clash on ${clashes[0].date}: ${clashes[0].reasons.join(' ')}`,
      link: '/planner',
    })
  }

  const upcomingExams = tasks
    .filter((task) => {
      if (task.status === 'done' || task.category !== 'exam') return false
      const days = diffDays(today, task.dueDate)
      return days >= 0 && days <= 7
    })
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate))

  const progress = planProgress(tasks)
  if (upcomingExams.length > 0 && progress.percentage < 75) {
    const nextExam = upcomingExams[0]
    const days = diffDays(today, nextExam.dueDate)
    const timeLabel =
      days === 0 ? 'is today' : `in ${days} day${days === 1 ? '' : 's'}`
    alerts.push({
      id: `planner-exam-${nextExam.id}`,
      severity: days <= 2 ? 'high' : 'medium',
      message: `${nextExam.subject} exam ${timeLabel} and only ${progress.percentage}% of planned hours are done`,
      link: '/planner',
    })
  } else {
    const dueSoon = tasks.filter((task) => {
      if (task.status === 'done') return false
      const days = diffDays(today, task.dueDate)
      return days >= 0 && days <= 1
    })
    if (dueSoon.length > 0) {
      alerts.push({
        id: 'planner-due-soon',
        severity: 'medium',
        message: `${dueSoon.length} task${
          dueSoon.length === 1 ? ' is' : 's are'
        } due within 24 hours`,
        link: '/planner',
      })
    }
  }

  // 3. Placement gap alert
  const gaps = skillGaps(skills)
  if (gaps.length > 0) {
    const topGap = gaps[0]
    alerts.push({
      id: `placement-gap-${topGap.id}`,
      severity: topGap.gap >= 3 ? 'medium' : 'low',
      message: `${topGap.name} (${topGap.category}) is your biggest placement gap`,
      link: '/placement',
    })
  }

  return alerts.sort(
    (a, b) => SEVERITY_ORDER[a.severity] - SEVERITY_ORDER[b.severity],
  )
}

export function computeStudentHealthScore(params: {
  subjects: SubjectAttendance[]
  tasks: StudyTask[]
  skills: PlacementSkill[]
  applications: PlacementApplication[]
  referenceDate?: string
}): StudentHealthBreakdown {
  const today = params.referenceDate ?? new Date().toISOString().slice(0, 10)
  const result = studentHealthScore(
    params.subjects,
    params.tasks,
    params.skills,
    today,
  )
  const { atRiskCount } = computeAttendanceScore(params.subjects)
  const pendingTasksCount = params.tasks.filter((t) => t.status !== 'done').length

  return {
    ...result,
    overall: result.score,
    status: result.label,
    atRiskSubjectsCount: atRiskCount,
    pendingTasksCount,
    readinessPercentage: result.placementScore,
  }
}
