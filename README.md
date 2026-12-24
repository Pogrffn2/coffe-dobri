# Кафе «Доброты» — сайт аренды зала

Одностраничный сайт на React + Vite и API/административная панель на Laravel 13 + MySQL. Тексты и основные элементы сайта загружаются из базы данных. Адрес панели управления: `/admin`.

## Что реализовано

- Первый экран, описание кафе, события, подбор схем рассадки по числу гостей, меню с расчётом стоимости на гостя, галерея-слайдер с просмотром фото, форма заявки, FAQ и контакты.
- Публичные API для событий, схем, меню, галереи, FAQ и настроек.
- Административная авторизация через Laravel Sanctum и закрытые CRUD-маршруты: события, схемы рассадки, меню и блюда, галерея, FAQ, заявки и настройки сайта.
- Загрузка изображений в `backend/storage/app/public` и отдача из `backend/public/storage`.
- Заявки сохраняются в MySQL. При заданном SMTP и `BOOKING_NOTIFY_EMAIL` отправляется письмо менеджеру. Дополнительная миграция достраивает таблицы, если в исходном проекте уже применялись ранние неполные миграции.

## Перед публикацией обязательно заполнить

В переданных материалах не было подтверждённых схем рассадки, списка блюд и цен, точной вместимости зала, стоимости/продолжительности аренды, суммы предоплаты, правил отмены и полного перечня оснащения. Я не стал придумывать эти сведения. После установки откройте `/admin` и внесите подтверждённые данные в разделах «Рассадка», «Меню» и «Настройки». Пока схемы не добавлены, при вводе числа гостей сайт честно предлагает связаться с менеджером; цены меню не показывают вымышленную стоимость.

В качестве стартовых фотографий галереи и первого экрана используются прямые изображения с официальной страницы кафе. Их можно заменить фотографиями, загруженными через админ-панель. Состав блюд и цены не предзаполнены. На сайте есть ссылка на официальный PDF меню.

## Требования

- Windows 10/11 или Linux/macOS.
- PHP 8.5 (Laravel в `composer.json` допускает PHP `^8.3`), Composer 2.
- Расширения PHP: `pdo_mysql`, `mbstring`, `openssl`, `fileinfo`, `xml`, `ctype`, `tokenizer`, `dom`, `curl`, `json`, `bcmath`. Для обработки изображений желательно `gd`.
- MySQL 8.4, кодировка базы `utf8mb4`.
- Node.js 22.18+ и npm.

## Развёртывание локально на Windows (PowerShell)

### 1. Создать базу MySQL

В MySQL Workbench или консоли выполните:

```sql
CREATE DATABASE cafe_dobroty
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;
```

### 2. Настроить Laravel API

Откройте первый PowerShell в корне проекта:

```powershell
cd .\backend
Copy-Item .env.example .env
notepad .env
```

Укажите в `backend/.env` параметры подключения к своей MySQL и создайте данные администратора. Минимальный набор:

```dotenv
APP_NAME="Cafe Dobroty"
APP_ENV=local
APP_DEBUG=true
APP_URL=http://127.0.0.1:8000
FRONTEND_URL=http://127.0.0.1:5173

DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=cafe_dobroty
DB_USERNAME=root
DB_PASSWORD=ВАШ_ПАРОЛЬ

ADMIN_NAME="Администратор"
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=ЗАДАЙТЕ_СЛОЖНЫЙ_ПАРОЛЬ

BOOKING_NOTIFY_EMAIL=manager@example.com
MAIL_MAILER=log
```

Замените email и пароль на собственные. Не публикуйте `.env` и не отправляйте его в Git. Пока `MAIL_MAILER=log`, уведомления записываются в журнал `backend/storage/logs/laravel.log`, но не отправляются по SMTP. Для реальной отправки настройте SMTP вашего почтового провайдера: `MAIL_MAILER=smtp`, `MAIL_HOST`, `MAIL_PORT`, `MAIL_USERNAME`, `MAIL_PASSWORD`, `MAIL_SCHEME` (если требуется провайдером), `MAIL_FROM_ADDRESS`, `MAIL_FROM_NAME`.

Затем в той же папке выполните:

```powershell
composer install
php artisan key:generate
php artisan storage:link
php artisan migrate --seed
php artisan optimize:clear
php artisan serve --host=127.0.0.1 --port=8000
```

