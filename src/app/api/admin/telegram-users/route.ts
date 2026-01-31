import { NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase-server'

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    // Поддерживаем множественный выбор - getAll возвращает массив всех значений
    const cities = searchParams.getAll('city')
    const positions = searchParams.getAll('position')
    const workplaceIds = searchParams.get('workplaceIds') // JSON array of workplace IDs

    let userIds: string[] | null = null

    // Если указаны места работы, находим всех пользователей, которые там работали
    if (workplaceIds) {
      try {
        const ids = JSON.parse(workplaceIds) as string[]
        if (ids.length > 0) {
          // Получаем уникальных пользователей из shifts для выбранных мест работы
          const { data: shifts, error: shiftsError } = await supabaseAdmin
            .from('shifts')
            .select('user_id')
            .in('workplace_id', ids)

          if (shiftsError) {
            throw shiftsError
          }

          // Получаем уникальные user_id
          userIds = [...new Set((shifts || []).map(s => s.user_id).filter(Boolean))]
          
          if (userIds.length === 0) {
            return NextResponse.json([])
          }
        }
      } catch (parseError) {
        // Если не удалось распарсить, игнорируем фильтр по местам работы
        console.error('Failed to parse workplaceIds:', parseError)
      }
    }

    let query = supabaseAdmin
      .from('user_profiles')
      .select('id, full_name, telegram_id, city, position')
      .not('telegram_id', 'is', null)

    // Если есть фильтр по местам работы, применяем его
    if (userIds && userIds.length > 0) {
      query = query.in('id', userIds)
    }

    // Поддерживаем множественный выбор городов
    if (cities.length > 0) {
      query = query.in('city', cities)
    }

    // Поддерживаем множественный выбор должностей
    if (positions.length > 0) {
      query = query.in('position', positions)
    }

    const { data, error } = await query

    if (error) {
      throw error
    }

    return NextResponse.json(data || [])
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    )
  }
}
