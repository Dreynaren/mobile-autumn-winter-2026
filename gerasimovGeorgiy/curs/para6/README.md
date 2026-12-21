# Пара 6 — материалы

Тема: **on-device LLM в React Native**. Чат без сервера: системная модель Apple Intelligence и fallback на Llama (GGUF) через Callstack.

Стек: [React Native AI](https://github.com/callstackincubator/ai) · Vercel AI SDK (`ai`) · `@react-native-ai/apple` · `@react-native-ai/llama` + `llama.rn`

| Папка | Что внутри |
|---|---|
| [apple-fm](./apple-fm/apple-fm.md) | Что зашито в iOS: Foundation Models, ограничения, симулятор |
| [callstack-ai](./callstack-ai/callstack-ai.md) | Провайдеры Callstack + AI SDK, полифиллы, `expo run:ios` |
| [chat-llama](./chat-llama/chat-llama.md) | Лаба на паре: вкладка Chat, стрим, Llama по умолчанию |
| [after-para6](./after-para6/after-para6.md) | ДЗ до следующей пары |

Нужно из прошлых пар: Expo-проект, Bottom Tabs, TypeScript.

## Порядок на паре

1. Зачем on-device: приватность, офлайн, без API-ключа
2. Теория `apple-fm`: что даёт система, почему на симуляторе часто `GenerationError -1`
3. Обзор `callstack-ai`: один API (`streamText`), разные бэкенды
4. Лаба `chat-llama` вместе: dev client, скачать GGUF, отправить сообщение
5. Раздать ДЗ

> **Expo Go недостаточно.** Нужен native build: `npx expo run:ios` (New Architecture, плагин `llama.rn`).  
> Для Apple Intelligence — iOS 26+ и устройство/симулятор с model assets. Llama работает и без Apple AI.

Модель в приложении — **Qwen 2.5 0.5B Instruct Q4** (маленькая, для демо). Ответы скромные — это нормально.
