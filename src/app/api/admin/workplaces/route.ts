import { NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase-server'

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const city = searchParams.get('city')
    const position = searchParams.get('position')
    const search = searchParams.get('search')

    let query = supabaseAdmin
      .from('workplaces')
      .select('id, name, city, position, venue, user_id')
      .eq('is_archived', false)

    if (city) {
      query = query.eq('city', city)
    }

    if (position) {
      query = query.eq('position', position)
    }

    if (search) {
      query = query.ilike('name', `%${search}%`)
    }

    const { data, error } = await query.order('created_at', { ascending: false })

    if (error) {
      throw error
    }

    if (!data || data.length === 0) {
      return NextResponse.json([])
    }

    // Получаем данные пользователей отдельно
    const userIds = [...new Set(data.map(w => w.user_id).filter(Boolean))]
    const { data: users } = await supabaseAdmin
      .from('user_profiles')
      .select('id, full_name, city, position')
      .in('id', userIds)

    const usersMap = new Map(users?.map(u => [u.id, u]) || [])

    const workplacesWithStats = await Promise.all(
      data.map(async (workplace) => {
        const { data: shifts } = await supabaseAdmin
          .from('shifts')
          .select('total_income, user_id')
          .eq('workplace_id', workplace.id)
          .gt('total_income', 0)

        const totalIncome = shifts?.reduce((sum, shift) => 
          sum + parseFloat(shift.total_income || 0), 0) || 0
        const avgIncome = shifts && shifts.length > 0 
          ? totalIncome / shifts.length 
          : 0
        const workersCount = new Set(shifts?.map(s => s.user_id)).size

        const user = usersMap.get(workplace.user_id)

        return {
          ...workplace,
          user_profiles: user ? {
            id: user.id,
            full_name: user.full_name,
            city: user.city,
            position: user.position
          } : null,
          total_income: totalIncome,
          avg_income: avgIncome,
          workers_count: workersCount,
          shifts_count: shifts?.length || 0
        }
      })
    )

    return NextResponse.json(workplacesWithStats)
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    )
  }
}
