import { NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase-server'

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const limit = parseInt(searchParams.get('limit') || '20')
    const startDate = searchParams.get('startDate')
    const endDate = searchParams.get('endDate')

    // Получаем все смены с заработком
    let shiftsQuery = supabaseAdmin
      .from('shifts')
      .select('total_income, user_id, date')
      .gt('total_income', 0)

    // Применяем фильтры по дате
    if (startDate) {
      shiftsQuery = shiftsQuery.gte('date', startDate)
    }
    if (endDate) {
      shiftsQuery = shiftsQuery.lte('date', endDate)
    }

    const { data: shifts, error: shiftsError } = await shiftsQuery.limit(10000)

    if (shiftsError) {
      throw shiftsError
    }

    if (!shifts || shifts.length === 0) {
      return NextResponse.json([])
    }

    // Получаем уникальные user_id
    const userIds = [...new Set(shifts.map(s => s.user_id).filter(Boolean))]
    
    // Получаем данные пользователей
    const { data: users, error: usersError } = await supabaseAdmin
      .from('user_profiles')
      .select('id, full_name, city, position')
      .in('id', userIds)

    if (usersError) {
      throw usersError
    }

    // Создаем мапу пользователей
    const usersMap = new Map(users?.map(u => [u.id, u]) || [])

    // Группируем по пользователям
    const grouped = shifts.reduce((acc: any, shift: any) => {
      const userId = shift.user_id
      if (!userId) return acc
      
      if (!acc[userId]) {
        const user = usersMap.get(userId)
        acc[userId] = {
          user_id: userId,
          full_name: user?.full_name || 'Без имени',
          city: user?.city || null,
          position: user?.position || null,
          total_earned: 0,
          shifts_count: 0
        }
      }
      acc[userId].total_earned += parseFloat(shift.total_income || 0)
      acc[userId].shifts_count += 1
      return acc
    }, {})

    const result = Object.values(grouped)
      .map((earner: any) => ({
        ...earner,
        avg_per_shift: earner.shifts_count > 0 
          ? earner.total_earned / earner.shifts_count 
          : 0
      }))
      .sort((a: any, b: any) => b.total_earned - a.total_earned)
      .slice(0, limit)

    return NextResponse.json(result)
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    )
  }
}
