# HotelBook (ЛР 4)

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
