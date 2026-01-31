import { config } from 'dotenv'
import { resolve } from 'path'
import { createClient } from '@supabase/supabase-js'

// Загружаем переменные окружения из .env.local
config({ path: resolve(__dirname, '../.env.local') })

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY!
const adminEmail = process.env.NEXT_PUBLIC_ADMIN_EMAIL!
const newPassword = '0987654321'

const supabaseAdmin = createClient(supabaseUrl, supabaseServiceRoleKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false
  }
})

async function setAdminPassword() {
  try {
    console.log(`Обновление пароля для ${adminEmail}...`)
    
    // Находим пользователя по email
    const { data: users, error: findError } = await supabaseAdmin.auth.admin.listUsers()
    
    if (findError) {
      throw findError
    }
    
    const user = users.users.find(u => u.email === adminEmail)
    
    if (!user) {
      console.log('Пользователь не найден. Создаю нового пользователя...')
      
      // Создаем нового пользователя
      const { data: newUser, error: createError } = await supabaseAdmin.auth.admin.createUser({
        email: adminEmail,
        password: newPassword,
        email_confirm: true
      })
      
      if (createError) {
        throw createError
      }
      
      console.log('✅ Пользователь создан успешно!')
      console.log(`Email: ${newUser.user.email}`)
      return
    }
    
    // Обновляем пароль существующего пользователя
    const { data, error } = await supabaseAdmin.auth.admin.updateUserById(
      user.id,
      { password: newPassword }
    )
    
    if (error) {
      throw error
    }
    
    console.log('✅ Пароль успешно обновлен!')
    console.log(`Email: ${data.user.email}`)
    console.log(`Новый пароль: ${newPassword}`)
  } catch (error: any) {
    console.error('❌ Ошибка:', error.message)
    process.exit(1)
  }
}

setAdminPassword()
