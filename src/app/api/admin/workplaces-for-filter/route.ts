import { NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase-server'

// API для получения списка мест работы для фильтра рассылки
// Группирует по position для удобства выбора
export async function GET(request: Request) {
  try {
    const { data: workplaces, error } = await supabaseAdmin
      .from('workplaces')
      .select('id, name, city, position')
      .eq('is_archived', false)
      .order('position', { ascending: true })
      .order('name', { ascending: true })

    if (error) {
      throw error
    }

    if (!workplaces || workplaces.length === 0) {
      return NextResponse.json([])
    }

    // Группируем по position для удобства
    const grouped = workplaces.reduce((acc: any, wp: any) => {
      const key = wp.position || 'Без должности'
      if (!acc[key]) {
        acc[key] = []
      }
      acc[key].push({
        id: wp.id,
        name: wp.name,
        city: wp.city,
        position: wp.position
      })
      return acc
    }, {})

    // Преобразуем в массив для удобства отображения
    const result = Object.entries(grouped).map(([position, items]: [string, any]) => ({
      position,
      workplaces: items
    }))

    return NextResponse.json(result)
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    )
  }
}
