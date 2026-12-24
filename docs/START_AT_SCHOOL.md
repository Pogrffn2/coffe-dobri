# Запуск проекта «Кафе Доброты» на компьютере в учебном заведении

Эта инструкция предназначена для Windows 10/11. Она описывает локальный запуск проекта на одном компьютере для демонстрации и проверки.

**Важно:** исходники проекта не нужно переписывать или переносить вручную. Они скачиваются из GitHub целиком. Файлы `.env`, зависимости и база данных создаются отдельно на учебном компьютере.

Репозиторий: https://github.com/Pogrffn2/coffe-dobri  
Ветка: `main`

---

## 1. Что должно быть установлено

Перед началом проверь, нет ли нужных программ на компьютере. Открывай PowerShell и выполняй команды проверки из раздела 2.

| Программа | Для чего нужна | Официальная страница |
|---|---|---|
| Git for Windows | Скачать проект из GitHub | https://git-scm.com/download/win |
| PHP 8.5 x64 | Запуск Laravel | https://www.php.net/downloads.php?os=windows&version=8.5 |
| Composer 2 | Установка PHP-зависимостей | https://getcomposer.org/download/ |
| Node.js 26 LTS (npm входит в установщик) | Установка и запуск React/Vite | https://nodejs.org/en/download/ |
| MySQL Community Server 8.4 LTS | База данных | https://dev.mysql.com/downloads/mysql/8.4.html?os=3 |
| MySQL Workbench | Создание базы и импорт SQL-файла | https://dev.mysql.com/downloads/workbench/ |

**Необязательно:** Visual Studio Code или другой редактор текста. Для запуска проекта он не требуется.

Если на компьютере учебного заведения запрещена самостоятельная установка программ или требуются права администратора, попроси преподавателя или системного администратора установить необходимые компоненты. Не пытайся обходить ограничения компьютера.

### PHP и расширения

В `backend/composer.json` указано требование PHP `^8.3`. Для этой инструкции используется PHP 8.5 x64.

Для PHP должны быть доступны расширения, перечисленные в README проекта: `pdo_mysql`, `mbstring`, `openssl`, `fileinfo`, `xml`, `ctype`, `tokenizer`, `dom`, `curl`, `json`, `bcmath`. Для обработки изображений желательно также `gd`.

При ручной установке PHP для Windows:
1. Скачай Windows x64 ZIP PHP 8.5 с официальной страницы PHP.
2. Распакуй его, например, в `C:\tools\php85`.
3. Создай `php.ini` копированием `php.ini-development`.
4. В `php.ini` проверь `extension_dir="ext"` и включи требуемые расширения, доступные в этой сборке.
5. Добавь `C:\tools\php85` в переменную PATH Windows.
6. Закрой и заново открой PowerShell.

Если не получается настроить PHP или расширения, попроси преподавателя/администратора помочь с установкой.

---

## 2. Проверить установленные программы

Открой новое окно PowerShell и выполни:

```powershell
git --version
php -v
composer --version
node -v
npm -v
php -m
```

Убедись, что команды `git`, `php`, `composer`, `node` и `npm` распознаются.

В выводе `php -m` проверь наличие нужных PHP-расширений, в первую очередь `pdo_mysql`, `mbstring`, `openssl`, `fileinfo`, `curl`, `dom`, `xml` и `bcmath`.

Убедись, что MySQL Server установлен и запущен. В MySQL Workbench должно получаться подключиться к локальному серверу, обычно `127.0.0.1:3306`.

---

## 3. Скачать проект из GitHub

Открой PowerShell:

```powershell
New-Item -ItemType Directory -Force C:\Projects | Out-Null
Set-Location C:\Projects
git clone https://github.com/Pogrffn2/coffe-dobri.git cafe-dobroty
Set-Location C:\Projects\cafe-dobroty
```

После клонирования должны быть папки `backend` и `frontend`.

Проверь, что в репозитории есть файл:

```text
backend\database\public-data.sql
```

Если этого файла нет на GitHub, значит, публичный SQL-файл ещё не был отправлен в репозиторий. До восстановления базы попроси владельца проекта загрузить его.

**Не нужно вручную скачивать и раскладывать фотографии:** они уже находятся в репозитории в `backend/storage/app/public/menu`.

---

## 4. Создать пустую базу MySQL

1. Открой MySQL Workbench.
2. Подключись к локальному MySQL Server.
3. Открой новую вкладку SQL.
4. Выполни:

```sql
CREATE DATABASE cafe_dobroty
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;
```

Это создаёт отдельную пустую базу с именем `cafe_dobroty`. Не выбирай и не удаляй другие базы.

