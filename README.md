# Точка Опоры

Многораздельное веб-приложение для онлайн-помощи с учёбой (9–11 классы, цены в тенге ₸), построенное на **Vite + React + TypeScript** с поддержкой **Supabase** (аккаунты учеников, облачные отзывы и заявки) и серверного ИИ-чата через **Cloudflare Pages Functions**.

Создано с фокусом на конкурс IT-проектов **«Digital Future: идеи, меняющие мир»** (направления **Social Impact** и **Startup Project**).

---

## Что внутри
- **Дизайн-система**: тёмная тема «Спокойный фокус» (`#0E1110`, dot grid, карточки `#161B19`, изумрудный акцент) и светлая «Дневной режим» (`#F7F6F2`, глубокий лесной зелёный `#1B4332`).
- **Настройки оформления** (без настроек разработчика): переключение темы, **отдельный переключатель «Новогодний дизайн»** и **отдельный переключатель «Снег»** (canvas). Сохраняются в `localStorage`.
- **Разделы**:
  - **Главная**: hero-экран с интерактивным разбором, статистика, преимущества, каталог 6 предметов, предпросмотр формата урока, шаги `01–04`, учебный календарь, тарифы в ₸, FAQ-аккордеон.
  - **Учителя**: 9 преподавателей, поиск, сортировка, фильтры по предмету и цели, кликабельные слоты времени с автоподстановкой в заявку.
  - **ИИ-помощник**: потоковый SSE-чат с Markdown и формулами (KaTeX), кнопки «Похожая задача» и «Сохранить .md / .txt», таймер Pomodoro (25/5, 50/10).
  - **Отзывы**: сводка и распределение оценок, фильтры, публикация отзывов через **аккаунт ученика в Supabase** (или локальный режим, если база ещё не подключена).
  - **Личный кабинет (Supabase Auth)**: регистрация/вход по email, сохранение имени и класса (`9–11`), просмотр и удаление своих заявок на занятия.

---

## Шаг 1. Подключение базы данных Supabase (аккаунты, отзывы, заявки)
1. Зарегистрируйтесь на [supabase.com](https://supabase.com/) и нажмите **New project**.
2. В левом меню откройте **SQL Editor → New query**, вставьте содержимое файла [`supabase/schema.sql`](./supabase/schema.sql) и нажмите **Run**.
   - Автоматически создадутся таблицы `profiles`, `reviews`, `bookings`, `study_sessions` с защитой **Row Level Security (RLS)** и триггером создания профиля при регистрации.
3. *(Удобно для конкурса/демо)*: в **Authentication → Providers → Email** можно временно отключить *Confirm email*, чтобы новые ученики и судьи сразу входили без подтверждения почты.
4. Откройте **Project Settings → API** и скопируйте **Project URL** и **anon public** ключ:
   - `VITE_SUPABASE_URL` = Project URL
   - `VITE_SUPABASE_ANON_KEY` = anon public key
   - **Важно:** никогда не используйте `service_role` ключ на фронтенде!

---

## Шаг 2. API-ключ для ИИ-помощника
- **Google Gemini (бесплатный тариф):** откройте [Google AI Studio](https://aistudio.google.com/apikey) → **Create API key**.
- Задаётся **только на сервере** как `GEMINI_API_KEY` (никаких ключей в клиентском коде или GitHub!).
- Альтернатива: **Groq** / **OpenAI** через переменные `OPENAI_API_KEY`, `OPENAI_BASE_URL`, `OPENAI_MODEL`.

---

## Шаг 3. Локальный запуск
```bash
npm install
cp .env.example .env.local
# впишите VITE_SUPABASE_URL и VITE_SUPABASE_ANON_KEY в .env.local
npm run dev
```

Чтобы проверить реальный эндпоинт `/api/chat` локально вместе с Cloudflare Pages Functions:
```bash
cp .dev.vars.example .dev.vars
# впишите GEMINI_API_KEY в .dev.vars
npm run build
npx wrangler pages dev dist
```

---

## Шаг 4. Деплой через GitHub → Cloudflare Pages
1. Запушьте код в ваш репозиторий на GitHub (`.env*` и `.dev.vars` уже в `.gitignore`).
2. **Cloudflare Dashboard → Workers & Pages → Create → Pages → Connect to Git**.
3. Настройки сборки:
   - **Framework preset:** `Vite`
   - **Build command:** `npm run build`
   - **Build output directory:** `dist`
4. **Settings → Environment variables** добавьте:
   - `GEMINI_API_KEY` *(Secret)* — ключ Google AI Studio
   - `VITE_SUPABASE_URL` — Project URL из Supabase
   - `VITE_SUPABASE_ANON_KEY` — anon public key из Supabase
5. Нажмите **Save and Deploy** (при добавлении новых `VITE_*` переменных сделайте **Retry deployment**, чтобы Vite вшил их при сборке).

### Аналог: Vercel / Netlify
- **Vercel:** подключите репозиторий (`Build: npm run build`, `Output: dist`), добавьте те же 3 переменные в Environment Variables; для `/api/chat` перенесите обработчик из `functions/api/chat.ts` в `api/chat.ts`.
- **Netlify:** `Build: npm run build`, `Publish: dist`, функция в `netlify/functions/chat.ts` с редиректом `/api/chat → /.netlify/functions/chat`.

---

## План защиты проекта для жюри «Digital Future» (3–4 минуты)
1. **Проблема (30 сек):** школьникам 9–11 классов трудно быстро закрывать пробелы перед СОР/СОЧ без стресса, дорогих курсов и бесконечной зубрёжки.
2. **Решение и направление (30 сек):** «Точка Опоры» — это одновременно **Social Impact** (доступная помощь, понятные конспекты, встроенный ИИ-наставник и таймер фокусировки) и **Startup Project** (монетизация через прозрачные уроки и пакеты в тенге ₸).
3. **Живое демо сайта (1.5–2 мин):**
   - Показать Главную, интерактивный разбор формул и переключение тем (включая новогодний режим и снег).
   - В «Учителях» отфильтровать предмет, кликнуть слот времени и показать автоподстановку в заявку.
   - В «ИИ-помощнике» решить задачу с KaTeX-формулами, нажать «Похожая задача» и скачать конспект `.md`.
   - Зайти в аккаунт ученика (Supabase), показать «Мои заявки» и оставить подтверждённый отзыв.
4. **Технологии и безопасность (30 сек):** Vite + React + TypeScript, Cloudflare Pages Functions (API-ключ скрыт на сервере), Supabase PostgreSQL + Auth + RLS-защита данных.
5. **Планы развития (20 сек):** кабинет преподавателя с расписанием, онлайн-доска и уведомления в Telegram/WhatsApp.
