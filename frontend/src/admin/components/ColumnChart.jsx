import { Bar, BarChart, CartesianGrid, LabelList, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'

const axis = { tickLine: false, axisLine: false, tick: { fill: '#64748b', fontSize: 12 } }
const tooltip = {
  background: 'var(--admin-navy)',
  border: 'none',
  borderRadius: 8,
  color: '#fff',
  fontSize: 14,
}

export default function ColumnChart({ data, categoryKey, valueKey, label, formatValue = String, allowDecimals = true }) {
  return (
    <ResponsiveContainer width="100%" height={260} minWidth={0}>
      <BarChart data={data} margin={{ top: 24, right: 4, left: 0, bottom: 0 }} barCategoryGap="32%" aria-label={label}>
        <CartesianGrid vertical={false} stroke="#e4e8f0" />
        <XAxis dataKey={categoryKey} {...axis} interval={0} />
        <YAxis {...axis} tickFormatter={formatValue} width="auto" allowDecimals={allowDecimals} />
        <Tooltip cursor={{ fill: 'var(--admin-background)' }} formatter={formatValue} contentStyle={tooltip} itemStyle={{ color: '#fff' }} />
        <Bar dataKey={valueKey} name={label} fill="var(--admin-primary)" radius={[4, 4, 0, 0]} maxBarSize={56} isAnimationActive={false}>
          <LabelList
            dataKey={valueKey}
            position="top"
            formatter={(value) => value === 0 ? '' : formatValue(value)}
            fill="var(--admin-navy)"
            fontSize={12}
            fontWeight={650}
          />
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  )
}
