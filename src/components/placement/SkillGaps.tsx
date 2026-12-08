import type { SkillGapItem } from '../../types'

interface SkillGapsProps {
  gaps: SkillGapItem[]
}

export function SkillGaps({ gaps }: SkillGapsProps) {
  return (
    <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
      <h2 className="text-base font-semibold text-slate-900">Top Skill Gaps</h2>
      <p className="text-xs text-slate-500">
        Sorted by largest gap (target minus current level)
      </p>
      <div className="mt-4 space-y-2.5">
        {gaps.length === 0 ? (
          <div className="rounded-lg bg-emerald-50 p-3 text-xs text-emerald-800">
            All tracked skills have reached their target levels!
          </div>
        ) : (
          gaps.map((item) => (
            <div
              key={item.id}
              className="flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
            >
              <div>
                <p className="font-semibold text-slate-900">{item.name}</p>
                <p className="text-[11px] text-slate-500">
                  {item.category} · Level {item.currentLevel}/{item.targetLevel} · Weight{' '}
                  {item.weight}
                </p>
              </div>
              <span className="rounded-full bg-amber-100 px-2.5 py-0.5 font-bold text-amber-800">
                -{item.gap} lvl
              </span>
            </div>
          ))
        )}
      </div>
    </section>
  )
}
