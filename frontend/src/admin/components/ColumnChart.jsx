import { Bar, BarChart, CartesianGrid, LabelList, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'

const axis = { tickLine: false, axisLine: false, tick: { fill: '#64748b', fontSize: 12 } }
const tooltip = {
  background: 'var(--admin-navy)',
  border: 'none',
  borderRadius: 8,
  color: '#fff',
  fontSize: 14,
  maxWidth: 'min(240px, 65vw)',
  whiteSpace: 'normal',
  overflowWrap: 'anywhere',
}

export default function ColumnChart({ data, categoryKey, valueKey, label, formatValue = String, allowDecimals = true, fillPanel = false }) {
  return (
    <div className="admin-column-chart">
      <ResponsiveContainer width="100%" height={fillPanel ? "100%" : 260} minWidth={0}>
        <BarChart accessibilityLayer data={data} margin={{ top: 24, right: 8, left: 0, bottom: 0 }} barCategoryGap="32%" aria-label={label}>
          <CartesianGrid vertical={false} stroke="#e4e8f0" />
          <XAxis dataKey={categoryKey} {...axis} interval="preserveStartEnd" minTickGap={8} />
          <YAxis {...axis} tickFormatter={formatValue} width="auto" allowDecimals={allowDecimals} />
          <Tooltip cursor={{ fill: 'var(--admin-background)' }} formatter={formatValue} contentStyle={tooltip} itemStyle={{ color: '#fff' }} isAnimationActive={false} />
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
    </div>
  )
}
