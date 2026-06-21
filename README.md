# RICE Backlog Prioritizer

Простой frontend-only инструмент для Product Manager, который помогает сравнивать продуктовые идеи по RICE: Reach, Impact, Confidence и Effort.

## Зачем нужен проект

В backlog часто попадают идеи с разной ценностью и разной трудоемкостью. Без общей формулы приоритеты легко становятся субъективными. Этот MVP помогает быстро оценить идеи, отсортировать их по RICE Score и объяснить решение команде или стейкхолдерам.

## Основные функции

- Добавление, редактирование и удаление backlog items.
- Поля: название, описание, Reach, Impact, Confidence, Effort, статус и decision note.
- Автоматический расчет RICE Score.
- Сортировка backlog по RICE Score по убыванию.
- Выделение top-priority items.
- Сохранение данных в LocalStorage.
- Демо-данные при первом запуске.
- Сброс демо-данных.
- Фильтр по статусу.
- Экспорт в CSV.
- Summary-блок и топ-3 фичи.

## Формула RICE

```text
(Reach x Impact x Confidence) / Effort = RICE Score
```

Confidence вводится в процентах. Например, 80% считается как `0.8`.

## Стек

- React
- TypeScript
- Vite
- CSS
- LocalStorage
- Playwright для e2e-тестов

## Как запустить локально

```bash
npm install
npm run dev
```

Приложение откроется на:

```text
http://127.0.0.1:5173/
```

## Проверки

Production build:

```bash
npm run build
```

E2E-тесты:

```bash
npm run test:e2e
```

Security audit зависимостей:

```bash
npm audit
```

## Roadmap

- Импорт из CSV.
- Более подробная аналитика по score и effort.
- Сохранение нескольких backlog-сценариев.
- Backend и общий workspace для команды.

## Security

Проект не содержит backend, authentication и приватных данных. LocalStorage используется только для несекретных backlog-данных. Подробнее: `SECURITY.md`.