Оставьте этот терминал запущенным. Миграции создадут таблицы, а сидер добавит события, типы меню, FAQ, настройки кафе и администратора из `ADMIN_EMAIL`/`ADMIN_PASSWORD`. Если эти две переменные не заданы до `migrate --seed`, пользователь-администратор не будет создан. При смене учётных данных измените `.env` и повторно выполните сидер либо создайте администратора вручную.

### 3. Запустить React

Откройте второй PowerShell в корне проекта:

```powershell
cd .\frontend
Copy-Item .env.example .env
```

Проверьте, что в `frontend/.env` указано:

```dotenv
VITE_API_URL=http://127.0.0.1:8000/api
```

Установите зависимости и запустите Vite:

```powershell
npm ci
npm run dev -- --host 127.0.0.1
```

Откройте сайт: <http://127.0.0.1:5173>. Админ-панель: <http://127.0.0.1:5173/admin>. Войдите email и паролем, указанными в `ADMIN_EMAIL` и `ADMIN_PASSWORD`.

## Подготовка к публикации

1. В `frontend/.env` задайте публичный API URL, например `VITE_API_URL=https://api.example.ru/api`, затем выполните `npm ci` и `npm run build`. На хостинг фронтенда загрузите содержимое `frontend/dist`. В корне этой папки есть `.htaccess` для Apache; для Nginx добавьте SPA fallback `try_files $uri $uri/ /index.html;`, иначе прямой переход на `/admin` может вернуть 404.
2. Разместите backend так, чтобы публичной директорией веб-сервера была **только** `backend/public`, а не корень `backend`. Заполните production `.env`: `APP_ENV=production`, `APP_DEBUG=false`, `APP_URL`, `FRONTEND_URL`, параметры MySQL, SMTP и администратора.
3. В production выполните `composer install --no-dev --optimize-autoloader`, `php artisan migrate --force`, `php artisan storage:link`, `php artisan config:cache`, `php artisan route:cache`, `php artisan view:cache`.
4. Убедитесь, что PHP-FPM/веб-сервер может записывать в `backend/storage` и `backend/bootstrap/cache`. Настройте HTTPS для сайта и API.
5. В админ-панели замените временные данные на подтверждённые сведения кафе и загрузите схемы рассадки/фотографии, которые дал заказчик.

Для production в `backend/.env` значение `FRONTEND_URL` должно совпадать с origin опубликованного сайта. CORS настроен на этот origin и локальный Vite `http://localhost:5173`. Если фронтенд будет на другом домене, измените `FRONTEND_URL` и очистите/пересоберите config cache.

## API (кратко)

Публичные GET: `/api/health`, `/api/events`, `/api/seating-options?guests=20`, `/api/menus`, `/api/gallery`, `/api/faqs`, `/api/settings`. Создание заявки: `POST /api/bookings`. Административные маршруты находятся под `/api/admin/*` и требуют Bearer-токен администратора; токен выдаётся через `POST /api/admin/login`.

## Источники и заметки

- Официальная страница кафе: <https://msdm.ru/cafe-dobro/>. Оттуда взяты опубликованные телефон, часы работы, описание и фотографии.
- Официальное PDF меню: <https://msdm.ru/upload/iblock/39e/43h003aybgvre42vj4berxzq6j41p64d.pdf>. Оно доступно по ссылке на сайте; цены/позиции в базу не переносились, так как содержимое PDF при подготовке сборки не удалось достоверно извлечь.
- Политика персональных данных: <https://msdm.ru/politika-obrabotki-personalnyh-dannyh/>.
- В `docs/requirements` сохранены исходное ТЗ и пояснения, в `docs/references` — приложенные заказчиком референсы.

## Проверки этой сборки

- PHP-файлы прошли `php -l`.
- Laravel 13.49.0 успешно загрузил приложение и показал 41 API-маршрут через `php artisan route:list`.
- Сборка Vite не была выполнена в текущем изолированном окружении: зависимости npm отсутствовали, а `npm ci --offline` остановился на отсутствующем в локальном кеше пакете. Установите зависимости командой `npm ci` на машине с доступом к npm registry и проверьте `npm run build`.
- В окружении сборки отсутствуют драйверы `pdo_mysql`/`pdo_sqlite`, поэтому интеграционный запуск миграций и тестирование реального подключения к базе выполняются уже на машине развёртывания.
