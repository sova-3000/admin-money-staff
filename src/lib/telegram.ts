const BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN || process.env.NEXT_PUBLIC_TELEGRAM_BOT_TOKEN!

if (!BOT_TOKEN) {
  throw new Error('TELEGRAM_BOT_TOKEN is not set')
}

export async function sendTelegramMessage(chatId: number, text: string) {
  const response = await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      chat_id: chatId,
      text: text,
      parse_mode: 'HTML'
    })
  })
  
  if (!response.ok) {
    const error = await response.json().catch(() => ({ description: 'Failed to send message' }))
    throw new Error(error.description || 'Failed to send message')
  }
  
  return response.json()
}

export async function sendTelegramPhoto(
  chatId: number, 
  photo: string | File, // URL string or File object
  caption?: string
) {
  // Если это URL строка, отправляем через JSON
  if (typeof photo === 'string' && (photo.startsWith('http://') || photo.startsWith('https://'))) {
    const response = await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/sendPhoto`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: chatId,
        photo: photo,
        caption: caption,
        parse_mode: 'HTML'
      })
    })
    
    if (!response.ok) {
      const error = await response.json().catch(() => ({ description: 'Failed to send photo' }))
      throw new Error(error.description || 'Failed to send photo')
    }
    
    return response.json()
  }
  
  // Если это файл, отправляем через multipart/form-data
  const formData = new FormData()
  formData.append('chat_id', chatId.toString())
  if (caption) {
    formData.append('caption', caption)
    formData.append('parse_mode', 'HTML')
  }
  
  if (photo instanceof File) {
    formData.append('photo', photo)
  } else {
    throw new Error('Invalid photo format. Expected URL string or File object.')
  }
  
  const response = await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/sendPhoto`, {
    method: 'POST',
    body: formData
  })
  
  if (!response.ok) {
    const error = await response.json().catch(() => ({ description: 'Failed to send photo' }))
    throw new Error(error.description || 'Failed to send photo')
  }
  
  return response.json()
}

export async function sendBulkMessages(
  chatIds: number[], 
  text: string, 
  onProgress?: (current: number, total: number) => void,
  photo?: string | File
) {
  const results = []
  const errors = []
  
  // Telegram ограничивает до 30 сообщений в секунду
  // Делаем задержку 35ms между сообщениями
  for (let i = 0; i < chatIds.length; i++) {
    try {
      if (i > 0) {
        await new Promise(resolve => setTimeout(resolve, 35))
      }
      
      // Если есть фото, отправляем фото с подписью, иначе текстовое сообщение
      if (photo) {
        const result = await sendTelegramPhoto(chatIds[i], photo, text)
        results.push({ chatId: chatIds[i], success: true, result })
      } else {
        const result = await sendTelegramMessage(chatIds[i], text)
        results.push({ chatId: chatIds[i], success: true, result })
      }
      
      if (onProgress) {
        onProgress(i + 1, chatIds.length)
      }
    } catch (error: any) {
      errors.push({ 
        chatId: chatIds[i], 
        error: error.message || 'Unknown error' 
      })
      
      if (onProgress) {
        onProgress(i + 1, chatIds.length)
      }
    }
  }
  
  return { results, errors }
}
