'use client'

import { useState } from 'react'
import { useAuth } from '@/hooks/useAuth'
import { useWorkplaces } from '@/hooks/useWorkplaces'
import { useQuery } from '@tanstack/react-query'
import Link from 'next/link'

export default function WorkplacesPage() {
  const { user, loading: authLoading } = useAuth()
  const [filters, setFilters] = useState({
    city: null as string | null,
    position: null as string | null,
    search: ''
  })

  const { data: workplaces, isLoading, error: workplacesError } = useWorkplaces(filters)

  const { data: cities } = useQuery({
    queryKey: ['workplace-cities'],
    queryFn: async () => {
      const response = await fetch('/api/admin/cities')
      if (!response.ok) {
        throw new Error('Failed to fetch cities')
      }
      return response.json()
    }
  })

  const { data: positions } = useQuery({
    queryKey: ['workplace-positions'],
    queryFn: async () => {
      const response = await fetch('/api/admin/positions')
      if (!response.ok) {
        throw new Error('Failed to fetch positions')
      }
      return response.json()
    }
  })

  if (authLoading) {
    return <div className="p-6">Загрузка...</div>
  }

  if (!user) {
    return null
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <h1 className="text-2xl font-bold text-gray-900">Места работ</h1>
            <nav className="flex space-x-4">
              <Link href="/" className="text-gray-600 hover:text-gray-800">
                Главная
              </Link>
              <Link href="/users" className="text-gray-600 hover:text-gray-800">
                Пользователи
              </Link>
              <Link href="/messages" className="text-gray-600 hover:text-gray-800">
                Рассылка
              </Link>
            </nav>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Фильтры */}
        <div className="bg-white p-4 rounded-lg shadow mb-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Поиск по названию
              </label>
              <input
                type="text"
                value={filters.search}
                onChange={(e) => setFilters({ ...filters, search: e.target.value })}
                placeholder="Название места работы..."
                className="w-full p-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Город
              </label>
              <select
                value={filters.city || ''}
                onChange={(e) => setFilters({ ...filters, city: e.target.value || null })}
                className="w-full p-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Все города</option>
                {cities?.map((city: string) => (
                  <option key={city} value={city}>{city}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Должность
              </label>
              <select
                value={filters.position || ''}
                onChange={(e) => setFilters({ ...filters, position: e.target.value || null })}
                className="w-full p-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Все должности</option>
                {positions?.map((position: string) => (
                  <option key={position} value={position}>{position}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Таблица */}
        <div className="bg-white rounded-lg shadow overflow-hidden">
          {isLoading ? (
            <div className="p-8 text-center">Загрузка...</div>
          ) : workplacesError ? (
            <div className="p-8 text-center text-red-600">
              Ошибка загрузки: {workplacesError instanceof Error ? workplacesError.message : 'Неизвестная ошибка'}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Название
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Город
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Должность
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Пользователь
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Работников
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Средний заработок
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {workplaces && workplaces.length > 0 ? (
                    workplaces.map((workplace: any) => (
                      <tr key={workplace.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                          {workplace.name}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {workplace.city || '-'}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {workplace.position || '-'}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {workplace.user_profiles?.full_name || workplace.user_id || '-'}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {workplace.workers_count || 0}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-gray-900">
                          {workplace.avg_income.toLocaleString('ru-RU', { 
                            maximumFractionDigits: 0 
                          })} ₽
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={6} className="px-6 py-4 text-center text-sm text-gray-500">
                        Нет данных
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>
    </div>
  )
}
