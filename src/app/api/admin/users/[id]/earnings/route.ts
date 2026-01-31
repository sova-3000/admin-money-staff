import { NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase-server'

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const { searchParams } = new URL(request.url)
    const type = searchParams.get('type') || 'daily' // daily or monthly

    if (type === 'daily') {
      const { data, error } = await supabaseAdmin
        .from('shifts')
        .select('date, total_income, hours, workplace_id')
        .eq('user_id', id)
        .gt('total_income', 0)
        .order('date', { ascending: false })
        .limit(100)

      if (error) {
        throw error
      }

      // Получаем названия мест работ
      const workplaceIds = [...new Set((data || []).map(s => s.workplace_id).filter(Boolean))]
      const { data: workplaces } = workplaceIds.length > 0
        ? await supabaseAdmin
            .from('workplaces')
            .select('id, name')
            .in('id', workplaceIds)
        : { data: [] }
      
      const workplacesMap = new Map(workplaces?.map(w => [w.id, w.name]) || [])

      const grouped = (data || []).reduce((acc: any, shift: any) => {
        const date = shift.date
        if (!acc[date]) {
          acc[date] = {
            date,
            income: 0,
            hours: 0,
            shifts: 0,
            workplaces: new Set()
          }
        }
        acc[date].income += parseFloat(shift.total_income || 0)
        acc[date].hours += parseFloat(shift.hours || 0)
        acc[date].shifts += 1
        if (shift.workplace_id && workplacesMap.has(shift.workplace_id)) {
          acc[date].workplaces.add(workplacesMap.get(shift.workplace_id))
        }
        return acc
      }, {})

      const result = Object.values(grouped).map((item: any) => ({
        date: item.date,
        income: item.income,
        hours: item.hours,
        shifts: item.shifts,
        workplaces: Array.from(item.workplaces).join(', ') || '-'
      }))

      return NextResponse.json(result)
    } else {
      const { data, error } = await supabaseAdmin
        .from('shifts')
        .select('date, total_income, hours')
        .eq('user_id', id)
        .gt('total_income', 0)
        .order('date', { ascending: false })

      if (error) {
        throw error
      }

      const grouped = (data || []).reduce((acc: any, shift: any) => {
        const month = shift.date.substring(0, 7)
        if (!acc[month]) {
          acc[month] = { month, income: 0, hours: 0, shifts: 0 }
        }
        acc[month].income += parseFloat(shift.total_income || 0)
        acc[month].hours += parseFloat(shift.hours || 0)
        acc[month].shifts += 1
        return acc
      }, {})

      const result = Object.values(grouped)
        .map((item: any) => ({
          month: item.month,
          income: item.income,
          hours: item.hours,
          shifts: item.shifts,
          avg_per_shift: item.shifts > 0 ? item.income / item.shifts : 0
        }))
        .sort((a: any, b: any) => b.month.localeCompare(a.month))

      return NextResponse.json(result)
    }
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    )
  }
}
