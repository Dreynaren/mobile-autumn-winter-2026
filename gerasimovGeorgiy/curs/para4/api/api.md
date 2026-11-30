# Пара 4 · API: создаём пост

Документация: [Swagger](http://185.233.185.109:8080/swagger/index.html) — **Try it out**.

Боевой сервер: `http://185.233.185.109:8080/api/v1`

GET вы уже делали на паре 3. Сегодня добавляем **POST**.

## Эндпоинты

| Метод | Путь | На паре 4 | Ответ |
|---|---|---|---|
| GET | `/health` | проверка | `{"status":"ok"}` |
| GET | `/api/v1/posts` | список (уже есть) | `Post[]` |
| GET | `/api/v1/posts/{id}` | один пост (уже есть) | `Post` / 404 |
| POST | `/api/v1/posts` | **создать** | `201` + `Post` |
| PUT | `/api/v1/posts/{id}` | не на паре | `Post` |
| DELETE | `/api/v1/posts/{id}` | плюс ДЗ, только свой | `204` |

`POST` принимает JSON: `{ "title": "...", "content": "..." }` — **оба поля обязательны**, иначе `400`.  
Ошибка: `{ "error": "…" }`.

Создать руками:

```bash
curl -X POST http://185.233.185.109:8080/api/v1/posts \
  -H 'Content-Type: application/json' \
  -d '{"title":"Иванов: первый пост","content":"Текст с пары 4"}'
```

## Дописать в `api.ts`

К `getPosts` / `getPost` из пары 3 добавь:

```ts
export async function createPost(title: string, content: string): Promise<Post> {
  const res = await fetch(`${BASE_URL}/posts`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title, content }),
  });
  if (!res.ok) throw new Error(`Ошибка ${res.status}`);
  return res.json();
}
```

`BASE_URL` тот же: `'http://185.233.185.109:8080/api/v1'`.

## Правила общей базы

- Сервер **один на всех** — новый пост видят одногруппники.
- В `title` пиши фамилию: `«Иванов: мой первый пост»`.
- Чужие посты **не удаляй и не меняй**.

> Только **Expo Go / эмулятор**. В браузере POST часто падает из‑за CORS — это сервер, не твоя ошибка.
