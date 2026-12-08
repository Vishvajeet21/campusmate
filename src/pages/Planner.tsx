import { useState, type FormEvent } from 'react'
import { addDaysToIsoDate, getTodayDateString } from '../data/mockData'
import type { StudyTask, TaskCategory, TaskPriority, TaskStatus } from '../types'
import {
  detectClashes,
  generateStudyPlan,
  planProgress,
  priorityScore,
  sortByPriority,
} from '../utils/planner'
import {
  MAX_EFFORT_HOURS,
  MAX_SUBJECT_LENGTH,
  MAX_TITLE_LENGTH,
  isValidIsoDate,
} from '../utils/validation'

interface PlannerProps {
  tasks: StudyTask[]
  onCycleStatus: (taskId: string) => void
  onAddTask: (task: Omit<StudyTask, 'id'>) => void
  onDeleteTask: (taskId: string) => void
  onResetTasks: () => void
}

interface TaskFormErrors {
  title?: string
  subject?: string
  dueDate?: string
  weightage?: string
  effortHours?: string
}

const STATUS_STYLES: Record<TaskStatus, { label: string; classes: string }> = {
  todo: { label: 'To Do', classes: 'bg-slate-100 text-slate-700' },
  'in-progress': { label: 'In Progress', classes: 'bg-sky-100 text-sky-800' },
  done: { label: 'Done', classes: 'bg-emerald-100 text-emerald-800' },
}

const PRIORITY_STYLES: Record<TaskPriority, string> = {
  high: 'text-rose-700 bg-rose-50 border-rose-200',
  medium: 'text-amber-700 bg-amber-50 border-amber-200',
  low: 'text-slate-600 bg-slate-50 border-slate-200',
}

function validateTaskForm(
  values: {
    title: string
    subject: string
    dueDate: string
    weightage: string
    effortHours: string
  },
  today: string,
): TaskFormErrors {
  const errors: TaskFormErrors = {}
  const trimmedTitle = values.title.trim()
  const trimmedSubject = values.subject.trim()
  const trimmedDue = values.dueDate.trim()

  if (!trimmedTitle) {
    errors.title = 'Task title is required.'
  } else if (trimmedTitle.length > MAX_TITLE_LENGTH) {
    errors.title = `Task title must be at most ${MAX_TITLE_LENGTH} characters.`
  }

  if (!trimmedSubject) {
    errors.subject = 'Subject is required.'
  } else if (trimmedSubject.length > MAX_SUBJECT_LENGTH) {
    errors.subject = `Subject must be at most ${MAX_SUBJECT_LENGTH} characters.`
  }

  if (!trimmedDue) {
    errors.dueDate = 'Due date is required.'
  } else if (!isValidIsoDate(trimmedDue)) {
    errors.dueDate = 'Enter a valid due date.'
  } else if (trimmedDue < today) {
    errors.dueDate = 'Due date cannot be in the past.'
  }

  const weightNum = Number(values.weightage)
  if (
    values.weightage.trim() === '' ||
    !Number.isFinite(weightNum) ||
    weightNum < 1 ||
    weightNum > 10
  ) {
    errors.weightage = 'Weightage must be between 1 and 10.'
  }

  const effortNum = Number(values.effortHours)
  if (
    values.effortHours.trim() === '' ||
    !Number.isFinite(effortNum) ||
    effortNum <= 0
  ) {
    errors.effortHours = 'Effort must be greater than 0 hours.'
  } else if (effortNum > MAX_EFFORT_HOURS) {
    errors.effortHours = `Effort must be at most ${MAX_EFFORT_HOURS} hours.`
  }

  return errors
}

