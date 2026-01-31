'use client'

import { useAuth } from '@/hooks/useAuth'
import { StatsCards } from '@/components/StatsCards'
import { TopEarnersTable } from '@/components/TopEarnersTable'
import Link from 'next/link'

export default function DashboardPage() {
  const { user, loading, signOut } = useAuth()

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-lg">Загрузка...</div>
      </div>
    )
  }

  if (!user) {
    return null
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <h1 className="text-2xl font-bold text-gray-900">Админ-панель</h1>
            <div className="flex items-center space-x-4">
              <nav className="flex space-x-4">
                <Link href="/" className="text-blue-600 hover:text-blue-800 font-medium">
                  Главная
                </Link>
                <Link href="/workplaces" className="text-gray-600 hover:text-gray-800">
                  Места работ
                </Link>
                <Link href="/users" className="text-gray-600 hover:text-gray-800">
                  Пользователи
                </Link>
                <Link href="/messages" className="text-gray-600 hover:text-gray-800">
                  Рассылка
                </Link>
              </nav>
              <button
                onClick={signOut}
                className="text-gray-600 hover:text-gray-800 text-sm"
              >
                Выйти
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="space-y-6">
          {/* Stats Cards */}
          <StatsCards />

          {/* Top Earners Table - full width */}
          <div className="mt-6">
            <TopEarnersTable />
          </div>
        </div>
      </main>
    </div>
  )
}
