# HotelBook (ЛР 4 и ЛР 5)

## Окружение

Запуск контейнера с СУБД PostgreSQL (нужен для профиля prod; создаются БД `hotelbook` и `hotelbook_test`):

```
podman machine start
podman compose -f docker-compose-db.yml up -d
```

Остановка:

```
podman compose -f docker-compose-db.yml down
podman machine stop
```

(Вместо podman можно использовать `docker compose ...`.)

## Профили dev и prod

| Профиль | СУБД | Как запустить |
| --- | --- | --- |
| dev (по умолчанию) | H2, файл `./data` | `./gradlew` |
| prod | PostgreSQL, БД `hotelbook` | `./gradlew -Pprod` |

Настройки профилей: `src/main/resources/application-dev.yaml`, `application-prod.yaml`
и для тестов `src/test/resources/application-dev.yaml`, `application-prod.yaml`.

Тесты: `./gradlew test` (dev, H2 в памяти) и `./gradlew -Pprod test` (prod, PostgreSQL, БД `hotelbook_test`).

Аргументы командной строки передаются через `-Pargs` (через запятую):

```
./gradlew -Pprod -Pargs="--populate=50000"
```

## Пагинация

Страницы нумеруются с 1. Ответ: `{ "data": [...], "pages": N, "items": M }`.

| С пагинацией | Без пагинации |
| --- | --- |
| `GET /api/1.0/hotel?page=1&size=10` | `GET /api/1.0/hotel/all` |
| `GET /api/1.0/room?page=1&size=10` | `GET /api/1.0/room/all` (необязательно `?hotelId=`) |
| `GET /api/1.0/user?page=1&size=10` | `GET /api/1.0/user/all` |
| `GET /api/1.0/booking?page=1&size=10` | `GET /api/1.0/booking/all` |

Во фронтенде пагинация подключена на страницах управления отелями, номерами, пользователями и бронированиями.

## Заполнение БД большим количеством записей

`--populate` (по умолчанию 10000 бронирований) или `--populate=N`. Отелей создаётся N/100,
номеров по 10 на отель, пользователей N/5.

```
./gradlew -Pargs="--populate=100000"
```

Сравнить время ответа с пагинацией и без: Swagger UI, Postman или `curl -w "%{time_total}\n" -o /dev/null -s <url>`.

## Миграции (Liquibase)

Мастер-файл: `src/main/resources/db/master.yml`, изменения: `src/main/resources/db/changes/`.
Задачи gradle доступны в профиле dev (файл `build.migrations.gradle`).

1. Статус: `./gradlew status`
2. Применить миграции к БД (создать модель данных): `./gradlew update`
3. Очистить БД: `./gradlew dropAll`
4. Сформировать полный журнал по существующей БД: `./gradlew generateFull`
5. Сформировать журнал различий между сущностями и БД: `./gradlew generateDiff`
6. Откатить одно последнее изменение: `./gradlew rollbackCount -PliquibaseCount=1`
7. Откатить БД на дату: `./gradlew rollbackToDate -PliquibaseDate="2026-11-27T12:00:00"`

Hibernate работает с режимом `ddl-auto: validate`: схему создаёт только Liquibase.
При первом запуске после перехода на Liquibase удалите старые файлы БД `data.mv.db` и `data.trace.db`
(или выполните `./gradlew dropAll`), иначе Liquibase попытается создать уже существующие таблицы.

### Как показать ручное создание изменений для новой сущности

1. Добавить класс сущности в `ru.ulstu.is.server.entity` (например, `ReviewEntity`, `@Table(name = "review")`).
2. Создать файл `src/main/resources/db/changes/4-table-review.yml` (changeSet с `createSequence` для `review_seq`
   с `incrementBy: 50` и `createTable` для `review`).
3. `./gradlew status`, затем `./gradlew update` и запуск приложения: Hibernate (validate) проверит,
   что схема соответствует сущности.
4. Показать откат: `./gradlew rollbackCount -PliquibaseCount=1`.

## Ссылки и настройки

Swagger UI: http://localhost:8080/swagger-ui/index.html

H2 Console (dev): http://localhost:8080/h2-console

- JDBC URL: jdbc:h2:file:./data
- User Name: sa
- Password: sa

## ЛР 5. Аутентификация и авторизация (Spring Security + JWT)

### Пользователи для демонстрации

Создаются при запуске (`app.seed-accounts: true`, класс `AccountInitializer`), пароли в БД хранятся в виде хэша BCrypt.

| Логин | Пароль | Роль |
| --- | --- | --- |
| admin | admin | ADMIN |
| user | user | USER |
| ivan | ivan | USER |

Новый пользователь регистрируется на странице `/signup` и получает роль USER.

### Кто что может

| Действие | USER | ADMIN |
| --- | --- | --- |
| Просмотр отелей, номеров, гостей, бронирований (GET) | да | да |
| Создание бронирования | да | да |
| Изменение и удаление бронирований | нет | да |
| Создание, изменение, удаление отелей, номеров, гостей | нет | да |
| Отчёты (`/stats`), список учётных записей `/api/1.0/account` | нет | да |

