import { NextRequest, NextResponse } from 'next/server'
import { sendTelegramMessage, sendTelegramPhoto } from '@/lib/telegram'

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData()
    
    const message = formData.get('message') as string
    const photoFile = formData.get('photo') as File | null
    const photoUrl = formData.get('photoUrl') as string | null

    if (!message) {
      return NextResponse.json(
        { error: 'Message is required' },
        { status: 400 }
      )
    }

    // Telegram ID админа для тестовых сообщений
    const adminTelegramId = 368301415

    try {
      // Определяем фото для отправки
      let result
      if (photoFile && photoFile.size > 0) {
        result = await sendTelegramPhoto(adminTelegramId, photoFile, message)
      } else if (photoUrl && photoUrl.trim()) {
        result = await sendTelegramPhoto(adminTelegramId, photoUrl.trim(), message)
      } else {
        result = await sendTelegramMessage(adminTelegramId, message)
      }
      
      return NextResponse.json({
        success: true,
        result,
        message: 'Test message sent successfully'
      })
    } catch (error: any) {
      return NextResponse.json(
        { error: error.message || 'Failed to send test message' },
        { status: 500 }
      )
    }
  } catch (error: any) {
    console.error('Test send error:', error)
    return NextResponse.json(
      { error: error.message || 'Internal server error' },
      { status: 500 }
    )
  }
}
