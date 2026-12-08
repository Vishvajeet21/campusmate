import { Link } from 'react-router-dom'
import type { TodaysPlanItem } from '../types'

interface TodaysPlanProps {
  items: TodaysPlanItem[]
}

export function TodaysPlan({ items }: TodaysPlanProps) {
  return (
    <section
      aria-label="Today's Plan"
      className="min-w-0 space-y-4 rounded-xl border border-slate-200 bg-white p-5 shadow-xs"
    >
      <div>
        <h2 className="text-base font-semibold text-slate-900">Today&apos;s Plan</h2>
        <p className="text-xs text-slate-600">
          Recommended actions combining your study schedule and priority alerts
        </p>
      </div>

      {items.length === 0 ? (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-medium text-emerald-900">
          Nothing urgent on your plan today — you&apos;re in great shape!
        </div>
      ) : (
        <ul className="space-y-2.5">
          {items.map((item, idx) => (
            <li key={item.id}>
              <Link
                to={item.link}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-xs transition hover:border-indigo-300 hover:bg-white"
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-[11px] font-bold text-indigo-800">
                    {idx + 1}
                  </span>
                  <span className="font-medium text-slate-900">{item.label}</span>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  {item.hours !== undefined && (
                    <span className="rounded-full bg-indigo-600 px-2 py-0.5 text-[11px] font-semibold text-white">
                      {item.hours}h
                    </span>
                  )}
                  <span className="font-semibold text-indigo-700">Go →</span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
