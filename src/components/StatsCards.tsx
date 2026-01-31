'use client'

import { useStats } from '@/hooks/useStats'

export function StatsCards() {
  const { data, isLoading } = useStats()

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[1, 2, 3].map((i) => (
          <div key={i} className="bg-white p-6 rounded-lg shadow animate-pulse">
            <div className="h-4 bg-gray-200 rounded w-1/2 mb-2"></div>
            <div className="h-8 bg-gray-200 rounded w-1/3"></div>
          </div>
        ))}
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      <div className="bg-white p-6 rounded-lg shadow">
        <h3 className="text-gray-600 text-sm font-medium mb-2">Всего пользователей</h3>
        <p className="text-3xl font-bold text-gray-900">{data?.totalUsers || 0}</p>
      </div>

      <div className="bg-white p-6 rounded-lg shadow">
        <h3 className="text-gray-600 text-sm font-medium mb-2">Мест работ</h3>
        <p className="text-3xl font-bold text-gray-900">{data?.totalWorkplaces || 0}</p>
      </div>

      <div className="bg-white p-6 rounded-lg shadow">
        <h3 className="text-gray-600 text-sm font-medium mb-2">Пользователей с Telegram</h3>
        <p className="text-3xl font-bold text-gray-900">{data?.telegramUsersCount || 0}</p>
      </div>
    </div>
  )
}
