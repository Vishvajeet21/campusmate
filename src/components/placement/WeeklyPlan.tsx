import type { WeeklySkillPlanResult } from '../../types'

interface WeeklyPlanProps {
  plan: WeeklySkillPlanResult
}

export function WeeklyPlan({ plan }: WeeklyPlanProps) {
  return (
    <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h2 className="text-base font-semibold text-slate-900">Suggested Weekly Plan</h2>
          <p className="text-xs text-slate-500">
            {plan.totalAllocatedHours}h allocated across top gaps
          </p>
        </div>
      </div>
      <div className="mt-4 space-y-2.5">
        {plan.items.length === 0 ? (
          <div className="rounded-lg bg-slate-50 p-3 text-xs text-slate-500">
            No pending skill gaps to schedule.
          </div>
        ) : (
          plan.items.map((item) => (
            <div
              key={item.skillId}
              className="flex items-center justify-between rounded-lg border border-emerald-100 bg-emerald-50/50 px-3 py-2 text-xs"
            >
              <div>
                <p className="font-semibold text-slate-900">{item.name}</p>
                <p className="text-[11px] text-slate-500">
                  {item.category} · Gap {item.gap}
                </p>
              </div>
              <span className="rounded-full bg-emerald-600 px-2.5 py-0.5 font-bold text-white">
                {item.hours}h / wk
              </span>
            </div>
          ))
        )}
      </div>
    </section>
  )
}
