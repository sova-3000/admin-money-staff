# Настройка переменных окружения

## Создайте файл `.env.local` в папке `admin-dashboard/`

Скопируйте следующий шаблон и заполните значения:

```env
# Supabase Configuration
# Из основного проекта (адаптировано для Next.js - заменили VITE_ на NEXT_PUBLIC_)
NEXT_PUBLIC_SUPABASE_URL=https://sjlqgrmfrzpufwhdrfcl.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=sb_publishable_cM9daUmUDGctivQc1FjveA_6RaaCrGo

# Service Role Key - получить из Supabase Dashboard
# Settings -> API -> service_role key (секретный ключ!)
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key_here

# Telegram Bot Token
TELEGRAM_BOT_TOKEN=8370290929:AAHdabNrhHN-zKgFcjOMI-u4SGfPJhapglM

# Ваш email для авторизации в админ-панели
NEXT_PUBLIC_ADMIN_EMAIL=your_email@example.com
```

## Как получить SUPABASE_SERVICE_ROLE_KEY:

1. Зайдите в [Supabase Dashboard](https://supabase.com/dashboard)
2. Выберите ваш проект
3. Перейдите в **Settings** → **API**
4. Найдите секцию **Project API keys**
5. Скопируйте значение **`service_role`** key (⚠️ это секретный ключ, не публикуйте его!)

## Важно:

- Файл `.env.local` не должен попадать в git (уже добавлен в .gitignore)
- `SUPABASE_SERVICE_ROLE_KEY` - это секретный ключ с полным доступом к БД, используйте его только на сервере
- `NEXT_PUBLIC_*` переменные доступны в браузере, поэтому они публичные