Без входа (токена) любой запрос к `/api/1.0/**` возвращает 401, при недостаточной роли возвращается 403.

### Где что реализовано

- `security/SecurityConfiguration.java` - правила доступа к адресам, BCrypt, цепочка фильтров, CORS.
- `security/JwtConfiguration.java`, `JwtProperties.java` - ключи и проверка JWT, настройки `jwt.*` в `application.yaml`.
- `service/AuthService.java`, `api/auth/AuthController.java` - вход `/auth/login`, обновление `/auth/refresh`, выход `/auth/logout`, регистрация `/auth/signup`, текущий пользователь `/auth/whoami`.
- `entity/AccountEntity.java`, `entity/UserRole.java` - пользователь (логин, хэш пароля, роль) и перечисление ролей; таблица `sec_users` создаётся changelog'ом `4-table-sec-users.yml`.
- `@PreAuthorize("hasRole('ADMIN')")` на методах контроллеров - проверка ролей.
- Фронтенд: `front/src/modules/session` (вход, токены), `front/src/app/layouts` (AuthLayout - только для вошедших, RoleBasedLayout - только для роли), `front/src/pages/auth` (вход и регистрация), `front/src/shared/api` (заголовок `Authorization: Bearer ...`).

Access-токен живёт 5 минут (`jwt.access-ttl`), хранится на фронтенде только в памяти. Refresh-токен хранится в HttpOnly-cookie
и одноразовый: при каждом обновлении выдаётся новый.

### Как показать преподавателю

1. Запустить бэкенд (`.\gradlew.bat bootRun`) и фронтенд (`npm start` в папке `front`). Откроется страница входа.
2. Войти как `user` / `user`: в меню нет отелей, номеров и гостей; адрес `http://localhost:5173/hotels` показывает "Доступ запрещен"; в списке бронирований нет кнопок изменения и удаления.
3. Выйти, войти как `admin` / `admin`: доступны все разделы.
4. Зарегистрировать нового пользователя на `/signup` и войти им.
5. Swagger (`http://localhost:8080/swagger-ui/index.html`): выполнить `POST /auth/login`, скопировать `accessToken`, нажать Authorize и вставить токен.
   Под `user` метод `DELETE /api/1.0/hotel/1` вернёт 403, под `admin` выполнится.
6. Консоль H2 (`http://localhost:8080/h2-console`, JDBC URL `jdbc:h2:file:./data`, sa / sa): `SELECT * FROM sec_users;` - пароли в виде хэша, не открытым текстом.

## Отбор и фильтрация

Все условия необязательны и комбинируются; отбор выполняет сервер, результат остаётся постраничным.
Даты передаются в формате `дд.ММ.гггг`.

| Страница клиента | Запрос | Условия |
| --- | --- | --- |
| Главная (`/`) | `GET /api/1.0/hotel` | `city` - часть города; `minRating` - рейтинг не ниже; `checkIn` и `checkOut` (вместе) и `guests` - есть доступный номер нужной вместимости, свободный на период |
| Бронирования (`/bookings`) | `GET /api/1.0/booking` | `hotelId`; `status`; `dateFrom` и `dateTo` - границы даты заезда; `guest` - часть фамилии или имени гостя |

Пример: `GET /api/1.0/hotel?city=казан&minRating=4&checkIn=10.12.2026&checkOut=13.12.2026&guests=2&page=1`

## Файлы и S3

Картинки отелей и номеров загружаются администратором в формах (`POST /api/1.0/file`, только JPEG, PNG, GIF, WEBP до 5 МБ).
В базе хранятся метаданные (таблица `file_storage`), у отеля и номера есть ссылка `image_id`. Скачивание: `GET /api/1.0/file/{id}/download`.
Файл, который загрузили, но не привязали к отелю или номеру, удаляется планировщиком (каждую ночь в 03:00, старше 24 часов).

Хранилище выбирается профилем:

| Запуск | Где лежат файлы |
| --- | --- |
| `./gradlew` или `./gradlew -Pprod` | каталог `storage/files` на диске |
| `./gradlew -Ps3` или `./gradlew -Pprod -Ps3` | S3-совместимое хранилище (Garage) |

Запуск S3 (Garage) и остановка:

```
docker compose -f docker-compose-s3.yml up -d
docker compose -f docker-compose-s3.yml down
```

(вместо `docker` можно использовать `podman`)

```
```

Настройки подключения: `application-s3.yml`; в production значения берутся из переменных окружения
`S3_ENDPOINT`, `S3_REGION`, `S3_ACCESS_KEY`, `S3_SECRET_KEY`, `S3_BUCKET`. Значения по умолчанию - для локальной разработки,
секреты в `config/garage.toml` и ключи доступа перед выкладкой в production нужно заменить своими
(`openssl rand -hex 32`, ключ доступа Garage - `GK` + `openssl rand -hex 16`).
Веб-интерфейс Garage: http://localhost:3909
