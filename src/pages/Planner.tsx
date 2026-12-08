import { useState, type FormEvent } from 'react'
import type { StudyTask } from '../types'
import { getRemainingStudyHours } from '../utils/planner'

interface PlannerProps {
  tasks: StudyTask[]
  onCycleStatus: (taskId: string) => void
  onAddTask: (task: Omit<StudyTask, 'id'>) => void
  onDeleteTask: (taskId: string) => void
  onResetTasks: () => void
}

const STATUS_STYLES: Record<StudyTask['status'], { label: string; classes: string }> = {
  todo: { label: 'To Do', classes: 'bg-slate-100 text-slate-700' },
  'in-progress': { label: 'In Progress', classes: 'bg-sky-100 text-sky-800' },
  done: { label: 'Done', classes: 'bg-emerald-100 text-emerald-800' },
}

const PRIORITY_STYLES: Record<StudyTask['priority'], string> = {
  high: 'text-rose-700 bg-rose-50 border-rose-200',
  medium: 'text-amber-700 bg-amber-50 border-amber-200',
  low: 'text-slate-600 bg-slate-50 border-slate-200',
}

export function Planner({
  tasks,
  onCycleStatus,
  onAddTask,
  onDeleteTask,
  onResetTasks,
}: PlannerProps) {
  const [statusFilter, setStatusFilter] = useState<'all' | StudyTask['status']>('all')
  const [title, setTitle] = useState('')
  const [subject, setSubject] = useState('')
  const [dueDate, setDueDate] = useState('2026-12-15')
  const [priority, setPriority] = useState<StudyTask['priority']>('medium')
  const [estimatedHours, setEstimatedHours] = useState('2')

  const filteredTasks = tasks.filter((t) =>
    statusFilter === 'all' ? true : t.status === statusFilter,
  )

  const remainingHours = getRemainingStudyHours(tasks)

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!title.trim() || !subject.trim()) return

    onAddTask({
      title: title.trim(),
      subject: subject.trim(),
      dueDate,
      priority,
      status: 'todo',
      estimatedHours: Math.max(0.5, Number(estimatedHours) || 1),
      category: 'revision',
    })

    setTitle('')
    setSubject('')
    setEstimatedHours('2')
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Study & Deadline Planner
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Track assignments, exam prep, and project milestones. Click status badges to progress
            tasks.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs">
            <span className="text-slate-500">Remaining Workload: </span>
            <span className="font-bold text-slate-900">{remainingHours} hrs</span>
          </div>
          <button
            type="button"
            onClick={onResetTasks}
            className="rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-xs transition hover:bg-slate-50"
          >
            Reset to sample data
          </button>
        </div>
      </div>

      {/* Add Task */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
        <h2 className="text-base font-semibold text-slate-900">Add Study Task / Deadline</h2>
        <form onSubmit={handleSubmit} className="mt-3 grid gap-3 sm:grid-cols-6">
          <input
            type="text"
            placeholder="Task title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
            className="rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none sm:col-span-2"
          />
          <input
            type="text"
            placeholder="Subject"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            required
            className="rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
          />
          <input
            type="date"
            aria-label="Due date"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
            className="rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
          />
          <div className="flex gap-2">
            <select
              aria-label="Priority"
              value={priority}
              onChange={(e) => setPriority(e.target.value as StudyTask['priority'])}
              className="w-full rounded-lg border border-slate-200 px-2 py-2 text-sm focus:border-indigo-500 focus:outline-none"
            >
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>
            <input
              type="number"
              step="0.5"
              min="0.5"
              aria-label="Estimated hours"
              value={estimatedHours}
              onChange={(e) => setEstimatedHours(e.target.value)}
              className="w-20 rounded-lg border border-slate-200 px-2 py-2 text-sm focus:border-indigo-500 focus:outline-none"
            />
          </div>
          <button
            type="submit"
            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-700"
          >
            Add Task
          </button>
        </form>
      </section>

      {/* Filter Tabs */}
      <div className="flex flex-wrap gap-2">
        {(['all', 'todo', 'in-progress', 'done'] as const).map((status) => (
          <button
            key={status}
            type="button"
            onClick={() => setStatusFilter(status)}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold capitalize transition ${
              statusFilter === status
                ? 'bg-slate-900 text-white'
                : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
            }`}
          >
            {status === 'all' ? 'All Tasks' : STATUS_STYLES[status].label}
          </button>
        ))}
      </div>

      {/* Task List */}
      <div className="space-y-3">
        {filteredTasks.map((task) => {
          const statusStyle = STATUS_STYLES[task.status]
          return (
            <div
              key={task.id}
              className="flex flex-col justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-xs sm:flex-row sm:items-center"
            >
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`rounded-md border px-2 py-0.5 text-[11px] font-semibold uppercase ${
                      PRIORITY_STYLES[task.priority]
                    }`}
                  >
                    {task.priority}
                  </span>
                  <span className="text-xs font-medium text-indigo-600">{task.subject}</span>
                  <span className="text-xs text-slate-400">·</span>
                  <span className="text-xs text-slate-500">Due {task.dueDate}</span>
                  <span className="text-xs text-slate-400">·</span>
                  <span className="text-xs text-slate-500">{task.estimatedHours}h</span>
                </div>
                <h3
                  className={`text-sm font-semibold ${
                    task.status === 'done' ? 'text-slate-400 line-through' : 'text-slate-900'
                  }`}
                >
                  {task.title}
                </h3>
              </div>

              <div className="flex items-center gap-2 self-end sm:self-center">
                <button
                  type="button"
                  onClick={() => onCycleStatus(task.id)}
                  className={`rounded-full px-3 py-1 text-xs font-semibold transition hover:opacity-85 ${statusStyle.classes}`}
                >
                  {statusStyle.label}
                </button>
                <button
                  type="button"
                  onClick={() => onDeleteTask(task.id)}
                  aria-label={`Delete ${task.title}`}
                  className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-500 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700"
                >
                  Delete
                </button>
              </div>
            </div>
          )
        })}

        {filteredTasks.length === 0 && (
          <div className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">
            No tasks match this filter.
          </div>
        )}
      </div>
    </div>
  )
}
