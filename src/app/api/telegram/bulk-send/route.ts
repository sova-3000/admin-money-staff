import { NextRequest, NextResponse } from 'next/server'
import { sendBulkMessages } from '@/lib/telegram'

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData()
    
    const chatIdsStr = formData.get('chatIds') as string
    const message = formData.get('message') as string
    const photoFile = formData.get('photo') as File | null
    const photoUrl = formData.get('photoUrl') as string | null

    if (!chatIdsStr || !message) {
      return NextResponse.json(
        { error: 'Invalid request. chatIds and message are required' },
        { status: 400 }
      )
    }

    let chatIds: number[]
    try {
      chatIds = JSON.parse(chatIdsStr)
    } catch {
      return NextResponse.json(
        { error: 'Invalid chatIds format' },
        { status: 400 }
      )
    }

    if (!Array.isArray(chatIds) || chatIds.length === 0) {
      return NextResponse.json(
        { error: 'No recipients selected' },
        { status: 400 }
      )
    }

    // Определяем фото для отправки
    let photo: File | string | undefined
    if (photoFile && photoFile.size > 0) {
      photo = photoFile
    } else if (photoUrl && photoUrl.trim()) {
      photo = photoUrl.trim()
    }

    const result = await sendBulkMessages(chatIds, message, undefined, photo)

    return NextResponse.json({
      success: true,
      results: result.results,
      errors: result.errors,
      total: chatIds.length,
      sent: result.results.length,
      failed: result.errors.length
    })
  } catch (error: any) {
    console.error('Bulk send error:', error)
    return NextResponse.json(
      { error: error.message || 'Internal server error' },
      { status: 500 }
    )
  }
}
