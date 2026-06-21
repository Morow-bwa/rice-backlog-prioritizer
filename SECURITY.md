# Security Policy

## Поддерживаемые версии

Проект является MVP pet-project. Security fixes ожидаются для текущей ветки `main`.

## Как сообщить об уязвимости

Если в GitHub доступен private security advisory, используйте его. Если private advisories не включены, создайте issue с минимальным воспроизведением и не публикуйте secrets, tokens или приватные пользовательские данные.

## Текущий security scope

RICE Backlog Prioritizer — frontend-only React-приложение. В проекте нет authentication, backend API, payments, file uploads или privileged user roles.

Текущие secure-by-default решения:

- Не используется `dangerouslySetInnerHTML`.
- Нет динамической загрузки scripts.
- Нет `eval` или string-to-code execution.
- Нет secrets во frontend configuration.
- LocalStorage используется только для несекретных backlog-данных.
- Данные из LocalStorage нормализуются перед render.
- Зависимости зафиксированы через `package-lock.json`.

Production hosting должен добавить security headers на edge/server уровне, особенно `Content-Security-Policy`, `X-Content-Type-Options`, `Referrer-Policy` и clickjacking protection.
