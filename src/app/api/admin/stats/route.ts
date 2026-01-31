import { NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase-server'

export async function GET() {
  try {
    const [usersResult, workplacesResult, telegramUsersResult, usersByCity] = await Promise.all([
      supabaseAdmin
        .from('user_profiles')
        .select('*', { count: 'exact', head: true }),
      
      supabaseAdmin
        .from('workplaces')
        .select('*', { count: 'exact', head: true })
        .eq('is_archived', false),
      
      supabaseAdmin
        .from('user_profiles')
        .select('telegram_id')
        .not('telegram_id', 'is', null),
      
      supabaseAdmin
        .from('user_profiles')
        .select('city')
        .not('city', 'is', null)
    ])

    const cityStats = usersByCity.data?.reduce((acc: any, user) => {
      if (user.city) {
        acc[user.city] = (acc[user.city] || 0) + 1
      }
      return acc
    }, {}) || {}

    return NextResponse.json({
      totalUsers: usersResult.count || 0,
      totalWorkplaces: workplacesResult.count || 0,
      telegramUsersCount: telegramUsersResult.data?.length || 0,
      cityStats
    })
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    )
  }
}
