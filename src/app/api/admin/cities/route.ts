import { NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase-server'

export async function GET() {
  try {
    const { data } = await supabaseAdmin
      .from('user_profiles')
      .select('city')
      .not('city', 'is', null)

    const uniqueCities = [...new Set(data?.map(u => u.city).filter(Boolean))]
    return NextResponse.json(uniqueCities.sort())
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    )
  }
}