export function Planner({
  tasks,
  onCycleStatus,
  onAddTask,
  onDeleteTask,
  onResetTasks,
}: PlannerProps) {
  const today = getTodayDateString()
  const [statusFilter, setStatusFilter] = useState<'all' | TaskStatus>('all')
  const [hoursPerDay, setHoursPerDay] = useState(4)
  const [hoursPerDayInput, setHoursPerDayInput] = useState('4')
  const [hoursPerDayError, setHoursPerDayError] = useState<string | null>(null)

  const [title, setTitle] = useState('')
  const [subject, setSubject] = useState('')
  const [dueDate, setDueDate] = useState(() => addDaysToIsoDate(today, 2))
  const [priority, setPriority] = useState<TaskPriority>('medium')
  const [category, setCategory] = useState<TaskCategory>('revision')
  const [weightage, setWeightage] = useState('6')
  const [effortHours, setEffortHours] = useState('2')
  const [formErrors, setFormErrors] = useState<TaskFormErrors>({})

  const sortedTasks = sortByPriority(tasks, today)
  const filteredTasks = sortedTasks.filter((t) =>
    statusFilter === 'all' ? true : t.status === statusFilter,
  )

  const clashes = detectClashes(tasks)
  const studyPlan = generateStudyPlan(tasks, today, hoursPerDay)
  const progress = planProgress(tasks)

  function handleHoursPerDayChange(rawValue: string) {
    setHoursPerDayInput(rawValue)
    const parsed = Number(rawValue)
    if (rawValue.trim() === '' || !Number.isFinite(parsed) || parsed <= 0 || parsed > 16) {
      setHoursPerDayError('Hours per day must be between 0.5 and 16.')
      return
    }
    setHoursPerDayError(null)
    setHoursPerDay(parsed)
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const validationErrors = validateTaskForm(
      { title, subject, dueDate, weightage, effortHours },
      today,
    )
    setFormErrors(validationErrors)
    if (Object.keys(validationErrors).length > 0) return

    const weightNum = Math.round(Number(weightage))
    const effortNum = Number(effortHours)

    onAddTask({
      title: title.trim(),
      subject: subject.trim(),
      dueDate,
      priority,
      status: 'todo',
      effortHours: effortNum,
      weightage: weightNum,
      category,
    })

    setTitle('')
    setSubject('')
    setDueDate(addDaysToIsoDate(today, 2))
    setWeightage('6')
    setEffortHours('2')
    setFormErrors({})
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Study & Deadline Planner
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Priority-ranked tasks, clash detection, and an automated 7-day study schedule.
          </p>
        </div>

        <div className="flex flex-wrap items-start gap-3">
          <div className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 shadow-xs">
            <label
              htmlFor="hours-per-day"
              className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500"
            >
              Hours per day
            </label>
            <div className="mt-1 flex items-center gap-1.5">
              <input
                id="hours-per-day"
                type="number"
                step="0.5"
                min="0.5"
                max="16"
                value={hoursPerDayInput}
                onChange={(e) => handleHoursPerDayChange(e.target.value)}
                className="w-20 rounded-md border border-slate-200 px-2 py-1 text-sm font-semibold text-slate-900 focus:border-indigo-500 focus:outline-none"
              />
              <span className="text-xs font-medium text-slate-500">hrs/day</span>
            </div>
            {hoursPerDayError && (
              <p role="alert" className="mt-1 text-xs text-rose-600">
                {hoursPerDayError}
              </p>
            )}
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

      {/* Plan Progress Summary */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
          <div>
            <h2 className="font-semibold text-slate-900">Study Plan Progress</h2>
            <p className="text-xs text-slate-500">
              {progress.completedHours}h completed of {progress.plannedHours}h planned (
              {progress.remainingHours}h remaining)
            </p>
          </div>
          <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-bold text-indigo-700">
            {progress.percentage}% Complete
          </span>
        </div>
        <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
          <div
            className="h-full rounded-full bg-indigo-600 transition-all"
            style={{ width: `${progress.percentage}%` }}
          />
        </div>
      </section>

      {/* Clash Warnings */}
      {clashes.length > 0 && (
        <section
          aria-label="Schedule clash warnings"
          className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-amber-950"
        >
          <h2 className="text-sm font-bold text-amber-900">
            Schedule Clash Warnings ({clashes.length})
          </h2>
          <ul className="mt-2 space-y-1.5 text-xs">
            {clashes.map((clash) => (
              <li key={clash.date} className="flex flex-wrap items-center gap-2">
                <span className="rounded bg-amber-200/70 px-2 py-0.5 font-semibold">
                  {clash.date}
                </span>
                <span>{clash.reasons.join(' ')}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Add Task */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
        <h2 className="text-base font-semibold text-slate-900">Add Study Task / Deadline</h2>
        <form noValidate onSubmit={handleSubmit} className="mt-3 grid gap-3 sm:grid-cols-6">
          <div className="sm:col-span-2">
            <label htmlFor="task-title" className="mb-1 block text-xs font-medium text-slate-600">
              Task Title
            </label>
            <input
              id="task-title"
              type="text"
              maxLength={MAX_TITLE_LENGTH}
              placeholder="e.g. Revise Graph Algorithms"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
            />
            {formErrors.title && (
              <p role="alert" className="mt-1 text-xs text-rose-600">
                {formErrors.title}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="task-subject" className="mb-1 block text-xs font-medium text-slate-600">
              Subject
            </label>
            <input
              id="task-subject"
              type="text"
              maxLength={MAX_SUBJECT_LENGTH}
              placeholder="e.g. CS301"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
            />
            {formErrors.subject && (
              <p role="alert" className="mt-1 text-xs text-rose-600">
                {formErrors.subject}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="task-due-date" className="mb-1 block text-xs font-medium text-slate-600">
              Due Date
            </label>
            <input
              id="task-due-date"
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
            />
            {formErrors.dueDate && (
              <p role="alert" className="mt-1 text-xs text-rose-600">
                {formErrors.dueDate}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="task-weightage"
              className="mb-1 block text-xs font-medium text-slate-600"
            >
              Weightage (1–10)
            </label>
            <input
              id="task-weightage"
              type="number"
              min="1"
              max="10"
              value={weightage}
              onChange={(e) => setWeightage(e.target.value)}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
            />
            {formErrors.weightage && (
              <p role="alert" className="mt-1 text-xs text-rose-600">
                {formErrors.weightage}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="task-effort" className="mb-1 block text-xs font-medium text-slate-600">
              Effort (hrs)
            </label>
            <input
              id="task-effort"
              type="number"
              step="0.5"
              min="0.5"
              value={effortHours}
              onChange={(e) => setEffortHours(e.target.value)}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
            />
            {formErrors.effortHours && (
              <p role="alert" className="mt-1 text-xs text-rose-600">
                {formErrors.effortHours}
              </p>
            )}
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="task-category" className="mb-1 block text-xs font-medium text-slate-600">
              Category
            </label>
            <select
              id="task-category"
              value={category}
              onChange={(e) => setCategory(e.target.value as TaskCategory)}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
            >
              <option value="revision">Revision</option>
              <option value="assignment">Assignment</option>
              <option value="exam">Exam</option>
              <option value="project">Project</option>
            </select>
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="task-priority" className="mb-1 block text-xs font-medium text-slate-600">
              Priority Label
            </label>
            <select
              id="task-priority"
              value={priority}
              onChange={(e) => setPriority(e.target.value as TaskPriority)}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
            >
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>
          </div>

          <div className="flex items-end sm:col-span-2">
            <button
              type="submit"
              className="w-full rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-700"
            >
              Add Task
            </button>
          </div>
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

      {/* Priority-Sorted Task List */}
      <div className="space-y-3">
        {filteredTasks.map((task) => {
          const statusStyle = STATUS_STYLES[task.status]
          const isOverdue = task.status !== 'done' && task.dueDate < today
          const score = priorityScore(task, today)

          return (
            <div
              key={task.id}
              className={`flex flex-col justify-between gap-3 rounded-xl border p-4 shadow-xs sm:flex-row sm:items-center ${
                isOverdue
                  ? 'border-rose-300 bg-rose-50/70'
                  : 'border-slate-200 bg-white'
              }`}
            >
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  {isOverdue && (
                    <span className="rounded-md bg-rose-600 px-2 py-0.5 text-[11px] font-bold uppercase text-white">
                      Overdue
                    </span>
                  )}
                  <span
                    className={`rounded-md border px-2 py-0.5 text-[11px] font-semibold uppercase ${
                      PRIORITY_STYLES[task.priority]
                    }`}
                  >
                    {task.priority}
                  </span>
                  <span className="rounded-md bg-indigo-50 px-2 py-0.5 text-[11px] font-semibold text-indigo-700">
                    Score {score}
                  </span>
                  <span className="text-xs font-medium text-indigo-600">{task.subject}</span>
                  <span className="text-xs text-slate-400">·</span>
                  <span className="text-xs uppercase text-slate-500">{task.category}</span>
                  <span className="text-xs text-slate-600">·</span>
                  <span className="text-xs text-slate-600">Due {task.dueDate}</span>
                  <span className="text-xs text-slate-600">·</span>
                  <span className="text-xs text-slate-600">
                    {task.effortHours}h · Weight {task.weightage}/10
                  </span>
                </div>
                <h3
                  className={`text-sm font-semibold ${
                    task.status === 'done' ? 'text-slate-600 line-through' : 'text-slate-900'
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
          <div className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-600">
            {tasks.length === 0
              ? 'No study tasks yet. Add your first task above or reset to sample data.'
              : 'No tasks match this filter.'}
          </div>
        )}
      </div>

      {/* 7-Day Study Plan */}
      <section className="min-w-0 space-y-4 rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-base font-semibold text-slate-900">7-Day Study Plan</h2>
            <p className="text-xs text-slate-600">
              Spreads incomplete effort across the next 7 days before due dates (earliest
              deadlines first, up to {hoursPerDay}h/day).
            </p>
          </div>
          <span className="text-xs font-semibold text-slate-700">
            Scheduled: {studyPlan.totalPlannedHours}h
          </span>
        </div>

        {studyPlan.totalUnscheduledHours > 0 && (
          <div className="rounded-lg border border-rose-200 bg-rose-50 p-3 text-xs text-rose-900">
            <p className="font-semibold">
              {studyPlan.totalUnscheduledHours}h could not fit within {hoursPerDay}h/day before
              deadlines:
            </p>
            <ul className="mt-1 list-disc pl-5">
              {studyPlan.unscheduledTasks.map((item) => (
                <li key={item.taskId}>
                  {item.title} ({item.unscheduledHours}h unscheduled, due {item.dueDate})
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-7">
          {studyPlan.days.map((day, index) => (
            <div
              key={day.date}
              className="min-w-0 flex flex-col justify-between rounded-lg border border-slate-200 bg-slate-50 p-3"
            >
              <div>
                <div className="flex items-center justify-between text-xs font-semibold text-slate-900">
                  <span>{index === 0 ? 'Today' : day.date.slice(5)}</span>
                  <span className="text-indigo-700">
                    {day.plannedHours}/{day.capacityHours}h
                  </span>
                </div>
                <p className="text-[11px] text-slate-600">{day.date}</p>

                <ul className="mt-2.5 space-y-1.5">
                  {day.allocations.map((alloc) => (
                    <li
                      key={`${day.date}-${alloc.taskId}`}
                      className="rounded border border-slate-200 bg-white p-1.5 text-[11px]"
                    >
                      <p className="line-clamp-2 font-medium text-slate-800">{alloc.title}</p>
                      <p className="mt-0.5 font-semibold text-indigo-700">{alloc.hours}h</p>
                    </li>
                  ))}
                  {day.allocations.length === 0 && (
                    <li className="text-[11px] text-slate-600">Free capacity</li>
                  )}
                </ul>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}
