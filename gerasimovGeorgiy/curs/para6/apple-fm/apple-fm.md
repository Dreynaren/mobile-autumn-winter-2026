# Пара 6 · Apple Foundation Models

**Цель:** понять, что у iOS есть **своя** системная языковая модель и чем она отличается от модели в бандле приложения.

Провайдер в RN: [`@react-native-ai/apple`](https://github.com/callstackincubator/ai).

---

## Что «зашито» в iOS

На устройствах с **Apple Intelligence** (iOS 26+, подходящее железо, включённый AI в Settings) система отдаёт on-device LLM через фреймворк **Foundation Models**.

Это **не** файл внутри твоего `.app`:

| | Apple FM | Llama (GGUF в приложении) |
|---|---|---|
| Где лежит | системные assets Apple | `Documents/llama-models/…` приложения |
| Кто качает | система / Mac | твоё приложение (`downloadModel`) |
| Доступ | устройство, регион, язык, entitlement | любой билд с `llama.rn` |
| API в курсе | `apple()` → AI SDK | `llama.languageModel(path)` → AI SDK |

Приложение через `@react-native-ai/apple` спрашивает систему: «модель готова?» и вызывает генерацию. Ответ считается на устройстве, без твоего бэкенда.

---

## Проверка доступности

```ts
import { apple } from '@react-native-ai/apple';

const { availability } = await apple.getModelInfo({ locale: 'en-US' });
// 'available' | 'deviceNotEligible' | 'appleIntelligenceNotEnabled' | …
```

Даже при `available` генерация может упасть:

```text
GenerationError error -1
```

Типичный кейс **симулятора**: статус зелёный, а model catalog / assets на Mac не скачаны. В Settings Mac включи Apple Intelligence (часто нужен English US) и подожди загрузку системных моделей.

---

## Когда Apple удобен

- Реальное устройство с AI
- Не хочешь тащить GGUF в Documents
- Хочешь «системный» UX без отдельной модели

## Когда Apple ломает лабу

- Симулятор без assets
- Старый iOS (< 26)
- Expo Go (нет нативного модуля)

На паре **основной путь — Llama**. Apple — теория и опциональный второй провайдер, не блокер сдачи.
