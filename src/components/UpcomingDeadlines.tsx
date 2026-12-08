import { Link } from 'react-router-dom'
import type { StudyTask, TaskPriority } from '../types'
import { diffDays, priorityScore } from '../utils/planner'

interface UpcomingDeadlinesProps {
  tasks: StudyTask[]
  today: string
}

const PRIORITY_CHIPS: Record<
  TaskPriority,
  { label: string; classes: string; iconPath: string }
> = {
  high: {
    label: 'High',
    classes: 'border-rose-200 bg-rose-100 text-rose-900',
    iconPath:
      'M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126ZM12 15.75h.007v.008H12v-.008Z',
  },
  medium: {
    label: 'Medium',
    classes: 'border-amber-200 bg-amber-100 text-amber-900',
    iconPath:
      'M12 6v6h4.5m4.5 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z',
  },
  low: {
    label: 'Low',
    classes: 'border-slate-200 bg-slate-100 text-slate-800',
    iconPath:
      'm11.25 11.25.041-.02a.75.75 0 0 1 1.063.852l-.708 2.836a.75.75 0 0 0 1.063.853l.041-.021M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9-3.75h.008v.008H12V8.25Z',
  },
}

function formatDaysLeft(today: string, dueDate: string): {
  text: string
  classes: string
} {
  const days = diffDays(today, dueDate)
  if (days < 0) {
    return {
      text: 'Overdue',
      classes: 'bg-rose-700 text-white',
    }
  }
  if (days === 0) {
    return {
      text: 'Due today',
      classes: 'bg-amber-600 text-white',
    }
  }
  return {
    text: `${days} day${days === 1 ? '' : 's'}`,
    classes: 'bg-slate-200 text-slate-800',
  }
}

export function UpcomingDeadlines({ tasks, today }: UpcomingDeadlinesProps) {
  const upcoming = tasks
    .filter((task) => task.status !== 'done')
    .sort((a, b) => {
      const scoreDiff = priorityScore(b, today) - priorityScore(a, today)
      if (scoreDiff !== 0) return scoreDiff
      return a.dueDate.localeCompare(b.dueDate)
    })
    .slice(0, 3)

  return (
    <section
      aria-label="Upcoming Deadlines"
      className="min-w-0 space-y-4 rounded-xl border border-slate-200 bg-white p-5 shadow-xs"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-base font-semibold text-slate-900">
            Upcoming Deadlines
          </h2>
          <p className="text-xs text-slate-600">
            Top 3 incomplete tasks ranked by urgency and weightage
          </p>
        </div>
        <Link
          to="/planner"
          className="text-xs font-semibold text-indigo-700 hover:underline"
        >
          Open Planner →
        </Link>
      </div>

      {upcoming.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-6 text-center text-sm text-slate-600">
          All caught up! No upcoming deadlines right now.
        </div>
      ) : (
        <ul className="space-y-3">
          {upcoming.map((task) => {
            const chip = PRIORITY_CHIPS[task.priority]
            const dueBadge = formatDaysLeft(today, task.dueDate)

            return (
              <li key={task.id}>
                <Link
                  to="/planner"
                  className="block rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 transition hover:border-indigo-300 hover:bg-white"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span
                      className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-semibold ${chip.classes}`}
                    >
                      <svg
                        className="h-3.5 w-3.5"
                        fill="none"
                        viewBox="0 0 24 24"
                        strokeWidth={2}
                        stroke="currentColor"
                        aria-hidden="true"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d={chip.iconPath}
                        />
                      </svg>
                      <span>{chip.label}</span>
                    </span>

                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${dueBadge.classes}`}
                    >
                      {dueBadge.text}
                    </span>
                  </div>

                  <p className="mt-2 text-sm font-semibold text-slate-900">
                    {task.title}
                  </p>
                  <p className="mt-1 text-xs text-slate-600">
                    {task.subject} · Due {task.dueDate}
                  </p>
                </Link>
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}
