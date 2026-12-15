# План пары 6 (преподаватель)

**Тема:** on-device LLM — Apple Foundation Models vs Llama через Callstack + AI SDK.  
**Длительность:** ~90–100 мин с перерывом.  
**Репо:** [callstackincubator/ai](https://github.com/callstackincubator/ai)

После CRUD-постов (пары 3–5) — новый слой: генерация текста **на устройстве**, без учебного API.

---

## Тайминг

| Мин | Что |
|---|---|
| 0–10 | Зачем on-device: данные не уходят на сервер, нет ключа OpenAI |
| 10–25 | `apple-fm`: Foundation Models, iOS 26+, симулятор и `GenerationError -1` |
| 25–40 | `callstack-ai`: `streamText` / `generateText`, провайдеры apple / llama, полифиллы, почему не Expo Go |
| 40–50 | Перерыв / помощь с Xcode / runtime iOS 26 |
| 50–85 | Лаба `chat-llama`: вкладка Chat, автозагрузка Llama, стрим ответа |
| 85–95 | ДЗ, Q&A, что показывать на защите |

---

## Как открыть пару

> «До сих пор приложение ходило в наш Go-сервер. Сегодня ответ пишет модель **на телефоне**. У Apple есть своя on-device модель (Foundation Models). На симуляторе она часто врёт “available” и падает. Поэтому в лабе по умолчанию — **Llama**: один GGUF-файл, один нативный рантайм, предсказуемо.»

---

## На что смотреть

- Сборка через `expo run:ios`, не Expo Go
- `newArchEnabled: true`, плагин `"llama.rn"` в `app.json`
- Полифиллы подключены до `App` (`index.ts` → `polyfills.ts`)
- При открытии Chat модель грузится сама (скачивание или кэш)
- Баннер статуса: downloading / loading / ready
- Ответ стримится (`fullStream` + `text-delta`), пустой стрим → `generateText`
- История сообщений в state, пузыри user / assistant
- Нет вызовов облачного LLM API

---

## Риски

- **Нет iOS 26 runtime** — скачать в Xcode; для Llama 26 не обязателен так жёстко, как для Apple FM, но курс ориентирован на актуальный симулятор.
- **Первая загрузка GGUF** (~300–400 MB) — Wi‑Fi, терпение; повторно файл из Documents.
- **Метро без нативки** — после добавления `llama.rn` нужен полный `expo run:ios`, не только reload.
- **Качество ответов** — 0.5B модель слабая; на защите важнее работающий пайплайн, не «умный» ответ.
- **Apple-only путь** — кто упрётся в GenerationError -1 без Llama, не сдаст лабу; Llama обязательна как основной путь.

---

## Материалы

| Файл | Для кого |
|---|---|
| [`README.md`](./README.md) | индекс |
| [`apple-fm/`](./apple-fm/apple-fm.md) | теория Apple |
| [`callstack-ai/`](./callstack-ai/callstack-ai.md) | стек Callstack + SDK |
| [`chat-llama/`](./chat-llama/chat-llama.md) | лаба Chat |
| [`after-para6/`](./after-para6/after-para6.md) | домашка |
