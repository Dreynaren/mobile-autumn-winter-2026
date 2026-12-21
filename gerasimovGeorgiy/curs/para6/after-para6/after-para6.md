# После пары 6 — ДЗ до следующей пары

**До следующей пары:** Chat отвечает локальной Llama, спека и README обновлены, PR запушен.

---

## Что сделать

1. **Добить лабу Chat**, если на паре не успели  
   → [`../chat-llama/chat-llama.md`](../chat-llama/chat-llama.md)  
   → `SPECS/lab-chat-llama.md`

2. **Полифиллы + native build**  
   `src/polyfills.ts`, `plugins: ["llama.rn"]`, `npx expo run:ios`

3. **Автозагрузка Llama** при открытии вкладки (без обязательной кнопки «Use Llama»)

4. **Блок в README** своей папки — секция «Пара 6»

5. Запушить в свою папку `фамилияИмя` (lowerCamelCase)

В PR только своя папка. В коммит **не клади** `node_modules`, `.expo`, `ios/`, скачанные `.gguf`.

На защите открываешь **симулятор/телефон** и показываешь живой ответ модели.

---

## Пример блока README «Пара 6»

```markdown
## Пара 6

- [x] Dev client: `expo run:ios`, plugin llama.rn, New Architecture
- [x] Полифиллы для AI SDK
- [x] ChatScreen: автозагрузка Llama (Qwen 0.5B)
- [x] streamText + fallback generateText
- [x] SPECS/lab-chat-llama.md
- Чем пользовался (ИИ / сам): …
```

---

## Чеклист готовности

- [ ] Приложение собрано native (`expo run:ios`), не Expo Go
- [ ] Chat сам поднимает Llama (download или кэш)
- [ ] Есть непустой ответ на тестовый вопрос
- [ ] Баннер статуса понятен (downloading / ready / error)
- [ ] Нет вызовов облачного LLM
- [ ] Есть `SPECS/lab-chat-llama.md`
- [ ] В README блок «Пара 6»
- [ ] Push виден, в PR нет `node_modules` / `.expo` / `ios` / `.gguf`

---

## Плюсы (по желанию)

- Кнопка «Stop» → `AbortController.abort()`
- Переключатель Apple / Llama, если Apple реально генерирует на твоём девайсе
- Сохранять историю чата в AsyncStorage
- Более крупная GGUF-модель (осторожно с размером и RAM)

---

## Анонс

Дальше по курсу — по плану преподавателя (стор / следующие фичи). On-device чат можно оставлять как демо в Tabs.
