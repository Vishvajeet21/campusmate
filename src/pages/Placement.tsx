import { useState, type FormEvent } from 'react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import type { ApplicationStatus, PlacementApplication, PlacementSkill } from '../types'
import { getSkillProgressPercentage } from '../utils/placement'

interface PlacementProps {
  skills: PlacementSkill[]
  applications: PlacementApplication[]
  readinessPercentage: number
  onUpdateSkill: (skillId: string, delta: number) => void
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
  onUpdateSkill,
  onDeleteSkill,
  onResetSkills,
  onUpdateApplicationStatus,
  onAddApplication,
  onDeleteApplication,
  onResetApplications,
}: PlacementProps) {
  const [company, setCompany] = useState('')
  const [role, setRole] = useState('')
  const [deadline, setDeadline] = useState('2026-12-28')

  const chartData = skills.map((skill) => ({
    name: skill.category,
    progress: getSkillProgressPercentage(skill),
  }))

  function handleAddApp(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!company.trim() || !role.trim()) return

    onAddApplication({
      company: company.trim(),
      role: role.trim(),
      status: 'applied',
      deadline,
    })

    setCompany('')
    setRole('')
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Placement Readiness Tracker
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Monitor DSA, core CS revision, projects, and active internship/job applications.
          </p>
        </div>
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2 text-sm font-bold text-emerald-800">
          Overall Readiness: {readinessPercentage}%
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Skill Progress */}
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base font-semibold text-slate-900">Preparation Milestones</h2>
            <button
              type="button"
              onClick={onResetSkills}
              className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-600 transition hover:bg-slate-50"
            >
              Reset skills
            </button>
          </div>
          <div className="mt-4 space-y-4">
            {skills.map((skill) => {
              const pct = getSkillProgressPercentage(skill)
              return (
                <div key={skill.id} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <div>
                      <span className="font-semibold text-slate-900">{skill.name}</span>
                      <span className="ml-2 text-slate-500">
                        ({skill.completed}/{skill.target})
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => onUpdateSkill(skill.id, -1)}
                        aria-label={`Decrease ${skill.name}`}
                        className="h-6 w-6 rounded border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-100"
                      >
                        -
                      </button>
                      <button
                        type="button"
                        onClick={() => onUpdateSkill(skill.id, 1)}
                        aria-label={`Increase ${skill.name}`}
                        className="h-6 w-6 rounded border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-100"
                      >
                        +
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteSkill(skill.id)}
                        aria-label={`Delete ${skill.name}`}
                        className="rounded border border-slate-200 px-1.5 py-0.5 text-[11px] font-medium text-slate-500 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700"
                      >
                        Del
                      </button>
                    </div>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-emerald-500 transition-all"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              )
            })}
          </div>
        </section>

        {/* Chart */}
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <h2 className="text-base font-semibold text-slate-900">Readiness by Category (%)</h2>
          <div className="mt-4 h-64 w-full">
            <ResponsiveContainer width="100%" height="100%" minWidth={200}>
              <BarChart data={chartData} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#475569' }} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 12, fill: '#475569' }} />
                <Tooltip />
                <Bar dataKey="progress" fill="#10b981" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>

      {/* Application Pipeline */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-base font-semibold text-slate-900">Application Pipeline</h2>
          <button
            type="button"
            onClick={onResetApplications}
            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-600 transition hover:bg-slate-50"
          >
            Reset applications
          </button>
        </div>

        <form onSubmit={handleAddApp} className="mt-3 grid gap-3 sm:grid-cols-4">
          <input
            type="text"
            placeholder="Company"
            value={company}
            onChange={(e) => setCompany(e.target.value)}
            required
            className="rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
          />
          <input
            type="text"
            placeholder="Role (e.g. SDE Intern)"
            value={role}
            onChange={(e) => setRole(e.target.value)}
            required
            className="rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
          />
          <input
            type="date"
            aria-label="Application deadline"
            value={deadline}
            onChange={(e) => setDeadline(e.target.value)}
            className="rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
          />
          <button
            type="submit"
            className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-emerald-700"
          >
            Add Application
          </button>
        </form>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
                <th className="py-2 pr-4">Company</th>
                <th className="py-2 pr-4">Role</th>
                <th className="py-2 pr-4">Deadline</th>
                <th className="py-2 pr-4">Stage</th>
                <th className="py-2 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {applications.map((app) => (
                <tr key={app.id}>
                  <td className="py-3 pr-4 font-semibold text-slate-900">{app.company}</td>
                  <td className="py-3 pr-4 text-slate-600">{app.role}</td>
                  <td className="py-3 pr-4 text-slate-500">{app.deadline}</td>
                  <td className="py-3 pr-4">
                    <select
                      aria-label={`Stage for ${app.company}`}
                      value={app.status}
                      onChange={(e) =>
                        onUpdateApplicationStatus(
                          app.id,
                          e.target.value as ApplicationStatus,
                        )
                      }
                      className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700"
                    >
                      <option value="wishlist">Wishlist</option>
                      <option value="applied">Applied</option>
                      <option value="interview">Interview</option>
                      <option value="offer">Offer</option>
                    </select>
                  </td>
                  <td className="py-3 text-right">
                    <button
                      type="button"
                      onClick={() => onDeleteApplication(app.id)}
                      aria-label={`Delete ${app.company}`}
                      className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-500 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}
