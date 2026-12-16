# Чат (Slack)

[![hexlet-check](https://github.com/Grinik767/react-urfu-project-12/actions/workflows/hexlet-check.yml/badge.svg)](https://github.com/Grinik767/react-urfu-project-12/actions/workflows/hexlet-check.yml)

Напишите real-time приложение на React, используя AJAX, REST, websockets, React (с хуками) + Zustand + TanStack Query + @mantine/form

Учебный проект Хекслета: https://ru.hexlet.io/
Как это должно работать: https://files.hexlet.app/a/ose685


## Стек

- TypeScript

## Установка

Понадобятся Node.js 22.12 или новее, npm и Make.

```bash
git clone https://github.com/Grinik767/react-urfu-project-12.git
cd react-urfu-project-12
make install
```

## Использование

Соберите приложение и запустите сервер.

```bash
make build
make start
```

Откройте [http://localhost:5001](http://localhost:5001).

Для разработки оставьте сервер запущенным и выполните `npm run dev` в отдельном терминале. Откройте [http://localhost:5173](http://localhost:5173). Vite передаёт запросы API и Socket.IO серверу на порту 5001.

## Деплой на Render

[Открыть приложение на Render](https://react-urfu-project-12-7aan.onrender.com/)

Файл `render.yaml` задаёт бесплатный веб-сервис Node.js, команды сборки и запуска.

### Мониторинг ошибок в Bugsink

Создайте проект в [Bugsink](https://www.bugsink.com/docs/quickstart/) и скопируйте его DSN. В настройках сервиса Render откройте **Environment**, добавьте `VITE_SENTRY_DSN` со значением DSN и выберите **Save, rebuild, and deploy**. Vite считывает эту переменную при сборке фронтенда.

После деплоя откройте чат и выполните в консоли браузера `setTimeout(() => { throw new Error('Bugsink smoke test') }, 0)`. Проверьте появление ошибки `Bugsink smoke test` в списке Issues проекта Bugsink.

Для локальной проверки можно задать `VITE_SENTRY_DSN` в файле `.env.local` и заново запустить Vite. При пустой переменной мониторинг отключён.

---

<details>
<summary>Автоматические тесты Хекслета</summary>

Проверка Хекслета настроена в `.github/workflows/hexlet-check.yml`. На этапе ревью браузерные тесты монтируют приложение через `src/init.tsx`.

Локально можно проверить стиль кода командой `npm run lint`, а типы — командой `npm run typecheck`.

</details>

## О Хекслете

[Хекслет](https://ru.hexlet.io/) — школа программирования: авторские программы обучения с практикой, поддержкой наставников и реальными проектами, которые остаются в резюме. Этот репозиторий — один из таких проектов.
