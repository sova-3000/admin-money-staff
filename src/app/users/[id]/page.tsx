'use client'

import { useParams } from 'next/navigation'
import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useAuth } from '@/hooks/useAuth'
import { useUserEarnings } from '@/hooks/useUserEarnings'
import { EarningsChart } from '@/components/EarningsChart'
import { format, startOfMonth, endOfMonth } from 'date-fns'
import { ru } from 'date-fns/locale'
import Link from 'next/link'

export default function UserDetailPage() {
  const params = useParams()
  const userId = params.id as string
  const { user: authUser, loading: authLoading } = useAuth()

  // Фильтр периода для смен - по умолчанию текущий месяц
  const [shiftsDateRange, setShiftsDateRange] = useState({
    startDate: format(startOfMonth(new Date()), 'yyyy-MM-dd'),
    endDate: format(endOfMonth(new Date()), 'yyyy-MM-dd')
  })

  const { data: user } = useQuery({
    queryKey: ['user', userId],
    queryFn: async () => {
      const response = await fetch(`/api/admin/users/${userId}`)
      if (!response.ok) {
        throw new Error('Failed to fetch user')
      }
      return response.json()
    }
  })

  const { data: workplaces } = useQuery({
    queryKey: ['user-workplaces', userId],
    queryFn: async () => {
      const response = await fetch(`/api/admin/users/${userId}/workplaces`)
      if (!response.ok) {
        throw new Error('Failed to fetch workplaces')
      }
      return response.json()
    }
  })

  const { data: shifts } = useQuery({
    queryKey: ['user-shifts', userId, shiftsDateRange.startDate, shiftsDateRange.endDate],
    queryFn: async () => {
      const params = new URLSearchParams()
      if (shiftsDateRange.startDate) {
        params.append('startDate', shiftsDateRange.startDate)
      }
      if (shiftsDateRange.endDate) {
        params.append('endDate', shiftsDateRange.endDate)
      }
      const response = await fetch(`/api/admin/users/${userId}/shifts?${params.toString()}`)
      if (!response.ok) {
        throw new Error('Failed to fetch shifts')
      }
      return response.json()
    }
  })

  const { dailyEarnings, monthlyEarnings } = useUserEarnings(userId)

  if (authLoading) {
    return <div className="p-6">Загрузка...</div>
  }

  if (!authUser) {
    return null
  }

  if (!user) {
    return <div className="p-6">Пользователь не найден</div>
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <h1 className="text-2xl font-bold text-gray-900">Детали пользователя</h1>
            <nav className="flex space-x-4">
              <Link href="/users" className="text-gray-600 hover:text-gray-800">
                Назад к списку
              </Link>
              <Link href="/" className="text-gray-600 hover:text-gray-800">
                Главная
              </Link>
            </nav>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="space-y-6">
          {/* Информация о пользователе */}
          <div className="bg-white p-6 rounded-lg shadow">
            <h2 className="text-xl font-semibold mb-4">{user.full_name || 'Без имени'}</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-gray-600">Город</p>
                <p className="font-medium">{user.city || '-'}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Должность</p>
                <p className="font-medium">{user.position || '-'}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Email</p>
                <p className="font-medium">{user.email || '-'}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Telegram ID</p>
                <p className="font-medium">{user.telegram_id || '-'}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Дата регистрации</p>
                <p className="font-medium">
                  {user.created_at 
                    ? format(new Date(user.created_at), 'dd.MM.yyyy', { locale: ru })
                    : '-'
                  }
                </p>
              </div>
            </div>
          </div>

          {/* Места работ с схемами оплаты */}
          {workplaces && workplaces.length > 0 && (
            <div className="bg-white p-6 rounded-lg shadow">
              <h2 className="text-xl font-semibold mb-4">Места работ и схемы оплаты</h2>
              <div className="space-y-4">
                {workplaces.map((wp: any) => (
                  <div key={wp.id} className="border border-gray-200 rounded-lg p-4">
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900">{wp.name}</h3>
                        <p className="text-sm text-gray-500">{wp.city || ''} {wp.position ? `• ${wp.position}` : ''}</p>
                      </div>
                      {(wp.has_tips || wp.tips_enabled || wp.tips_allowed) && (
                        <span className="px-2 py-1 text-xs font-medium bg-green-100 text-green-800 rounded">
                          Есть чаевые
                        </span>
                      )}
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-3">
                      <div>
                        <p className="text-xs text-gray-500 mb-1">Тип оплаты</p>
                        <p className="text-sm font-medium">{wp.pay_type || '-'}</p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-500 mb-1">Схема ставок</p>
                        <p className="text-sm font-medium">{wp.rate_scheme || '-'}</p>
                      </div>
                      {wp.day_rate && (
                        <div>
                          <p className="text-xs text-gray-500 mb-1">Дневная ставка</p>
                          <p className="text-sm font-medium">{wp.day_rate} ₽</p>
                        </div>
                      )}
                      {wp.night_rate && (
                        <div>
                          <p className="text-xs text-gray-500 mb-1">Ночная ставка</p>
                          <p className="text-sm font-medium">{wp.night_rate} ₽</p>
                        </div>
                      )}
                      {wp.revenue_bonus_percent && (
                        <div>
                          <p className="text-xs text-gray-500 mb-1">% с выручки</p>
                          <p className="text-sm font-medium">{(wp.revenue_bonus_percent * 100).toFixed(1)}%</p>
                        </div>
                      )}
                      {wp.hourly_pay && (
                        <div>
                          <p className="text-xs text-gray-500 mb-1">Почасовая оплата</p>
                          <p className="text-sm font-medium">{wp.hourly_pay} ₽/час</p>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* График по месяцам */}
          <div className="bg-white p-6 rounded-lg shadow">
            <h2 className="text-xl font-semibold mb-4">Заработок по месяцам</h2>
            {monthlyEarnings.isLoading ? (
              <div className="h-64 flex items-center justify-center">Загрузка...</div>
            ) : monthlyEarnings.data && monthlyEarnings.data.length > 0 ? (
              <EarningsChart data={monthlyEarnings.data} type="monthly" />
            ) : (
              <div className="h-64 flex items-center justify-center text-gray-500">
                Нет данных
              </div>
            )}
          </div>

          {/* Смены с фильтром периода */}
          <div className="bg-white p-6 rounded-lg shadow">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-4">
              <h2 className="text-xl font-semibold">Смены</h2>
              
              {/* Фильтр периода */}
              <div className="flex flex-wrap items-center gap-3">
                <div className="flex gap-2">
                  <button
                    onClick={() => {
                      const start = startOfMonth(new Date())
                      const end = endOfMonth(new Date())
                      setShiftsDateRange({
                        startDate: format(start, 'yyyy-MM-dd'),
                        endDate: format(end, 'yyyy-MM-dd')
                      })
                    }}
                    className="px-3 py-1 text-sm rounded bg-gray-200 hover:bg-gray-300"
                  >
                    Этот месяц
                  </button>
                  <button
                    onClick={() => {
                      const end = endOfMonth(new Date())
                      const start = startOfMonth(new Date())
                      setShiftsDateRange({
                        startDate: format(start, 'yyyy-MM-dd'),
                        endDate: format(end, 'yyyy-MM-dd')
                      })
                    }}
                    className="px-3 py-1 text-sm rounded bg-gray-200 hover:bg-gray-300"
                  >
                    Все время
                  </button>
                </div>
                
                <div className="flex items-center gap-2">
                  <label className="text-sm text-gray-600">С:</label>
                  <input
                    type="date"
                    value={shiftsDateRange.startDate}
                    onChange={(e) => setShiftsDateRange(prev => ({ ...prev, startDate: e.target.value }))}
                    className="px-2 py-1 border border-gray-300 rounded text-sm"
                  />
                </div>
                
                <div className="flex items-center gap-2">
                  <label className="text-sm text-gray-600">По:</label>
                  <input
                    type="date"
                    value={shiftsDateRange.endDate}
                    onChange={(e) => setShiftsDateRange(prev => ({ ...prev, endDate: e.target.value }))}
                    className="px-2 py-1 border border-gray-300 rounded text-sm"
                  />
                </div>
              </div>
            </div>

            {shifts === undefined ? (
              <div className="text-center py-8">Загрузка...</div>
            ) : shifts && shifts.length > 0 ? (
              (() => {
                // Проверяем, есть ли хотя бы одна смена с чаевыми
                const hasTips = shifts.some((s: any) => s.tips && parseFloat(s.tips) > 0)
                
                return (
                  <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Дата</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Место работы</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Тип</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Часов</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Выручка</th>
                          {hasTips && (
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Чаевые</th>
                          )}
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Заработано</th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        {shifts.map((shift: any) => (
                          <tr key={shift.id} className="hover:bg-gray-50">
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                              {format(new Date(shift.date), 'dd.MM.yyyy', { locale: ru })}
                            </td>
                            <td className="px-6 py-4 text-sm font-medium text-gray-900">
                              {shift.workplaces?.name || '-'}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                              {shift.shift_type || '-'}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                              {shift.hours || '-'}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                              {shift.revenue ? `${parseFloat(shift.revenue).toLocaleString('ru-RU')} ₽` : '-'}
                            </td>
                            {hasTips && (
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                {shift.tips ? `${parseFloat(shift.tips).toLocaleString('ru-RU')} ₽` : '-'}
                              </td>
                            )}
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-gray-900">
                              {shift.total_income ? `${parseFloat(shift.total_income).toLocaleString('ru-RU')} ₽` : '-'}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )
              })()
            ) : (
              <div className="text-center py-8 text-gray-500">Нет смен за выбранный период</div>
            )}
          </div>

          {/* Заработок по дням (старая таблица) */}
          <div className="bg-white p-6 rounded-lg shadow">
            <h2 className="text-xl font-semibold mb-4">Заработок по дням (последние 100)</h2>
            {dailyEarnings.isLoading ? (
              <div className="text-center py-8">Загрузка...</div>
            ) : dailyEarnings.data && dailyEarnings.data.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Дата</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Заработано</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Часов</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Смен</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Места</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {dailyEarnings.data.map((day: any) => (
                      <tr key={day.date} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {format(new Date(day.date), 'dd.MM.yyyy', { locale: ru })}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-gray-900">
                          {day.income.toLocaleString('ru-RU', { maximumFractionDigits: 0 })} ₽
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {day.hours}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {day.shifts}
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-500">
                          {day.workplaces || '-'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="text-center py-8 text-gray-500">Нет данных</div>
            )}
          </div>
        </div>
      </main>
    </div>
  )
}
