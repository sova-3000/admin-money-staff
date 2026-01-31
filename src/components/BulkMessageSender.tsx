'use client'

import { useState, useMemo, useEffect } from 'react'
import { useQuery } from '@tanstack/react-query'

interface FilterState {
  cities: string[] // Multiple cities
  positions: string[] // Multiple positions
  hasTelegram: boolean
  selectedWorkplaces: string[] // Array of workplace IDs
}

interface TelegramUser {
  id: string
  full_name: string | null
  telegram_id: number | null
  city: string | null
  position: string | null
}

export function BulkMessageSender() {
  const [message, setMessage] = useState('')
  const [sending, setSending] = useState(false)
  const [progress, setProgress] = useState({ sent: 0, total: 0, errors: [] as any[] })
  const [filters, setFilters] = useState<FilterState>({
    cities: [],
    positions: [],
    hasTelegram: true,
    selectedWorkplaces: []
  })
  const [selectedUserIds, setSelectedUserIds] = useState<Set<string>>(new Set())
  const [userSearchQuery, setUserSearchQuery] = useState('')
  const [expandedWorkplaceGroups, setExpandedWorkplaceGroups] = useState<Set<string>>(new Set())
  const [photoFile, setPhotoFile] = useState<File | null>(null)
  const [photoUrl, setPhotoUrl] = useState('')
  const [photoPreview, setPhotoPreview] = useState<string | null>(null)

  const { data: users } = useQuery({
    queryKey: ['users-with-telegram', filters],
    queryFn: async () => {
      const params = new URLSearchParams()
      // Поддерживаем множественный выбор городов и должностей
      if (filters.cities.length > 0) {
        filters.cities.forEach(city => params.append('city', city))
      }
      if (filters.positions.length > 0) {
        filters.positions.forEach(position => params.append('position', position))
      }
      if (filters.selectedWorkplaces.length > 0) {
        params.append('workplaceIds', JSON.stringify(filters.selectedWorkplaces))
      }
      
      const response = await fetch(`/api/admin/telegram-users?${params.toString()}`)
      if (!response.ok) {
        throw new Error('Failed to fetch users')
      }
      return response.json()
    }
  })

  const { data: cities } = useQuery({
    queryKey: ['cities'],
    queryFn: async () => {
      const response = await fetch('/api/admin/cities')
      if (!response.ok) {
        throw new Error('Failed to fetch cities')
      }
      return response.json()
    }
  })

  const { data: positions } = useQuery({
    queryKey: ['positions'],
    queryFn: async () => {
      const response = await fetch('/api/admin/positions')
      if (!response.ok) {
        throw new Error('Failed to fetch positions')
      }
      return response.json()
    }
  })

  const { data: workplacesForFilter } = useQuery({
    queryKey: ['workplaces-for-filter'],
    queryFn: async () => {
      const response = await fetch('/api/admin/workplaces-for-filter')
      if (!response.ok) {
        throw new Error('Failed to fetch workplaces')
      }
      return response.json()
    }
  })

  // Фильтруем пользователей (уже отфильтрованы на сервере, но дополнительно проверяем hasTelegram и поиск)
  const filteredUsers = useMemo(() => {
    if (!users) return []
    
    return (users as TelegramUser[]).filter((user: TelegramUser) => {
      if (filters.hasTelegram && !user.telegram_id) return false
      
      // Поиск по имени, городу, должности или Telegram ID
      if (userSearchQuery.trim()) {
        const query = userSearchQuery.toLowerCase()
        const matchesName = user.full_name?.toLowerCase().includes(query)
        const matchesCity = user.city?.toLowerCase().includes(query)
        const matchesPosition = user.position?.toLowerCase().includes(query)
        const matchesTelegramId = user.telegram_id?.toString().includes(query)
        
        if (!matchesName && !matchesCity && !matchesPosition && !matchesTelegramId) {
          return false
        }
      }
      
      return true
    })
  }, [users, filters, userSearchQuery])

  // Синхронизируем выбор при изменении фильтров (оставляем только тех, кто остался в списке)
  useEffect(() => {
    const currentIds = new Set(filteredUsers.map(u => u.id))
    
    setSelectedUserIds(prev => {
      const validIds = new Set(Array.from(prev).filter(id => currentIds.has(id)))
      return validIds.size !== prev.size ? validIds : prev
    })
  }, [filteredUsers])

  const allSelected = filteredUsers.length > 0 && filteredUsers.every(user => selectedUserIds.has(user.id))
  const someSelected = filteredUsers.some(user => selectedUserIds.has(user.id))

  const handleSelectAll = () => {
    if (allSelected) {
      setSelectedUserIds(new Set())
    } else {
      setSelectedUserIds(new Set(filteredUsers.map(u => u.id)))
    }
  }

  const handleToggleUser = (userId: string) => {
    const newSelected = new Set(selectedUserIds)
    if (newSelected.has(userId)) {
      newSelected.delete(userId)
    } else {
      newSelected.add(userId)
    }
    setSelectedUserIds(newSelected)
  }

  const [testing, setTesting] = useState(false)

  const handleTestSend = async () => {
    if (!message.trim()) {
      alert('Введите сообщение для теста')
      return
    }

    setTesting(true)
    try {
      const formData = new FormData()
      formData.append('message', message)
      
      if (photoFile) {
        formData.append('photo', photoFile)
      } else if (photoUrl.trim()) {
        formData.append('photoUrl', photoUrl.trim())
      }

      const response = await fetch('/api/telegram/test-send', {
        method: 'POST',
        body: formData
      })

      const data = await response.json()
      
      if (!response.ok) {
        throw new Error(data.error || 'Failed to send test message')
      }
      
      alert('✅ Тестовое сообщение отправлено!')
    } catch (error: any) {
      alert('Ошибка: ' + error.message)
    } finally {
      setTesting(false)
    }
  }

  const handlePhotoFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      // Проверяем размер (10MB максимум для фото в Telegram)
      if (file.size > 10 * 1024 * 1024) {
        alert('Размер файла не должен превышать 10MB')
        return
      }
      
      // Проверяем тип файла
      if (!file.type.startsWith('image/')) {
        alert('Выберите файл изображения (JPEG, PNG, GIF, WEBP)')
        return
      }
      
      setPhotoFile(file)
      setPhotoUrl('') // Очищаем URL если загружаем файл
      
      // Создаем preview
      const reader = new FileReader()
      reader.onloadend = () => {
        setPhotoPreview(reader.result as string)
      }
      reader.readAsDataURL(file)
    }
  }

  const handlePhotoUrlChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const url = e.target.value
    setPhotoUrl(url)
    if (url) {
      setPhotoFile(null)
      setPhotoPreview(url)
    } else {
      setPhotoPreview(null)
    }
  }

  const clearPhoto = () => {
    setPhotoFile(null)
    setPhotoUrl('')
    setPhotoPreview(null)
  }

  const handleSend = async () => {
    if (!message.trim() || selectedUserIds.size === 0) return

    // Получаем только выбранных пользователей
    const selectedUsers = filteredUsers.filter(u => selectedUserIds.has(u.id))
    const chatIds = selectedUsers
      .map(u => u.telegram_id)
      .filter((id): id is number => id !== null && id !== undefined)

    if (chatIds.length === 0) {
      alert('Выберите хотя бы одного получателя с Telegram ID')
      return
    }

    setSending(true)
    setProgress({ sent: 0, total: chatIds.length, errors: [] })

    try {
      // Если есть фото, отправляем через FormData, иначе через JSON
      const formData = new FormData()
      formData.append('chatIds', JSON.stringify(chatIds))
      formData.append('message', message)
      
      if (photoFile) {
        formData.append('photo', photoFile)
      } else if (photoUrl.trim()) {
        formData.append('photoUrl', photoUrl.trim())
      }

      const response = await fetch('/api/telegram/bulk-send', {
        method: 'POST',
        body: formData
      })

      const data = await response.json()
      
      if (!response.ok) {
        throw new Error(data.error || 'Failed to send messages')
      }
      
      setProgress({
        sent: data.sent || 0,
        total: chatIds.length,
        errors: data.errors || []
      })

      if (data.errors?.length === 0) {
        alert(`✅ Сообщение отправлено ${data.sent} пользователям`)
        setMessage('')
        clearPhoto()
      } else {
        alert(`⚠️ Отправлено: ${data.sent}, Ошибок: ${data.errors?.length || 0}`)
      }
    } catch (error: any) {
      alert('Ошибка: ' + error.message)
    } finally {
      setSending(false)
    }
  }

  return (
    <div className="bg-white p-6 rounded-lg shadow">
      <h2 className="text-xl font-semibold mb-4">Массовая рассылка</h2>
      
      {/* Фильтры */}
      <div className="mb-4 space-y-3 p-4 bg-gray-50 rounded">
        <h3 className="font-medium text-sm text-gray-700 mb-3">Фильтры получателей:</h3>
        
        {/* Filter Chips - показываем активные фильтры */}
        {(filters.cities.length > 0 || filters.positions.length > 0 || filters.selectedWorkplaces.length > 0) && (
          <div className="flex flex-wrap gap-2 mb-3 pb-3 border-b">
            {filters.cities.map(city => (
              <span
                key={city}
                className="inline-flex items-center gap-1 px-2 py-1 bg-blue-100 text-blue-800 rounded-full text-xs font-medium"
              >
                Город: {city}
                <button
                  onClick={() => setFilters({
                    ...filters,
                    cities: filters.cities.filter(c => c !== city)
                  })}
                  className="hover:bg-blue-200 rounded-full p-0.5"
                  disabled={sending}
                >
                  ×
                </button>
              </span>
            ))}
            {filters.positions.map(position => (
              <span
                key={position}
                className="inline-flex items-center gap-1 px-2 py-1 bg-green-100 text-green-800 rounded-full text-xs font-medium"
              >
                Должность: {position}
                <button
                  onClick={() => setFilters({
                    ...filters,
                    positions: filters.positions.filter(p => p !== position)
                  })}
                  className="hover:bg-green-200 rounded-full p-0.5"
                  disabled={sending}
                >
                  ×
                </button>
              </span>
            ))}
            {filters.selectedWorkplaces.length > 0 && (
              <span className="inline-flex items-center gap-1 px-2 py-1 bg-purple-100 text-purple-800 rounded-full text-xs font-medium">
                Мест работы: {filters.selectedWorkplaces.length}
                <button
                  onClick={() => setFilters({ ...filters, selectedWorkplaces: [] })}
                  className="hover:bg-purple-200 rounded-full p-0.5"
                  disabled={sending}
                >
                  ×
                </button>
              </span>
            )}
            <button
              onClick={() => setFilters({
                cities: [],
                positions: [],
                hasTelegram: true,
                selectedWorkplaces: []
              })}
              className="text-xs text-gray-600 hover:text-gray-800 underline"
              disabled={sending}
            >
              Сбросить все
            </button>
          </div>
        )}
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {/* Multi-select для городов */}
          <div>
            <label className="block text-sm text-gray-600 mb-1">Города (можно выбрать несколько)</label>
            <div className="border border-gray-300 rounded text-sm max-h-32 overflow-y-auto bg-white">
              {cities?.map((city: string) => (
                <label
                  key={city}
                  className="flex items-center p-2 hover:bg-gray-50 cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={filters.cities.includes(city)}
                    onChange={(e) => {
                      if (e.target.checked) {
                        setFilters({ ...filters, cities: [...filters.cities, city] })
                      } else {
                        setFilters({ ...filters, cities: filters.cities.filter(c => c !== city) })
                      }
                    }}
                    className="mr-2"
                    disabled={sending}
                  />
                  <span className="text-sm">{city}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Multi-select для должностей */}
          <div>
            <label className="block text-sm text-gray-600 mb-1">Должности (можно выбрать несколько)</label>
            <div className="border border-gray-300 rounded text-sm max-h-32 overflow-y-auto bg-white">
              {positions?.map((position: string) => (
                <label
                  key={position}
                  className="flex items-center p-2 hover:bg-gray-50 cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={filters.positions.includes(position)}
                    onChange={(e) => {
                      if (e.target.checked) {
                        setFilters({ ...filters, positions: [...filters.positions, position] })
                      } else {
                        setFilters({ ...filters, positions: filters.positions.filter(p => p !== position) })
                      }
                    }}
                    className="mr-2"
                    disabled={sending}
                  />
                  <span className="text-sm">{position}</span>
                </label>
              ))}
            </div>
          </div>
        </div>

        <div className="flex items-center">
          <input
            type="checkbox"
            id="hasTelegram"
            checked={filters.hasTelegram}
            onChange={(e) => setFilters({ ...filters, hasTelegram: e.target.checked })}
            className="mr-2"
            disabled={sending}
          />
          <label htmlFor="hasTelegram" className="text-sm text-gray-600">
            Только с Telegram
          </label>
        </div>

        {/* Фильтр по местам работы с Accordion */}
        {workplacesForFilter && workplacesForFilter.length > 0 && (
          <div className="pt-3 border-t">
            <h4 className="text-sm font-medium text-gray-700 mb-2">Места работы:</h4>
            <div className="max-h-48 overflow-y-auto space-y-1">
              {workplacesForFilter.map((group: any) => {
                const isExpanded = expandedWorkplaceGroups.has(group.position)
                const groupSelectedCount = group.workplaces.filter((wp: any) => 
                  filters.selectedWorkplaces.includes(wp.id)
                ).length
                
                return (
                  <details
                    key={group.position}
                    open={isExpanded}
                    onToggle={(e) => {
                      const newExpanded = new Set(expandedWorkplaceGroups)
                      if (e.currentTarget.open) {
                        newExpanded.add(group.position)
                      } else {
                        newExpanded.delete(group.position)
                      }
                      setExpandedWorkplaceGroups(newExpanded)
                    }}
                    className="mb-1"
                  >
                    <summary className="cursor-pointer text-xs font-semibold text-gray-700 hover:bg-gray-100 p-1 rounded flex items-center justify-between">
                      <span>
                        {group.position}
                        {groupSelectedCount > 0 && (
                          <span className="ml-2 text-blue-600">({groupSelectedCount} выбрано)</span>
                        )}
                      </span>
                      <span className="text-gray-400">{isExpanded ? '▼' : '▶'}</span>
                    </summary>
                    <div className="space-y-1 pl-4 mt-1">
                      {group.workplaces.map((wp: any) => (
                        <label
                          key={wp.id}
                          className="flex items-center text-sm text-gray-700 cursor-pointer hover:bg-gray-50 p-1 rounded"
                        >
                          <input
                            type="checkbox"
                            checked={filters.selectedWorkplaces.includes(wp.id)}
                            onChange={(e) => {
                              if (e.target.checked) {
                                setFilters({
                                  ...filters,
                                  selectedWorkplaces: [...filters.selectedWorkplaces, wp.id]
                                })
                              } else {
                                setFilters({
                                  ...filters,
                                  selectedWorkplaces: filters.selectedWorkplaces.filter(id => id !== wp.id)
                                })
                              }
                            }}
                            className="mr-2"
                            disabled={sending}
                          />
                          <span className="flex-1">
                            {wp.name}
                            {wp.city && <span className="text-gray-500 ml-1">({wp.city})</span>}
                          </span>
                        </label>
                      ))}
                    </div>
                  </details>
                )
              })}
            </div>
          </div>
        )}

        <div className="pt-2 border-t">
          <p className="text-sm text-gray-600">
            Найдено пользователей: <span className="font-semibold text-blue-600">{filteredUsers.length}</span>
            {selectedUserIds.size > 0 && (
              <span className="ml-2">
                • Выбрано: <span className="font-semibold text-green-600">{selectedUserIds.size}</span>
              </span>
            )}
          </p>
        </div>
      </div>

      {/* Список пользователей с чекбоксами */}
      {filteredUsers.length > 0 && (
        <div className="mb-4 p-4 bg-gray-50 rounded-lg border">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-medium text-sm text-gray-700">
              Выберите получателей ({selectedUserIds.size} из {filteredUsers.length})
            </h3>
            <button
              onClick={handleSelectAll}
              className="text-sm text-blue-600 hover:text-blue-800"
              disabled={sending}
            >
              {allSelected ? 'Снять все' : 'Выбрать все'}
            </button>
          </div>
          
          {/* Поиск в списке пользователей */}
          <div className="mb-3">
            <input
              type="text"
              placeholder="Поиск по имени, городу, должности или Telegram ID..."
              value={userSearchQuery}
              onChange={(e) => setUserSearchQuery(e.target.value)}
              className="w-full p-2 border border-gray-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              disabled={sending}
            />
          </div>
          <div className="max-h-64 overflow-y-auto space-y-2">
            {filteredUsers.map((user) => (
              <label
                key={user.id}
                className="flex items-center p-2 bg-white rounded border cursor-pointer hover:bg-gray-50"
              >
                <input
                  type="checkbox"
                  checked={selectedUserIds.has(user.id)}
                  onChange={() => handleToggleUser(user.id)}
                  className="mr-3"
                  disabled={sending}
                />
                <div className="flex-1">
                  <div className="font-medium text-sm text-gray-900">
                    {user.full_name || 'Без имени'}
                  </div>
                  <div className="text-xs text-gray-500">
                    {user.city && <span>{user.city}</span>}
                    {user.city && user.position && <span> • </span>}
                    {user.position && <span>{user.position}</span>}
                    {user.telegram_id && (
                      <span className="ml-2 text-gray-400">ID: {user.telegram_id}</span>
                    )}
                  </div>
                </div>
              </label>
            ))}
          </div>
        </div>
      )}

      {filteredUsers.length === 0 && (
        <div className="mb-4 p-4 bg-yellow-50 rounded-lg border border-yellow-200">
          <p className="text-sm text-yellow-800">
            Нет пользователей, соответствующих выбранным фильтрам. Измените фильтры для поиска получателей.
          </p>
        </div>
      )}

      <textarea
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        placeholder="Введите сообщение для рассылки (будет подписью к фото, если загружено изображение)..."
        className="w-full p-3 border border-gray-300 rounded mb-4 h-32 focus:outline-none focus:ring-2 focus:ring-blue-500"
        disabled={sending}
      />

      {/* Загрузка изображения */}
      <div className="mb-4 p-4 border border-gray-300 rounded-lg bg-gray-50">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Изображение (опционально)
        </label>
        <div className="space-y-3">
          {/* Загрузка файла */}
          <div>
            <label className="block text-xs text-gray-600 mb-1">
              Загрузить файл (JPEG, PNG, GIF, WEBP, макс. 10MB)
            </label>
            <input
              type="file"
              accept="image/jpeg,image/png,image/gif,image/webp"
              onChange={handlePhotoFileChange}
              className="w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
              disabled={sending || !!photoUrl}
            />
          </div>
          
          {/* Или URL */}
          <div className="text-xs text-gray-500 text-center">или</div>
          
          {/* Ввод URL */}
          <div>
            <label className="block text-xs text-gray-600 mb-1">
              Или указать URL изображения
            </label>
            <input
              type="url"
              value={photoUrl}
              onChange={handlePhotoUrlChange}
              placeholder="https://example.com/image.jpg"
              className="w-full p-2 border border-gray-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              disabled={sending || !!photoFile}
            />
          </div>
          
          {/* Preview и кнопка удаления */}
          {photoPreview && (
            <div className="relative mt-3">
              <img
                src={photoPreview}
                alt="Preview"
                className="max-w-full max-h-48 rounded border border-gray-300"
              />
              <button
                onClick={clearPhoto}
                className="absolute top-2 right-2 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs hover:bg-red-600"
                disabled={sending}
                type="button"
              >
                ×
              </button>
            </div>
          )}
        </div>
      </div>

      {sending && (
        <div className="mb-4">
          <div className="bg-gray-200 rounded-full h-2 mb-2">
            <div 
              className="bg-blue-600 h-2 rounded-full transition-all"
              style={{ width: `${(progress.sent / progress.total) * 100}%` }}
            />
          </div>
          <p className="text-sm text-gray-600">
            Отправлено {progress.sent} из {progress.total}
          </p>
        </div>
      )}

      {progress.errors.length > 0 && (
        <div className="mb-4 p-3 bg-red-50 rounded text-sm">
          <p className="font-semibold text-red-800">Ошибки ({progress.errors.length}):</p>
          <ul className="list-disc list-inside text-red-600 max-h-32 overflow-y-auto">
            {progress.errors.slice(0, 10).map((err: any, i: number) => (
              <li key={i}>Chat ID {err.chatId}: {err.error}</li>
            ))}
            {progress.errors.length > 10 && (
              <li>...и еще {progress.errors.length - 10} ошибок</li>
            )}
          </ul>
        </div>
      )}

      <div className="flex gap-3">
        <button
          onClick={handleTestSend}
          disabled={testing || sending || !message.trim()}
          className="flex-1 bg-gray-600 text-white px-6 py-2 rounded hover:bg-gray-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
        >
          {testing ? 'Отправка теста...' : 'Отправить тест (мне)'}
        </button>
        
        <button
          onClick={handleSend}
          disabled={sending || testing || !message.trim() || selectedUserIds.size === 0}
          className="flex-1 bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
        >
          {sending 
            ? `Отправка... ${progress.sent}/${progress.total}` 
            : `Отправить ${selectedUserIds.size} пользователям`
          }
        </button>
      </div>
    </div>
  )
}
