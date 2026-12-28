# Лабораторная работа 4 (фронтенд HotelBook)

## Запуск (основной режим: Spring Boot + фронтенд)

1. Бэкенд (в корне проекта, где `build.gradle`): `./gradlew.bat bootRun` (Linux/macOS: `./gradlew bootRun`)
2. Фронтенд (в папке `front`): `npm install`, затем `npm start` -> http://localhost:5173

## Запасной режим: json-server (только для ЛР 3, без пагинации через Spring)

Если нужен прототип сервера на json-server (данные в `db.json`, порт 3001), бэкенд не нужен:

```
cd front
npm run dev:json
```

(запускает json-server и фронтенд в режиме `json`, адрес API берётся из `.env.json`).

## Что где

| Требование | Где реализовано |
| --- | --- |
| TypeScript | весь код в `src/*.ts(x)`, настройки `tsconfig*.json`, `package.json` |
| Слои | `src/shared/api` (fetch) -> `modules/*/api` -> `modules/*/hooks` (React Query) -> `modules/*/ui` -> `pages` |
| Шаблонизатор | JSX (React) + React-Bootstrap |
| json-server | `db.json`: hotel, room, user, booking; скрипт `server` в `package.json` |
| Связи «один ко многим» (по id) | hotel -> room (`hotelId`), user -> booking (`userId`), room -> booking (`roomId`) |
| async/await + Fetch API | `src/shared/api/index.ts` (класс `BaseApi`) |
| CRUD + форма на отдельной странице | страницы `/hotels`, `/rooms`, `/users`, `/bookings` (списки) и `*/edit/:id?` (формы) |

## Пагинация (ЛР 4)

Серверные методы `GET /<ресурс>?page=&size=` возвращают `{ data, pages, items }`. Во фронтенде это
`BaseReadApi.getPage` (`src/shared/api`), хуки `useHotels(page)`, `useRoomsManage(page)`, `useUsers(page)`,
`useBookings(page)` и виджет `src/widgets/pagination`. Без номера страницы хуки загружают все записи
через `GET /<ресурс>/all` (выпадающие списки, главная страница).
