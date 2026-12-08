import type { AttendancePrediction, RiskLevel, SubjectAttendance } from '../types'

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
