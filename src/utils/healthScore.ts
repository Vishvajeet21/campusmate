import type { PlacementApplication, PlacementSkill, StudyTask, SubjectAttendance } from '../data/mockData'

export type RiskLevel = 'safe' | 'warning' | 'danger'

export interface AttendancePrediction {
  percentage: number
  riskLevel: RiskLevel
  safeToSkip: number
  classesNeeded: number
}

export interface StudentHealthBreakdown {
  overall: number
  attendanceScore: number
  plannerScore: number
  placementScore: number
  status: 'Thriving' | 'On Track' | 'Needs Attention' | 'At Risk'
  atRiskSubjectsCount: number
  pendingTasksCount: number
  readinessPercentage: number
}

export function getAttendancePercentage(attended: number, total: number): number {
  if (total <= 0) return 100
  return Math.round((attended / total) * 1000) / 10
}

export function predictAttendanceRisk(subject: SubjectAttendance): AttendancePrediction {
  const target = subject.targetPercentage > 0 ? subject.targetPercentage : 75
  const percentage = getAttendancePercentage(subject.attended, subject.total)

  if (subject.total === 0) {
    return {
      percentage: 100,
      riskLevel: 'safe',
      safeToSkip: 0,
      classesNeeded: 0,
    }
  }

  let riskLevel: RiskLevel = 'safe'
  if (percentage < target) {
    riskLevel = 'danger'
  } else if (percentage < target + 5) {
    riskLevel = 'warning'
  }

  const safeToSkip =
    percentage >= target
      ? Math.max(0, Math.floor((subject.attended * 100) / target - subject.total))
      : 0

  const classesNeeded =
    percentage < target && target < 100
      ? Math.max(
          1,
          Math.ceil((target * subject.total - 100 * subject.attended) / (100 - target)),
        )
      : 0

  return {
    percentage,
    riskLevel,
    safeToSkip,
    classesNeeded,
  }
}

export function computeAttendanceScore(subjects: SubjectAttendance[]): {
  score: number
  atRiskCount: number
} {
  if (subjects.length === 0) {
    return { score: 100, atRiskCount: 0 }
  }

  let totalPct = 0
  let atRiskCount = 0

  for (const subject of subjects) {
    const prediction = predictAttendanceRisk(subject)
    totalPct += prediction.percentage
    if (prediction.riskLevel === 'danger') {
      atRiskCount += 1
    }
  }

  const avgPct = totalPct / subjects.length
  const penalty = atRiskCount * 6
  const score = Math.max(0, Math.min(100, Math.round(avgPct - penalty)))
  return { score, atRiskCount }
}

export function computePlannerScore(tasks: StudyTask[], referenceDate = '2026-12-08'): {
  score: number
  pendingCount: number
} {
  if (tasks.length === 0) {
    return { score: 100, pendingCount: 0 }
  }

  const doneCount = tasks.filter((t) => t.status === 'done').length
  const inProgressCount = tasks.filter((t) => t.status === 'in-progress').length
  const pendingCount = tasks.length - doneCount
  const overdueCount = tasks.filter(
    (t) => t.status !== 'done' && t.dueDate < referenceDate,
  ).length

  const progressRatio = (doneCount + inProgressCount * 0.5) / tasks.length
  const baseScore = progressRatio * 100
  const score = Math.max(0, Math.min(100, Math.round(baseScore - overdueCount * 10)))

  return { score, pendingCount }
}

export function computePlacementScore(
  skills: PlacementSkill[],
  applications: PlacementApplication[],
): { score: number; readinessPercentage: number } {
  const skillCompletion =
    skills.length === 0
      ? 0
      : skills.reduce((acc, s) => acc + Math.min(1, s.completed / Math.max(1, s.target)), 0) /
        skills.length

  const readinessPercentage = Math.round(skillCompletion * 100)
  const activeAppsBonus = Math.min(
    15,
    applications.filter((a) => a.status !== 'wishlist').length * 4,
  )

  const score = Math.max(0, Math.min(100, Math.round(readinessPercentage * 0.85 + activeAppsBonus)))
  return { score, readinessPercentage }
}

export function computeStudentHealthScore(params: {
  subjects: SubjectAttendance[]
  tasks: StudyTask[]
  skills: PlacementSkill[]
  applications: PlacementApplication[]
  referenceDate?: string
}): StudentHealthBreakdown {
  const { score: attendanceScore, atRiskCount } = computeAttendanceScore(params.subjects)
  const { score: plannerScore, pendingCount } = computePlannerScore(
    params.tasks,
    params.referenceDate,
  )
  const { score: placementScore, readinessPercentage } = computePlacementScore(
    params.skills,
    params.applications,
  )

  const overall = Math.round(
    attendanceScore * 0.4 + plannerScore * 0.3 + placementScore * 0.3,
  )

  let status: StudentHealthBreakdown['status'] = 'At Risk'
  if (overall >= 82) {
    status = 'Thriving'
  } else if (overall >= 68) {
    status = 'On Track'
  } else if (overall >= 50) {
    status = 'Needs Attention'
  }

  return {
    overall,
    attendanceScore,
    plannerScore,
    placementScore,
    status,
    atRiskSubjectsCount: atRiskCount,
    pendingTasksCount: pendingCount,
    readinessPercentage,
  }
}
