import { NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase-server'

export async function GET() {
  try {
    const { data } = await supabaseAdmin
      .from('user_profiles')
      .select('position')
      .not('position', 'is', null)

    const uniquePositions = [...new Set(data?.map(u => u.position).filter(Boolean))]
    return NextResponse.json(uniquePositions.sort())
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    )
  }
}
