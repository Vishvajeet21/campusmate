import type {
  PlacementApplication,
  PlacementSkill,
  StudentHealthBreakdown,
  StudentHealthStatus,
  StudyTask,
  SubjectAttendance,
} from '../types'
import { computeAttendanceScore } from './attendance'
import { computePlacementScore } from './placement'
import { computePlannerScore } from './planner'

export function getHealthStatus(overall: number): StudentHealthStatus {
  if (overall >= 82) return 'Thriving'
  if (overall >= 68) return 'On Track'
  if (overall >= 50) return 'Needs Attention'
  return 'At Risk'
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

  return {
    overall,
    attendanceScore,
    plannerScore,
    placementScore,
    status: getHealthStatus(overall),
    atRiskSubjectsCount: atRiskCount,
    pendingTasksCount: pendingCount,
    readinessPercentage,
  }
}
