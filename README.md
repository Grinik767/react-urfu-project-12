# Чат (Slack)

[![hexlet-check](https://github.com/Grinik767/react-urfu-project-12/actions/workflows/hexlet-check.yml/badge.svg)](https://github.com/Grinik767/react-urfu-project-12/actions)

Напишите real-time приложение на React, используя AJAX, REST, websockets, React (с хуками) + Zustand + TanStack Query + @mantine/form

Учебный проект Хекслета: https://ru.hexlet.io/
Как это должно работать: https://files.hexlet.app/a/ose685


## Стек

- JavaScript

## Установка

Понадобятся Node.js 22.12 или новее, npm и Make.

```bash
git clone https://github.com/Grinik767/react-urfu-project-12.git
cd react-urfu-project-12
npm ci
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

Отправьте изменения на GitHub и подключите репозиторий в Render через **New → Blueprint**. Файл `render.yaml` задаёт бесплатный веб-сервис Node.js, команды сборки и запуска. После успешного деплоя добавьте выданный Render адрес приложения в этот раздел.

---

<details>
<summary>Автоматические тесты Хекслета</summary>

Тесты запускаются на каждый коммит. За запуск отвечает файл `.github/workflows/hexlet-check.yml` — не удаляйте и не переименовывайте ни его, ни репозиторий.

</details>

## О Хекслете

[Хекслет](https://ru.hexlet.io/) — школа программирования: авторские программы обучения с практикой, поддержкой наставников и реальными проектами, которые остаются в резюме. Этот репозиторий — один из таких проектов.
