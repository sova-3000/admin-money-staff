import { NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase-server'

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const { searchParams } = new URL(request.url)
    const startDate = searchParams.get('startDate')
    const endDate = searchParams.get('endDate')

    let query = supabaseAdmin
      .from('shifts')
      .select('id, date, shift_type, hours, revenue, tips, total_income, total_salary, hourly_pay, revenue_bonus, workplace_id')
      .eq('user_id', id)
      .order('date', { ascending: false })

    if (startDate) {
      query = query.gte('date', startDate)
    }
    if (endDate) {
      query = query.lte('date', endDate)
    }

    const { data: shifts, error } = await query.limit(1000)

    if (error) {
      throw error
    }

    if (!shifts || shifts.length === 0) {
      return NextResponse.json([])
    }

    // Получаем места работ отдельно
    const workplaceIds = [...new Set(shifts.map(s => s.workplace_id).filter(Boolean))]
    const { data: workplaces } = workplaceIds.length > 0
      ? await supabaseAdmin
          .from('workplaces')
          .select('id, name, city, position')
          .in('id', workplaceIds)
      : { data: [] }

    const workplacesMap = new Map(workplaces?.map(w => [w.id, w]) || [])

    // Объединяем данные
    const result = shifts.map(shift => ({
      ...shift,
      workplaces: shift.workplace_id ? workplacesMap.get(shift.workplace_id) || null : null
    }))

    return NextResponse.json(result)
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    )
  }
}
