import { Link } from 'react-router-dom'

interface SummaryCardProps {
  title: string
  score: number
  to: string
  linkLabel: string
  accentBarClass: string
  hoverBorderClass: string
  linkTextClass: string
}

function getCardStatus(score: number): {
  label: string
  chipClasses: string
  iconPath: string
} {
  if (score >= 85) {
    return {
      label: 'Strong',
      chipClasses: 'border-emerald-200 bg-emerald-100 text-emerald-900',
      iconPath: 'M9 12.75 11.25 15 15 9.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z',
    }
  }
  if (score >= 70) {
    return {
      label: 'Good',
      chipClasses: 'border-sky-200 bg-sky-100 text-sky-900',
      iconPath:
        'm11.25 11.25.041-.02a.75.75 0 0 1 1.063.852l-.708 2.836a.75.75 0 0 0 1.063.853l.041-.021M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9-3.75h.008v.008H12V8.25Z',
    }
  }
  if (score >= 50) {
    return {
      label: 'Needs Focus',
      chipClasses: 'border-amber-200 bg-amber-100 text-amber-900',
      iconPath:
        'M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126ZM12 15.75h.007v.008H12v-.008Z',
    }
  }
  return {
    label: 'At Risk',
    chipClasses: 'border-rose-200 bg-rose-100 text-rose-900',
    iconPath:
      'm9.75 9.75 4.5 4.5m0-4.5-4.5 4.5M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z',
  }
}

export function SummaryCard({
  title,
  score,
  to,
  linkLabel,
  accentBarClass,
  hoverBorderClass,
  linkTextClass,
}: SummaryCardProps) {
  const clamped = Math.max(0, Math.min(100, score))
  const status = getCardStatus(clamped)

  return (
    <Link
      to={to}
      className={`group min-w-0 rounded-xl border border-slate-200 bg-white p-5 shadow-xs transition hover:shadow-md ${hoverBorderClass}`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs font-semibold uppercase tracking-wider text-slate-600">
          {title}
        </p>
        <span
          className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-semibold ${status.chipClasses}`}
        >
          <svg
            className="h-3.5 w-3.5"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth={2}
            stroke="currentColor"
            aria-hidden="true"
          >
            <path strokeLinecap="round" strokeLinejoin="round" d={status.iconPath} />
          </svg>
          <span>{status.label}</span>
        </span>
      </div>

      <p className="mt-2 text-3xl font-extrabold text-slate-900">{clamped}%</p>

      <div
        role="progressbar"
        aria-label={`${title} score progress`}
        aria-valuenow={clamped}
        aria-valuemin={0}
        aria-valuemax={100}
        className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-100"
      >
        <div
          className={`h-full rounded-full transition-all duration-300 ${accentBarClass}`}
          style={{ width: `${clamped}%` }}
        />
      </div>

      <span className={`mt-3 inline-block text-xs font-semibold group-hover:underline ${linkTextClass}`}>
        {linkLabel}
      </span>
    </Link>
  )
}
