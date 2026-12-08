import type { AttendancePrediction, RiskLevel, SubjectAttendance } from '../types'

function sanitizeCounts(
  attended: number,
  total: number,
): { safeAttended: number; safeTotal: number } | null {
  if (!Number.isFinite(attended) || !Number.isFinite(total)) {
    return null
  }
  if (total <= 0 || attended < 0) {
    return { safeAttended: 0, safeTotal: Math.max(0, total) }
  }
  const safeTotal = total
  const safeAttended = Math.min(attended, safeTotal)
  return { safeAttended, safeTotal }
}

function sanitizeMinPercent(minPercent: number): number | null {
  if (!Number.isFinite(minPercent) || minPercent <= 0) {
    return null
  }
  return Math.min(100, minPercent)
}

export function classesCanSkip(
  attended: number,
  total: number,
  minPercent = 75,
): number {
  const counts = sanitizeCounts(attended, total)
  const min = sanitizeMinPercent(minPercent)
  if (!counts || min === null) return 0
  if (counts.safeTotal <= 0 || attended < 0) return 0
  if (min >= 100) return 0

  const numerator = counts.safeAttended * 100 - min * counts.safeTotal
  if (numerator <= 0) return 0
  return Math.floor(numerator / min)
}

export function classesNeeded(
  attended: number,
  total: number,
  minPercent = 75,
): number {
  const counts = sanitizeCounts(attended, total)
  const min = sanitizeMinPercent(minPercent)
  if (!counts || min === null) return 0
  if (counts.safeTotal <= 0) return 0
  if (min >= 100) return 0

  const deficit = min * counts.safeTotal - 100 * counts.safeAttended
  if (deficit <= 0) return 0

  return Math.ceil(deficit / (100 - min))
}

export function riskLevel(percent: number, minPercent = 75): RiskLevel {
  if (!Number.isFinite(percent) || percent < 0) {
    return 'danger'
  }
  const min = Number.isFinite(minPercent) ? Math.max(0, Math.min(100, minPercent)) : 75
  const safeThreshold = Math.min(100, min + 5)

  if (percent >= safeThreshold) {
    return 'safe'
  }
  if (percent >= min) {
    return 'warning'
  }
  return 'danger'
}

export function getAttendancePercentage(attended: number, total: number): number {
  if (!Number.isFinite(attended) || !Number.isFinite(total)) return 0
  if (total <= 0) return 100
  if (attended < 0) return 0
  const clampedAttended = Math.min(attended, total)
  return Math.round((clampedAttended / total) * 1000) / 10
}

export function predictAttendanceRisk(
  subject: SubjectAttendance,
  minPercentOverride?: number,
): AttendancePrediction {
  const target =
    minPercentOverride !== undefined
      ? minPercentOverride
      : subject.targetPercentage > 0
        ? subject.targetPercentage
        : 75

  const percentage = getAttendancePercentage(subject.attended, subject.total)

  if (subject.total <= 0) {
    return {
      percentage: 100,
      riskLevel: 'safe',
      safeToSkip: 0,
      classesNeeded: 0,
    }
  }

  return {
    percentage,
    riskLevel: riskLevel(percentage, target),
    safeToSkip: classesCanSkip(subject.attended, subject.total, target),
    classesNeeded: classesNeeded(subject.attended, subject.total, target),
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
