'use client'

import { useAuth } from '@/hooks/useAuth'
import { BulkMessageSender } from '@/components/BulkMessageSender'
import Link from 'next/link'

export default function MessagesPage() {
  const { user, loading: authLoading } = useAuth()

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
            <h1 className="text-2xl font-bold text-gray-900">Массовая рассылка</h1>
            <nav className="flex space-x-4">
              <Link href="/" className="text-gray-600 hover:text-gray-800">
                Главная
              </Link>
              <Link href="/workplaces" className="text-gray-600 hover:text-gray-800">
                Места работ
              </Link>
              <Link href="/users" className="text-gray-600 hover:text-gray-800">
                Пользователи
              </Link>
            </nav>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <BulkMessageSender />
      </main>
    </div>
  )
}
