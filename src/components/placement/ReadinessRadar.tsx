import {
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
} from 'recharts'
import type { CategoryReadinessItem } from '../../types'

interface ReadinessRadarProps {
  data: CategoryReadinessItem[]
}

export function ReadinessRadar({ data }: ReadinessRadarProps) {
  return (
    <section className="min-w-0 rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
      <h2 className="text-base font-semibold text-slate-900">Category Readiness</h2>
      <p className="text-xs text-slate-600">Average weighted readiness (%) across 5 pillars</p>
      <div className="mt-2 h-64 w-full min-w-0">
        <ResponsiveContainer width="100%" height="100%" minWidth={200}>
          <RadarChart data={data} outerRadius="72%">
            <PolarGrid stroke="#e2e8f0" />
            <PolarAngleAxis
              dataKey="category"
              tick={{ fontSize: 11, fill: '#475569' }}
            />
            <PolarRadiusAxis
              angle={90}
              domain={[0, 100]}
              tick={{ fontSize: 10, fill: '#94a3b8' }}
            />
            <Tooltip />
            <Radar
              name="Readiness %"
              dataKey="readiness"
              stroke="#10b981"
              fill="#10b981"
              fillOpacity={0.3}
            />
          </RadarChart>
        </ResponsiveContainer>
      </div>
    </section>
  )
}
