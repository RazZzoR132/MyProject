# 🗂 Файловый архив · Медиапортал

Веб-сайт для хранения и просмотра файлов: архивы, фотогалерея, видео и музыка.
С панелью администратора, облачным хранилищем, живым поиском и адаптивным дизайном
(тёмная/светлая тема). Работает в РФ без VPN, полностью на бесплатных тарифах.

## 🧩 Стек

| Слой | Технология |
|---|---|
| Фронтенд | **React (Vite) + Tailwind CSS**, `HashRouter` |
| Backend / Auth / Storage | **Supabase** (PostgreSQL + Auth + Storage) |
| Иконки | `lucide-react` |
| Хостинг + домен | **GitHub Pages** (`username.github.io/repo-name`) |

Разделы: **Все файлы / Архивы**, **Фотогалерея** (лайтбокс), **Видео** (HTML5-плеер),
**Музыка** (глобальный мини-плеер, играет при переходе по страницам).

---

## 🚀 Локальный запуск

```bash
# 1. Установка зависимостей
npm install

# 2. Настройка ключей Supabase (см. ниже раздел про Supabase)
#    создайте файл .env на основе .env.example

# 3. Запуск dev-сервера
npm run dev
```

Откроется на `http://localhost:5173`.

Сборка продакшн-версии: `npm run build` → результат в папке `dist/`.

---

## 🗄 Настройка Supabase

### 1. Создать проект
[supabase.com/dashboard](https://supabase.com/dashboard) → **New project** → имя, пароль БД, регион (например Frankfurt).

### 2. Применить схему БД
**SQL Editor → New query** → вставьте содержимое файла [`supabase/schema.sql`](supabase/schema.sql) → **Run**.

Скрипт создаст:
- таблицу `media_items` (с полем `category`: `archive` / `photo` / `video` / `audio`);
- бакет Storage **`media`** (публичный);
- **RLS-политики**: читать/скачивать могут все, писать/удалять — только авторизованный админ;
- функцию `increment_downloads` для счётчика скачиваний.

### 3. Отключить регистрацию
**Authentication → Sign In / Providers → Email** → снимите **Allow new users to sign up**.
Так зарегистрируетесь только вы вручную.

### 4. Создать администратора
**Authentication → Users → Add user → Create new user** → ваш email + пароль.

### 5. Получить ключи
**Project Settings → API**:
- **Project URL** → `VITE_SUPABASE_URL`
- **anon public** → `VITE_SUPABASE_ANON_KEY`

### 6. Локальный `.env`
```env
VITE_SUPABASE_URL=https://ваш-проект.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOi...
```
> `anon`-ключ безопасен для фронтенда — доступ ограничен RLS. `service_role` нигде на клиенте не используйте.

---

## 🌐 Деплой на GitHub Pages

### Шаг 1. Создать репозиторий
На GitHub создайте **новый пустой публичный репозиторий**, например `media-portal`.

### Шаг 2. Запушить проект
В папке `media-portal` (из терминала VS Code):

```bash
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/USERNAME/media-portal.git
git push -u origin main
```

### Шаг 3. Добавить ключи Supabase в Secrets
В репозитории: **Settings → Secrets and variables → Actions → New repository secret**

| Name | Secret |
|---|---|
| `VITE_SUPABASE_URL` | Project URL из Supabase |
| `VITE_SUPABASE_ANON_KEY` | anon public ключ из Supabase |

Эти значения workflow подставит при сборке (`npm run build`).

### Шаг 4. Включить GitHub Pages
**Settings → Pages → Build and deployment → Source: GitHub Actions**

> Ничего больше настраивать не нужно — файл `.github/workflows/deploy.yml` уже готов.

### Шаг 5. Дождаться деплоя
Вкладка **Actions** → workflow *Deploy to GitHub Pages* → дождитесь зелёной галочки.

### Готово 🎉
Сайт доступен по адресу:
```
https://USERNAME.github.io/media-portal/
Админка: https://USERNAME.github.io/media-portal/#/admin
```

---

## 🔁 Как обновлять контент

- **Файлы** — через админ-панель `#/admin` (drag-and-drop, автоопределение раздела, редактирование, удаление).
- **Код сайта** — обычный `git push` в ветку `main`, GitHub Actions пересоберёт и опубликует автоматически.

---

## 🔒 Безопасность

- **RLS на `media_items`**: `SELECT` — всем; `INSERT/UPDATE/DELETE` — только `authenticated`.
- **RLS на Storage**: чтение — всем; загрузка/замена/удаление — только `authenticated`.
- **Регистрация отключена** — единственный аккаунт создаётся вручную в Supabase.

---

## 📁 Структура проекта

```
media-portal/
├── .env.example              # шаблон переменных окружения
├── .github/workflows/deploy.yml   # автодеплой на GitHub Pages
├── supabase/schema.sql       # схема БД + Storage + RLS
└── src/
    ├── App.jsx               # маршруты + тема + аудио-плеер
    ├── components/           # Navbar, FileCard, MiniPlayer, Lightbox, UploadForm, EditItemModal...
    ├── context/              # ThemeContext, AudioPlayerContext
    ├── hooks/                # useMediaItems, useAdminAuth
    ├── lib/                  # supabase.js, mediaService.js, utils.js
    └── pages/                # Archive, Photo, Video, Music, Admin*
```