Запомни имя пользователя и пароль локального MySQL. Они понадобятся только для настройки `.env` на этом компьютере.

---

## 5. Настроить Laravel (Backend)

В PowerShell:

```powershell
Set-Location C:\Projects\cafe-dobroty\backend
Copy-Item .env.example .env
notepad .env
```

В открывшемся файле проверь и настрой следующие значения:

```dotenv
APP_ENV=local
APP_DEBUG=true
APP_URL=http://127.0.0.1:8000
FRONTEND_URL=http://127.0.0.1:5173

DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=cafe_dobroty
DB_USERNAME=root
DB_PASSWORD=ПАРОЛЬ_ЛОКАЛЬНОГО_MYSQL

FILESYSTEM_DISK=public

ADMIN_NAME="Администратор"
ADMIN_EMAIL=ТВОЙ_EMAIL_ДЛЯ_ВХОДА
ADMIN_PASSWORD=ПРИДУМАЙ_СВОЙ_ПАРОЛЬ
```

Замени `ПАРОЛЬ_ЛОКАЛЬНОГО_MYSQL`, `ТВОЙ_EMAIL_ДЛЯ_ВХОДА` и `ПРИДУМАЙ_СВОЙ_ПАРОЛЬ` на собственные значения. Не используй примеры как настоящие пароли.

Сохрани файл и закрой Блокнот.

**Файл `backend/.env` нельзя отправлять в GitHub.** В нём находятся локальные настройки и пароль. В репозитории должен оставаться только `.env.example`.

Установи PHP-зависимости и создай ключ приложения:

```powershell
composer install
php artisan key:generate
```

Создай таблицы в пустой базе:

```powershell
php artisan migrate
```

Создай ссылку для публичных изображений:

```powershell
php artisan storage:link
```

Если команда `storage:link` выдаёт ошибку прав Windows, обратись к преподавателю или системному администратору.

**Не выполняй `php artisan migrate:fresh` и не запускай `php artisan db:seed` для этого сценария.** Таблицы создаются миграциями, а данные будут импортированы из отдельного SQL-файла. Это позволит не добавлять повторно стартовые записи сидера.

---

## 6. Импортировать публичные данные сайта

В репозитории должен находиться файл:

```text
C:\Projects\cafe-dobroty\backend\database\public-data.sql
```

Он содержит данные шести таблиц сайта: `events`, `menus`, `menu_items`, `galleries`, `faqs`, `settings`. В нём нет таблиц заявок, пользователей и токенов. Структуру таблиц перед импортом создаёт Laravel.

Импорт выполняется **один раз в только что созданную пустую базу после `php artisan migrate`**.

### Импорт через MySQL Workbench

1. Открой MySQL Workbench и подключись к тому же локальному серверу.
2. В панели `SCHEMAS` найди `cafe_dobroty` и сделай её активной (обычно двойным щелчком по названию).
3. Выбери `File → Open SQL Script`.
4. Открой файл `C:\Projects\cafe-dobroty\backend\database\public-data.sql`.
5. В начале открытого SQL-скрипта добавь строку:

```sql
USE cafe_dobroty;
```

6. Запусти весь скрипт кнопкой с изображением молнии (Execute).
7. Убедись, что внизу нет ошибок выполнения.

Добавленная строка `USE cafe_dobroty;` нужна, чтобы Workbench точно выполнил вставки в правильную базу. Сам файл в репозитории изменять и сохранять не нужно.

**Не запускай импорт повторно поверх уже заполненных таблиц:** в файле есть исходные идентификаторы записей, и повторная вставка может завершиться ошибками дублирования.

### Проверить количество записей

В MySQL Workbench выполни:

```sql
USE cafe_dobroty;

SELECT 'events' AS table_name, COUNT(*) AS row_count FROM events
UNION ALL
SELECT 'menus', COUNT(*) FROM menus
UNION ALL
SELECT 'menu_items', COUNT(*) FROM menu_items
UNION ALL
SELECT 'galleries', COUNT(*) FROM galleries
UNION ALL
SELECT 'faqs', COUNT(*) FROM faqs
UNION ALL
SELECT 'settings', COUNT(*) FROM settings;
```

Ожидаемые значения для опубликованного набора данных:

| Таблица | Ожидается |
|---|---:|
| events | 10 |
| menus | 14 |
| menu_items | 81 |
| galleries | 5 |
| faqs | 6 |
| settings | 14 |

В `seating_options` в исходной базе было 0 записей. Схемы рассадки можно будет добавить позже через административную панель.

---

## 7. Создать локальную учётную запись администратора

Администратор не переносится в публичном SQL-файле. Создай новую учётную запись на учебном компьютере.

