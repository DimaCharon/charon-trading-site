# ChartMind AI — ИИ-ассистент трейдера (Mistral Pixtral)

Кидаешь скриншот графика → ИИ на базе **Mistral AI (Pixtral)** за секунды возвращает:

- **Куда пойдёт график**: LONG / SHORT / WAIT + **вероятность в %**
- **Где открыть сделку**: зона входа, стоп-лосс, 3 тейк-профита с шансами
- **Насколько рисковать**: риск/прибыль, адекватное плечо
- **Сколько держать**: расчётное время удержания по таймфрейму
- **Почему**: паттерны, индикаторы, уровни поддержки/сопротивления, полный разбор

Сайт полностью **статический**: работает в браузере, без сервера и базы.
API-ключ Mistral вводится в интерфейсе и хранится только в `localStorage` твоего браузера — запросы уходят напрямую в `api.mistral.ai` (их API официально поддерживает CORS, проверено).

## Запуск локально

```bash
npm install
npm run dev
# открой http://localhost:3000
```

## Деплой на GitHub Pages (автоматический)

1. Создай новый репозиторий на GitHub (например, `chartmind-ai`)
2. Залей файлы проекта:

```bash
git init
git add .
git commit -m "ChartMind AI"
git branch -M main
git remote add origin https://github.com/ТВОЙ_ЛОГИН/chartmind-ai.git
git push -u origin main
```

3. В настройках репозитория: **Settings → Pages → Source → GitHub Actions**
4. Workflow `.github/workflows/deploy.yml` соберёт и выложит сайт сам при каждом push.

Сайт будет доступен по адресу `https://ТВОЙ_ЛОГИН.github.io/chartmind-ai/`.

### Деплой вручную (без Actions)

```bash
GITHUB_PAGES=true NEXT_PUBLIC_BASE_PATH=/chartmind-ai npm run build
# содержимое папки out/ залей в ветку gh-pages (или в docs/ главной ветки)
```

`NEXT_PUBLIC_BASE_PATH` = `/<имя репозитория>`. Для сайт-репозитория `имя.github.io` используй `NEXT_PUBLIC_BASE_PATH= (пусто)`.

## Как получить API-ключ Mistral

1. Зарегистрируйся на [console.mistral.ai](https://console.mistral.ai/)
2. Раздел **API Keys** → создай ключ (есть бесплатный trial-тариф)
3. Вставь ключ в настройках сайта (кнопка ⚙️) — он сохранится только в твоём браузере

## Модели

| Модель | Для чего |
| --- | --- |
| `mistral-large-latest` | максимум точности на сложных графиках |
| `mistral-medium-latest` | баланс скорости и качества (по умолчанию) |
| `mistral-small-latest` | самый быстрый и дешёвый |
| `pixtral-large-latest` | специализированная vision-модель |

Режимы: **Быстрый** (~10–20 сек) и **Глубокий** (15+ наблюдений, детальный разбор).

## Стек

- Next.js 16 (static export) + React 19 + Tailwind CSS 4
- Mistral Chat Completions API (vision) — вызов прямо из браузера
- Сжатие скриншота на клиенте (canvas) перед отправкой
- История анализов в localStorage

## Дисклеймер

Не является финансовым советом. ИИ оценивает вероятности, но рынок может вести себя иначе. Не рискуй более 1–2% депозита на сделку.
