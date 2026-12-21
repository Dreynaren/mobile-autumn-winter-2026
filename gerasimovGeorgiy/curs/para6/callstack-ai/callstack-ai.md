# Пара 6 · Callstack React Native AI + AI SDK

**Цель:** один код чата (`streamText` / `generateText`), разные on-device бэкенды.

Репозиторий: [callstackincubator/ai](https://github.com/callstackincubator/ai)

---

## Слои

```text
ChatScreen
    ↓
ai (Vercel AI SDK)     streamText / generateText / LanguageModel
    ↓
@react-native-ai/*     apple | llama | …
    ↓
Native                 FoundationModels  |  llama.cpp (llama.rn)
```

SDK не знает, Apple это или Llama. Ему нужен объект модели. Провайдер Callstack его создаёт.

---

## Пакеты

```bash
cd mobile-app
npm install @react-native-ai/apple @react-native-ai/llama llama.rn ai
npm install @azure/core-asynciterator-polyfill @ungap/structured-clone web-streams-polyfill
```

В `app.json`:

```json
{
  "expo": {
    "newArchEnabled": true,
    "plugins": ["llama.rn"]
  }
}
```

Сборка (не Expo Go):

```bash
npx expo run:ios --device "iPhone 17 Pro"
```

---

## Полифиллы

Hermes / RN не дают полноценные Streams и часть Web API, которые ждёт AI SDK. Подключи до `App`:

`src/polyfills.ts` → импорт в `index.ts` **первой** строкой.

Нужны как минимум: async iterator polyfill, `structuredClone`, `ReadableStream` / `TransformStream` / `WritableStream`.

Без них стрим часто даёт пустой ответ или падает странно.

---

## Минимальный вызов

```ts
import { streamText } from 'ai';
import { llama, downloadModel } from '@react-native-ai/llama';

const path = await downloadModel(
  'Qwen/Qwen2.5-0.5B-Instruct-GGUF/qwen2.5-0.5b-instruct-q4_k_m.gguf',
);
const model = llama.languageModel(path);
await model.prepare();

const result = streamText({
  model,
  system: 'Be concise.',
  messages: [{ role: 'user', content: 'Привет' }],
});

for await (const part of result.fullStream) {
  if (part.type === 'text-delta') {
    // дописать part.text в UI
  }
}
```

`downloadModel` при повторном запуске сразу возвращает путь из кэша (`isModelDownloaded`).

---

## Почему не облако

Учебный чат пары 6 **не** ходит в OpenAI / Anthropic. Ключ не нужен, трафик генерации — локальный. Сеть нужна только один раз: скачать GGUF с Hugging Face.
