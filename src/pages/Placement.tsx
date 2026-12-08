import { useState } from 'react'
import { ApplicationPipeline } from '../components/placement/ApplicationPipeline'
import { ReadinessRadar } from '../components/placement/ReadinessRadar'
import { SkillForm } from '../components/placement/SkillForm'
import { SkillGaps } from '../components/placement/SkillGaps'
import { SkillList } from '../components/placement/SkillList'
import { WeeklyPlan } from '../components/placement/WeeklyPlan'
import type {
  ApplicationStatus,
  PlacementApplication,
  PlacementSkill,
} from '../types'
import {
  categoryBreakdown,
  skillGaps,
  weeklyPlan,
} from '../utils/placement'

interface PlacementProps {
  skills: PlacementSkill[]
  applications: PlacementApplication[]
  readinessPercentage: number
  onAddSkill: (skill: Omit<PlacementSkill, 'id'>) => void
  onUpdateSkill: (
    skillId: string,
    updates: Partial<Omit<PlacementSkill, 'id'>>,
  ) => void
  onDeleteSkill: (skillId: string) => void
  onResetSkills: () => void
  onUpdateApplicationStatus: (appId: string, status: ApplicationStatus) => void
  onAddApplication: (app: Omit<PlacementApplication, 'id'>) => void
  onDeleteApplication: (appId: string) => void
  onResetApplications: () => void
}

export function Placement({
  skills,
  applications,
  readinessPercentage,
  onAddSkill,
  onUpdateSkill,
  onDeleteSkill,
  onResetSkills,
  onUpdateApplicationStatus,
  onAddApplication,
  onDeleteApplication,
  onResetApplications,
}: PlacementProps) {
  const [hoursPerWeek, setHoursPerWeek] = useState(10)
  const [hoursInput, setHoursInput] = useState('10')
  const [hoursError, setHoursError] = useState<string | null>(null)

  const radarData = categoryBreakdown(skills)
  const gaps = skillGaps(skills)
  const plan = weeklyPlan(skills, hoursPerWeek)

  function handleHoursChange(rawValue: string) {
    setHoursInput(rawValue)
    const parsed = Number(rawValue)
    if (rawValue.trim() === '' || !Number.isFinite(parsed) || parsed <= 0 || parsed > 80) {
      setHoursError('Hours per week must be between 0.5 and 80.')
      return
    }
    setHoursError(null)
    setHoursPerWeek(parsed)
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Placement Readiness Tracker
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Track category readiness, prioritize skill gaps, plan weekly prep hours, and manage
            your application pipeline.
          </p>
        </div>

        <div className="flex flex-wrap items-start gap-3">
          <div className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 shadow-xs">
            <label
              htmlFor="hours-per-week"
              className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500"
            >
              Hours per week
            </label>
            <div className="mt-1 flex items-center gap-1.5">
              <input
                id="hours-per-week"
                type="number"
                step="0.5"
                min="0.5"
                max="80"
                value={hoursInput}
                onChange={(e) => handleHoursChange(e.target.value)}
                className="w-20 rounded-md border border-slate-200 px-2 py-1 text-sm font-semibold text-slate-900 focus:border-emerald-500 focus:outline-none"
              />
              <span className="text-xs font-medium text-slate-500">hrs/wk</span>
            </div>
            {hoursError && (
              <p role="alert" className="mt-1 text-xs text-rose-600">
                {hoursError}
              </p>
            )}
          </div>

          <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm font-bold text-emerald-800">
            Overall Readiness: {readinessPercentage}%
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <ReadinessRadar data={radarData} />
        <SkillGaps gaps={gaps} />
        <WeeklyPlan plan={plan} />
      </div>

      <SkillList
        skills={skills}
        onUpdateSkill={onUpdateSkill}
        onDeleteSkill={onDeleteSkill}
        onResetSkills={onResetSkills}
      >
        <SkillForm onAddSkill={onAddSkill} />
      </SkillList>

      <ApplicationPipeline
        applications={applications}
        onAddApplication={onAddApplication}
        onUpdateApplicationStatus={onUpdateApplicationStatus}
        onDeleteApplication={onDeleteApplication}
        onResetApplications={onResetApplications}
      />
    </div>
  )
}
