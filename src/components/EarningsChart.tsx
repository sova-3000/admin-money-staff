'use client'

import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { format } from 'date-fns'
import { ru } from 'date-fns/locale'

interface EarningsChartProps {
  data: any[]
  type: 'daily' | 'monthly'
}

export function EarningsChart({ data, type }: EarningsChartProps) {
  const chartData = data.map(item => ({
    date: type === 'monthly' 
      ? format(new Date(item.month + '-01'), 'MMM yyyy', { locale: ru })
      : format(new Date(item.date), 'dd.MM', { locale: ru }),
    income: parseFloat(item.income || 0)
  }))

  return (
    <ResponsiveContainer width="100%" height={300}>
      <LineChart data={chartData}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="date" />
        <YAxis />
        <Tooltip 
          formatter={(value: number | undefined) => {
            if (value === undefined) return ['0 ₽', 'Заработано']
            return [`${value.toLocaleString('ru-RU')} ₽`, 'Заработано']
          }}
        />
        <Line 
          type="monotone" 
          dataKey="income" 
          stroke="#3b82f6" 
          strokeWidth={2}
          dot={{ r: 4 }}
          activeDot={{ r: 6 }}
        />
      </LineChart>
    </ResponsiveContainer>
  )
}
