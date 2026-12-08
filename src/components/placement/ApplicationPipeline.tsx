import { useState, type FormEvent } from 'react'
import type { ApplicationStatus, PlacementApplication } from '../../types'
import {
  MAX_COMPANY_LENGTH,
  MAX_ROLE_LENGTH,
  isValidIsoDate,
} from '../../utils/validation'

interface ApplicationFormErrors {
  company?: string
  role?: string
  deadline?: string
}

function validateApplicationForm(values: {
  company: string
  role: string
  deadline: string
}): ApplicationFormErrors {
  const errors: ApplicationFormErrors = {}
  const trimmedCompany = values.company.trim()
  const trimmedRole = values.role.trim()
  const trimmedDeadline = values.deadline.trim()

  if (!trimmedCompany) {
    errors.company = 'Company is required.'
  } else if (trimmedCompany.length > MAX_COMPANY_LENGTH) {
    errors.company = `Company must be at most ${MAX_COMPANY_LENGTH} characters.`
  }

  if (!trimmedRole) {
    errors.role = 'Role is required.'
  } else if (trimmedRole.length > MAX_ROLE_LENGTH) {
    errors.role = `Role must be at most ${MAX_ROLE_LENGTH} characters.`
  }

  if (!trimmedDeadline || !isValidIsoDate(trimmedDeadline)) {
    errors.deadline = 'Enter a valid application deadline.'
  }

  return errors
}

interface ApplicationPipelineProps {
  applications: PlacementApplication[]
  onAddApplication: (app: Omit<PlacementApplication, 'id'>) => void
  onUpdateApplicationStatus: (appId: string, status: ApplicationStatus) => void
  onDeleteApplication: (appId: string) => void
  onResetApplications: () => void
}

export function ApplicationPipeline({
  applications,
  onAddApplication,
  onUpdateApplicationStatus,
  onDeleteApplication,
  onResetApplications,
}: ApplicationPipelineProps) {
  const [company, setCompany] = useState('')
  const [role, setRole] = useState('')
  const [deadline, setDeadline] = useState('2026-12-28')
  const [appErrors, setAppErrors] = useState<ApplicationFormErrors>({})

  function handleAddApp(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const validationErrors = validateApplicationForm({ company, role, deadline })
    setAppErrors(validationErrors)
    if (Object.keys(validationErrors).length > 0) return

    onAddApplication({
      company: company.trim(),
      role: role.trim(),
      status: 'applied',
      deadline: deadline.trim(),
    })

    setCompany('')
    setRole('')
    setAppErrors({})
  }

  return (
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

      <form noValidate onSubmit={handleAddApp} className="mt-3 grid gap-3 sm:grid-cols-4">
        <div>
          <label htmlFor="app-company" className="mb-1 block text-xs font-medium text-slate-700">
            Company
          </label>
          <input
            id="app-company"
            type="text"
            maxLength={MAX_COMPANY_LENGTH}
            placeholder="Company"
            value={company}
            onChange={(e) => setCompany(e.target.value)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
          />
          {appErrors.company && (
            <p role="alert" className="mt-1 text-xs text-rose-700">
              {appErrors.company}
            </p>
          )}
        </div>
        <div>
          <label htmlFor="app-role" className="mb-1 block text-xs font-medium text-slate-700">
            Role
          </label>
          <input
            id="app-role"
            type="text"
            maxLength={MAX_ROLE_LENGTH}
            placeholder="Role (e.g. SDE Intern)"
            value={role}
            onChange={(e) => setRole(e.target.value)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
          />
          {appErrors.role && (
            <p role="alert" className="mt-1 text-xs text-rose-700">
              {appErrors.role}
            </p>
          )}
        </div>
        <div>
          <label htmlFor="app-deadline" className="mb-1 block text-xs font-medium text-slate-700">
            Application deadline
          </label>
          <input
            id="app-deadline"
            type="date"
            value={deadline}
            onChange={(e) => setDeadline(e.target.value)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
          />
          {appErrors.deadline && (
            <p role="alert" className="mt-1 text-xs text-rose-700">
              {appErrors.deadline}
            </p>
          )}
        </div>
        <div className="flex items-end">
          <button
            type="submit"
            className="w-full rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-emerald-700"
          >
            Add Application
          </button>
        </div>
      </form>

      {applications.length === 0 ? (
        <div className="mt-4 rounded-xl border border-dashed border-slate-300 bg-slate-50 p-6 text-center text-sm text-slate-600">
          No applications tracked yet. Add an application above to start your pipeline.
        </div>
      ) : (
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-xs uppercase text-slate-600">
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
                  <td className="py-3 pr-4 text-slate-700">{app.role}</td>
                  <td className="py-3 pr-4 text-slate-600">{app.deadline}</td>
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
                      className="rounded-lg border border-slate-300 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-800"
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
                      className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 transition hover:border-rose-300 hover:bg-rose-50 hover:text-rose-800"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}
