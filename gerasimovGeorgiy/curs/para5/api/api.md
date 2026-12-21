# Пара 5 · API: правим и удаляем пост

Документация: [Swagger](http://185.233.185.109:8080/swagger/index.html) — **Try it out**.

Боевой сервер: `http://185.233.185.109:8080/api/v1`

GET и POST вы уже делали. Сегодня добавляем **PUT** и **DELETE**.

## Эндпоинты

| Метод | Путь | На паре 5 | Ответ |
|---|---|---|---|
| GET | `/health` | проверка | `{"status":"ok"}` |
| GET | `/api/v1/posts` | список (уже есть) | `Post[]` |
| GET | `/api/v1/posts/{id}` | один пост (уже есть) | `Post` / 404 |
| POST | `/api/v1/posts` | создать (уже есть) | `201` + `Post` |
| PUT | `/api/v1/posts/{id}` | **изменить** | `200` + `Post` |
| DELETE | `/api/v1/posts/{id}` | **удалить** | `204` без тела |

`PUT` принимает JSON: `{ "title": "...", "content": "..." }` — **оба поля обязательны**, иначе `400`.  
Возвращает тот же `Post`: `{ id, title, content, created_at, updated_at }`.  
Ошибка: `{ "error": "…" }`.

`DELETE` отвечает **204** и **тела нет**. Не вызывай `res.json()` — будет ошибка.

Практика руками (подставь `id` **своего** поста):

```bash
curl -X PUT http://185.233.185.109:8080/api/v1/posts/ID \
  -H 'Content-Type: application/json' \
  -d '{"title":"Иванов: правка с пары 5","content":"Обновлённый текст"}'

curl -X DELETE http://185.233.185.109:8080/api/v1/posts/ID
```

## `api.ts` целиком

Допиши `updatePost`, `deletePost` и `isMine` к тому, что уже есть. Можно заменить файл целиком:

```ts
const BASE_URL = 'http://185.233.185.109:8080/api/v1';

// Подставь свою фамилию — по ней понимаем, какой пост твой.
export const MY_SURNAME = 'Иванов';

export type Post = {
  id: number;
  title: string;
  content: string;
  created_at: string;
  updated_at: string;
};

export function isMine(post: Post): boolean {
  return post.title.toLowerCase().includes(MY_SURNAME.toLowerCase());
}

export async function getPosts(): Promise<Post[]> {
  const res = await fetch(`${BASE_URL}/posts`);
  if (!res.ok) throw new Error(`Ошибка ${res.status}`);
  return res.json();
}

export async function getPost(id: number): Promise<Post> {
  const res = await fetch(`${BASE_URL}/posts/${id}`);
  if (!res.ok) throw new Error(`Ошибка ${res.status}`);
  return res.json();
}

export async function createPost(title: string, content: string): Promise<Post> {
  const res = await fetch(`${BASE_URL}/posts`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title, content }),
  });
  if (!res.ok) throw new Error(`Ошибка ${res.status}`);
  return res.json();
}

export async function updatePost(id: number, title: string, content: string): Promise<Post> {
  const res = await fetch(`${BASE_URL}/posts/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title, content }),
  });
  if (!res.ok) throw new Error(`Ошибка ${res.status}`);
  return res.json();
}

export async function deletePost(id: number): Promise<void> {
  const res = await fetch(`${BASE_URL}/posts/${id}`, {
    method: 'DELETE',
  });
  if (!res.ok) throw new Error(`Ошибка ${res.status}`);
  // 204 — тела нет, res.json() вызывать нельзя
}
```

## Правила общей базы

- Сервер **один на всех** — правку и удаление видят одногруппники.
- В `title` по-прежнему фамилия: `«Иванов: мой пост»`.
- Кнопки «Изменить» и «Удалить» показывай **только** если `isMine(post)`.
- Чужие посты **не меняй и не удаляй**.

> Только **Expo Go / эмулятор**. В браузере PUT/DELETE часто падают из‑за CORS — это сервер, не твоя ошибка.
