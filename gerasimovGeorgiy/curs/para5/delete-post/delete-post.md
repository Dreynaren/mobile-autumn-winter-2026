# Пара 5 · Лаба: удаление поста

**Цель:** на экране своего поста кнопка «Удалить». Сначала вопрос «Точно удалить?», потом `DELETE`. Список больше не показывает этот пост.

Боевой сервер: [Swagger](http://185.233.185.109:8080/swagger/index.html) · `DELETE http://185.233.185.109:8080/api/v1/posts/{id}`

Нужно: `PostViewScreen` + `deletePost` / `isMine` из [`api`](../api/api.md). Редактирование — в [`edit-post`](../edit-post/edit-post.md).

---

## Спека — `SPECS/lab-delete-post.md`

```text
Цель: с PostViewScreen можно удалить свой пост через API курса.

Стек: Expo + TypeScript, fetch, useState.
Источник: DELETE http://185.233.185.109:8080/api/v1/posts/{id} (deletePost из api.ts).
UI: кнопка «Удалить» только если isMine(post).
Поведение:
- тап → Alert «Точно удалить?» с «Отмена» и «Удалить»;
- без подтверждения запрос не уходит;
- во время удаления кнопка неактивна, текст «Удаление…»;
- успех → navigation.goBack, поста нет в списке;
- ошибка → Alert с текстом ошибки.
Ограничения: fetch через deletePost, не вызывать res.json() (ответ 204 без тела).
Готово, если: свой пост исчезает из списка и из Swagger, кнопки удаления нет на чужих постах.
Не делаем: удаление чужих постов, удаление без Alert, авторизацию.
```

---

## Кнопка на `PostViewScreen`

Новый экран не нужен: удаление живёт на просмотре поста. Кнопку показывай **только** если `isMine(post)`.

```tsx
import { Alert } from 'react-native';
import { getPost, deletePost, isMine, Post } from '../api';

const [deleting, setDeleting] = useState(false);

function onPressDelete() {
  Alert.alert('Удалить пост?', 'Точно удалить?', [
    { text: 'Отмена', style: 'cancel' },
    { text: 'Удалить', style: 'destructive', onPress: onDelete },
  ]);
}

async function onDelete() {
  if (deleting) return;
  setDeleting(true);
  try {
    await deletePost(post.id);
    navigation.goBack();
  } catch (e) {
    Alert.alert('Ошибка', e instanceof Error ? e.message : 'Не удалось удалить');
    setDeleting(false);
  }
}
```

В разметке, после текста поста:

```tsx
{isMine(post) && (
  <View style={styles.actions}>
    <Pressable
      style={styles.btn}
      onPress={() => navigation.navigate('EditPost', { id: post.id })}
      disabled={deleting}
    >
      <Text style={styles.btnText}>Изменить</Text>
    </Pressable>
    <Pressable
      style={[styles.btnDanger, deleting && styles.btnDisabled]}
      onPress={onPressDelete}
      disabled={deleting}
    >
      <Text style={styles.btnText}>{deleting ? 'Удаление…' : 'Удалить'}</Text>
    </Pressable>
  </View>
)}
```

Стили к уже существующим:

```ts
actions: { gap: 12, marginTop: 24 },
btnDanger: { backgroundColor: '#b00020', padding: 14, borderRadius: 12, alignItems: 'center' },
btnDisabled: { opacity: 0.4 },
```

`deletePost` вызывай из **`onPress` подтверждения**, не из `useEffect`. Иначе пост удалится сам при открытии экрана.

---

## Почему нельзя `res.json()`

Сервер на `DELETE` отвечает **204 No Content**. Тела нет.

```ts
// так нельзя:
await res.json(); // упадёт, хотя пост уже удалён
```

В `deletePost` достаточно проверить `res.ok` и выйти. См. [`api`](../api/api.md).

---

## Как увидеть, что поста больше нет

После `goBack` список не должен показывать удалённый пост. Без обновления карточка останется на месте, пока не перезапустите Metro.

Самый простой путь — потянуть список вниз (pull-to-refresh).

Надёжнее — грузить список, когда экран снова в фокусе (пара 4, то же самое что после создания и правки):

```tsx
import { useFocusEffect } from '@react-navigation/native';
import { useCallback } from 'react';

useFocusEffect(
  useCallback(() => {
    load();
  }, []),
);
```

(вместо одного `useEffect([])` в `PostsScreen`)

---

## Чек-лист

- [ ] `deletePost` и `isMine` в `api.ts`, в `deletePost` нет `res.json()`
- [ ] Кнопка «Удалить» только на своём посте, на `PostViewScreen`
- [ ] Перед запросом `Alert` «Точно удалить?»
- [ ] «Отмена» ничего не удаляет
- [ ] Во время удаления кнопка неактивна
- [ ] После успеха поста нет в списке и в Swagger
- [ ] Чужие посты удалить из приложения нельзя
- [ ] `SPECS/lab-delete-post.md`

---

## Частые ошибки

| Ошибка | Что будет |
|---|---|
| `res.json()` после DELETE | ошибка в приложении, пост на сервере уже удалён |
| Нет `Alert` подтверждения | случайный тап сразу сносит пост |
| Кнопка «Удалить» на чужом посте | можно снести работу одногруппника |
| Двойной тап по «Удалить» | второй запрос уйдёт в 404 — блокируй через `deleting` |
| `deletePost` в `useEffect` | пост удаляется сам при открытии экрана |
| Список не обновляется после `goBack` | нет `useFocusEffect` / pull-to-refresh |
| Проверяли только в браузере | CORS — смотри в Expo Go |

> Удаляй только свой пост (фамилия в заголовке). База общая — чужое не трогай.
