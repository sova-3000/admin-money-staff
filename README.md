# Admin Dashboard

Админ-панель для управления приложением и анализа заработков пользователей.

## Возможности

- 📊 Статистика пользователей и мест работ
- 💰 Топ заработков пользователей
- 🏢 Список мест работ с фильтрацией
- 👥 Список всех пользователей
- 📈 Детальная информация о заработках пользователя (по дням и месяцам)
- 📨 Массовая рассылка сообщений через Telegram с фильтрами

## Установка

1. Установите зависимости:
```bash
npm install
```

2. Настройте переменные окружения:
   - Создайте файл `.env.local` в корне проекта `admin-dashboard/`
   - Добавьте следующие переменные:
     ```
     # Supabase (из основного проекта)
     NEXT_PUBLIC_SUPABASE_URL=https://sjlqgrmfrzpufwhdrfcl.supabase.co
     NEXT_PUBLIC_SUPABASE_ANON_KEY=sb_publishable_cM9daUmUDGctivQc1FjveA_6RaaCrGo
     
     # Service Role Key - получить из Supabase Dashboard -> Settings -> API
     SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
     
     # Telegram Bot Token
     TELEGRAM_BOT_TOKEN=8370290929:AAHdabNrhHN-zKgFcjOMI-u4SGfPJhapglM
     
     # Ваш email для авторизации в админ-панели
     NEXT_PUBLIC_ADMIN_EMAIL=your_email@example.com
     ```
   
   **Важно:** `SUPABASE_SERVICE_ROLE_KEY` нужно получить из Supabase Dashboard:
   - Зайдите в Supabase Dashboard
   - Settings -> API
   - Скопируйте `service_role` key (секретный ключ, не публикуйте его!)

3. Запустите dev сервер:
```bash
npm run dev
```

## Деплой на Vercel

**📖 Подробная инструкция:** См. [VERCEL_DEPLOY.md](./VERCEL_DEPLOY.md)

### Быстрый старт:

1. **Подключите репозиторий к Vercel:**
   - Зайдите на [vercel.com](https://vercel.com)
   - Нажмите "Add New Project" → выберите ваш репозиторий

2. **Добавьте переменные окружения в Vercel Dashboard:**
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY` (секретный ключ!)
   - `TELEGRAM_BOT_TOKEN`
   - `NEXT_PUBLIC_ADMIN_EMAIL`

3. **Деплой произойдет автоматически** после первого push

**✅ Проект готов к деплою** - все TypeScript ошибки исправлены, билд проходит успешно.

## Структура проекта

- `src/app/` - Страницы Next.js
- `src/components/` - React компоненты
- `src/hooks/` - Custom React хуки
- `src/lib/` - Утилиты (Supabase, Telegram)

## Авторизация

Только пользователь с email, указанным в `NEXT_PUBLIC_ADMIN_EMAIL`, может войти в админ-панель.