Убедись, что в `backend/.env` заполнены `ADMIN_EMAIL`, `ADMIN_PASSWORD` и `ADMIN_NAME`.

В PowerShell, находясь в папке `backend`, запусти:

```powershell
php artisan tinker
```

В интерактивной консоли Tinker вставь:

```php
\App\Models\User::updateOrCreate(
    ['email' => env('ADMIN_EMAIL')],
    [
        'name' => env('ADMIN_NAME', 'Администратор'),
        'password' => \Illuminate\Support\Facades\Hash::make(env('ADMIN_PASSWORD')),
        'is_admin' => true,
    ]
);
```

Должен вернуться созданный или обновлённый пользователь. Затем выйди из Tinker:

```php
exit
```

Для входа в `/admin` используй email и пароль, которые указал в локальном `backend/.env`.

Не записывай пароль в этот документ, не отправляй его в чат и не добавляй `.env` в Git.

---

## 8. Настроить Frontend

Открой **второе** окно PowerShell:

```powershell
Set-Location C:\Projects\cafe-dobroty\frontend
Copy-Item .env.example .env
notepad .env
```

Убедись, что в `frontend/.env` указано:

```dotenv
VITE_API_URL=http://127.0.0.1:8000/api
```

Сохрани и закрой файл.

Установи зависимости строго по lock-файлу:

```powershell
npm ci
```

Не нужно копировать `node_modules` с другого компьютера: `npm ci` скачает необходимые зависимости.

---

## 9. Запустить сайт

Нужно оставить открытыми **два окна PowerShell**.

### Окно №1 — Backend (Laravel API)

```powershell
Set-Location C:\Projects\cafe-dobroty\backend
php artisan serve --host=127.0.0.1 --port=8000
```

Не закрывай это окно, пока работаешь с сайтом.

### Окно №2 — Frontend (React/Vite)

```powershell
Set-Location C:\Projects\cafe-dobroty\frontend
npm run dev -- --host 127.0.0.1
```

Не закрывай это окно тоже.

### Открыть в браузере

| Что открыть | Адрес |
|---|---|
| Главная страница | http://127.0.0.1:5173 |
| Административная панель | http://127.0.0.1:5173/admin |
| Проверка API | http://127.0.0.1:8000/api/health |

В административной панели войди с локальными данными администратора из шага 7.

---

## 10. Что проверить перед демонстрацией

- [ ] Главная страница открывается.
- [ ] Данные меню загружаются.
- [ ] Отображаются фотографии блюд.
- [ ] Открывается PDF меню, если ссылка на него используется на странице.
- [ ] Открывается административная панель.
- [ ] Администратор может войти.
- [ ] В админ-панели отображаются меню, события, галерея, FAQ и настройки.
- [ ] Форма заявки отображается. Для реальной отправки и сохранения заявки нужен работающий Backend и доступная база MySQL.

Если изображения не открываются, проверь, что `php artisan storage:link` завершился без ошибки и каталог `backend/storage/app/public/menu` присутствует после клонирования.

Если страница не открывается, сначала проверь, что оба окна PowerShell всё ещё работают и в них нет ошибок. Если порт занят или не хватает PHP-расширения, попроси преподавателя/администратора помочь с настройкой.

---

## 11. Важные правила

1. Не загружай `backend/.env` и `frontend/.env` в GitHub.
2. Не публикуй пароль MySQL и пароль администратора.
3. Не добавляй в GitHub реальные заявки посетителей, таблицы пользователей и токены.
4. Не выполняй `migrate:fresh` на базе с нужными данными.
5. Не запускай импорт `public-data.sql` повторно поверх уже импортированных данных.
6. Не удаляй папки `backend/storage/app/public/menu`, `backend/vendor` или `frontend/node_modules` во время работы сайта.
7. Для обновления исходников позднее используй `git pull` из папки проекта, но сначала сохрани собственные изменения.

## 12. Команды для последующих запусков

После того как всё уже установлено и настроено, повторно скачивать проект и устанавливать зависимости не нужно.

Каждый раз достаточно открыть два окна PowerShell.

**Первое окно:**

```powershell
cd C:\Projects\cafe-dobroty\backend
php artisan serve --host=127.0.0.1 --port=8000
```

**Второе окно:**

```powershell
cd C:\Projects\cafe-dobroty\frontend
npm run dev -- --host 127.0.0.1
```

Затем открой `http://127.0.0.1:5173`.

---

**Результат:** на учебном компьютере будет локальная копия проекта из GitHub, отдельная MySQL-база с публичными данными кафе и новая локальная учётная запись администратора.
