# Пара 6 · Лаба: Chat на Llama

**Цель:** вкладка **Chat** — сообщения на устройстве через Llama (Qwen 0.5B). При открытии модель грузится сама; ответ стримится в пузырь.

Нужно: Expo + Tabs + TypeScript. Материалы: [`callstack-ai`](../callstack-ai/callstack-ai.md), [`apple-fm`](../apple-fm/apple-fm.md).

---

## Спека — `SPECS/lab-chat-llama.md`

```text
Цель: экран ChatScreen отвечает on-device LLM без облачного API.

Стек: Expo + TypeScript, @react-native-ai/llama, llama.rn, ai (streamText/generateText).
Сборка: npx expo run:ios (dev client), New Architecture, plugin llama.rn. Не Expo Go.
Модель: Qwen/Qwen2.5-0.5B-Instruct-GGUF/qwen2.5-0.5b-instruct-q4_k_m.gguf
Поведение:
- при mount автоматически download/prepare Llama;
- баннер: downloading % / loading / ready / error + Retry;
- список сообщений user/assistant;
- Send → streamText (fullStream text-delta), пустой стрим → generateText;
- ошибка → текст в пузыре ассистента;
- ответы только on-device, без OpenAI и учебного Go API.
Готово, если: после загрузки модели вопрос на русском/английском даёт непустой ответ на симуляторе или устройстве.
Не делаем: обязательный Apple Intelligence, историю на сервере, мультимодальность.
```

Скопируй блок в `mobile-app/SPECS/lab-chat-llama.md`.

---

## Шаги

1. Поставить пакеты и плагин (см. [`callstack-ai`](../callstack-ai/callstack-ai.md))
2. Полифиллы в `index.ts`
3. Вкладка `Chat` → `ChatScreen`
4. `enableLlama` на mount: `isModelDownloaded` → `downloadModel` → `llama.languageModel` → `prepare`
5. `send`: история → `streamText` → обновлять пузырь по дельтам

Референс в учебном приложении курса: `mobile-app/src/screens/Chat/ChatScreen.tsx`.

---

## UI минимум

- Баннер статуса сверху
- `FlatList` сообщений
- `TextInput` + Send
- Пока нет `ready` — поле и кнопка неактивны

---

## Чеклист на паре

- [ ] `npx expo run:ios` открывает приложение (не Expo Go)
- [ ] При первом заходе виден прогресс скачивания или Loading
- [ ] Баннер **On-device · Llama (Qwen 0.5B)**
- [ ] Сообщение уходит, ответ появляется (хотя бы коротко)
- [ ] Повторный запуск приложения **без** повторного полного скачивания (кэш)

---

## Частые ошибки

| Симптом | Что проверить |
|---|---|
| `Unable to resolve @react-native-ai/llama` | `npm install`, перезапуск Metro (`--clear`) |
| `NativeEventEmitter` / null native module | не сделали `expo run:ios` после добавления `llama.rn` |
| Пустой ответ | полифиллы, `fullStream`, fallback `generateText` |
| Долго «Downloading 0%» | сеть / Hugging Face; подождать или сменить Wi‑Fi |
