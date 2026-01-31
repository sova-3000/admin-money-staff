# Деплой на Vercel

## Шаг 1: Подготовка репозитория

Убедитесь, что проект закоммичен и запушен в Git репозиторий (GitHub, GitLab или Bitbucket).

```bash
git add .
git commit -m "Prepare for Vercel deployment"
git push
```

## Шаг 2: Подключение проекта к Vercel

1. Зайдите на [vercel.com](https://vercel.com) и войдите в аккаунт
2. Нажмите **"Add New Project"** или **"Import Project"**
3. Выберите ваш Git провайдер (GitHub/GitLab/Bitbucket)
4. Найдите репозиторий `admin-dashboard` и нажмите **"Import"**

## Шаг 3: Настройка проекта в Vercel

### Framework Preset
Vercel автоматически определит Next.js, но убедитесь что:
- **Framework Preset**: `Next.js`
- **Root Directory**: `.` (корень проекта)
- **Build Command**: `npm run build` (должно быть автоматически)
- **Output Directory**: `.next` (должно быть автоматически)
- **Install Command**: `npm install` (должно быть автоматически)

### Переменные окружения

**ВАЖНО:** Добавьте все переменные окружения в Vercel Dashboard перед деплоем!

В разделе **"Environment Variables"** добавьте:

```
NEXT_PUBLIC_SUPABASE_URL=https://sjlqgrmfrzpufwhdrfcl.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=sb_publishable_cM9daUmUDGctivQc1FjveA_6RaaCrGo
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key_here
TELEGRAM_BOT_TOKEN=8370290929:AAHdabNrhHN-zKgFcjOMI-u4SGfPJhapglM
NEXT_PUBLIC_ADMIN_EMAIL=your_email@example.com
```

**Где взять значения:**
- `NEXT_PUBLIC_SUPABASE_URL` и `NEXT_PUBLIC_SUPABASE_ANON_KEY` - из вашего Supabase проекта
- `SUPABASE_SERVICE_ROLE_KEY` - из Supabase Dashboard → Settings → API → service_role key
- `TELEGRAM_BOT_TOKEN` - из вашего Telegram бота
- `NEXT_PUBLIC_ADMIN_EMAIL` - ваш email для входа в админ-панель

**Важно:**
- Для каждой переменной выберите окружения: **Production**, **Preview**, **Development** (или только Production)
- `SUPABASE_SERVICE_ROLE_KEY` - секретный ключ, не публикуйте его!

## Шаг 4: Деплой

1. После добавления всех переменных окружения нажмите **"Deploy"**
2. Vercel автоматически:
   - Установит зависимости (`npm install`)
   - Соберет проект (`npm run build`)
   - Задеплоит на продакшн

## Шаг 5: Проверка деплоя

После успешного деплоя:

1. Откройте URL вашего проекта (например: `admin-dashboard.vercel.app`)
2. Проверьте, что страница загружается
3. Попробуйте войти через `/login` с вашим admin email
4. Проверьте работу всех страниц:
   - Главная (статистика)
   - Места работ (`/workplaces`)
   - Пользователи (`/users`)
   - Рассылка (`/messages`)

## Возможные проблемы

### Ошибка при билде: "Missing Supabase environment variables"
- Убедитесь, что все переменные окружения добавлены в Vercel Dashboard
- Проверьте, что переменные добавлены для нужных окружений (Production/Preview)

### Ошибка авторизации
- Проверьте, что `NEXT_PUBLIC_ADMIN_EMAIL` совпадает с email в Supabase
- Убедитесь, что пользователь с этим email существует в Supabase Auth

### API routes не работают
- Проверьте, что `SUPABASE_SERVICE_ROLE_KEY` правильно добавлен
- Проверьте логи в Vercel Dashboard → Functions

## Обновление проекта

После каждого push в основную ветку (обычно `main` или `master`), Vercel автоматически:
- Создаст новый деплой
- Запустит билд
- Обновит продакшн (если деплой успешен)

Вы также можете создать Preview деплой для других веток.

## Домены

В Vercel Dashboard → Settings → Domains вы можете:
- Добавить кастомный домен
- Настроить SSL сертификат (автоматически)

## Мониторинг

В Vercel Dashboard вы можете:
- Просматривать логи деплоев
- Видеть метрики производительности
- Настраивать алерты
