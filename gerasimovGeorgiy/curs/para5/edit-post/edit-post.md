# Пара 5 · Лаба: редактирование поста

**Цель:** экран «Редактировать пост» — те же два поля, уже заполненные. После «Сохранить» уходит `PUT`, список показывает новую версию.

Боевой сервер: [Swagger](http://185.233.185.109:8080/swagger/index.html) · `PUT http://185.233.185.109:8080/api/v1/posts/{id}`

Нужно: `PostViewScreen` (пара 3) + controlled `TextInput` + `updatePost` / `isMine` из [`api`](../api/api.md). Создание поста уже есть.

---

## Спека — `SPECS/lab-edit-post.md`

```text
Цель: экран EditPostScreen меняет свой пост через API курса.

Стек: Expo + TypeScript, fetch, useState.
Источник: PUT http://185.233.185.109:8080/api/v1/posts/{id} (updatePost из api.ts).
Навигация: кнопка «Изменить» на PostViewScreen → EditPostScreen, только если isMine(post).
UI: TextInput «Заголовок», TextInput «Текст» (multiline), оба сразу заполнены данными поста, кнопка «Сохранить».
Поведение:
- пост грузится по id (getPost) или приходит в route params;
- пустые поля → кнопка неактивна;
- во время сохранения кнопка неактивна, текст «Сохранение…»;
- успех → goBack, список показывает новую версию;
- ошибка → Alert с текстом ошибки.
Ограничения: fetch через updatePost, без библиотек форм. Правим только свой пост (фамилия в title).
Готово, если: правка видна в списке и в Swagger, кнопки правки нет на чужих постах.
Не делаем: удаление на этом экране, правку чужих постов, авторизацию.
```

---

## Куда поставить экран

В тот же стек, что и `PostViewScreen`:

```tsx
<Stack.Screen name="EditPost" component={EditPostScreen} options={{ title: 'Редактировать' }} />
```

С `PostViewScreen` — кнопка только на своём посте:

```tsx
import { isMine } from '../api';

{isMine(post) && (
  <Pressable
    style={styles.btn}
    onPress={() => navigation.navigate('EditPost', { id: post.id })}
  >
    <Text style={styles.btnText}>Изменить</Text>
  </Pressable>
)}
```

Можно сразу передать `title` и `content` в params и подставить их в поля. Надёжнее всё равно загрузить пост через `getPost(id)` — так на форме свежие данные с сервера.

---

## Код — `screens/EditPostScreen.tsx`

```tsx
import { useEffect, useState } from 'react';
import { View, Text, TextInput, Pressable, Alert, ActivityIndicator, StyleSheet } from 'react-native';
import { getPost, updatePost } from '../api';

export default function EditPostScreen({ route, navigation }: any) {
  const id = route.params.id as number;
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setLoading(true);
      setError(null);
      try {
        const post = await getPost(id);
        if (!cancelled) {
          setTitle(post.title);
          setContent(post.content);
        }
      } catch (e) {
        if (!cancelled) setError(e instanceof Error ? e.message : 'Не удалось загрузить');
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [id]);

  const canSave = title.trim() !== '' && content.trim() !== '' && !saving;

  async function onSave() {
    if (!canSave) return;
    setSaving(true);
    try {
      await updatePost(id, title.trim(), content.trim());
      Alert.alert('Готово', 'Пост обновлён');
      navigation.goBack();
    } catch (e) {
      Alert.alert('Ошибка', e instanceof Error ? e.message : 'Не удалось сохранить');
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.center}>
        <Text style={styles.error}>{error}</Text>
        <Pressable style={styles.btn} onPress={() => navigation.goBack()}>
          <Text style={styles.btnText}>Назад</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <TextInput
        style={styles.input}
        placeholder="Заголовок (оставь фамилию)"
        value={title}
        onChangeText={setTitle}
      />
      <TextInput
        style={[styles.input, styles.multiline]}
        placeholder="Текст поста"
        value={content}
        onChangeText={setContent}
        multiline
      />
      <Pressable
        style={[styles.btn, !canSave && styles.btnDisabled]}
        onPress={onSave}
        disabled={!canSave}
      >
        <Text style={styles.btnText}>{saving ? 'Сохранение…' : 'Сохранить'}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24 },
  container: { flex: 1, padding: 16, gap: 12, backgroundColor: '#fff' },
  input: { borderWidth: 1, borderColor: '#ddd', borderRadius: 10, padding: 12, fontSize: 16 },
  multiline: { minHeight: 120, textAlignVertical: 'top' },
  btn: { backgroundColor: '#111', padding: 14, borderRadius: 12, alignItems: 'center' },
  btnDisabled: { opacity: 0.4 },
  btnText: { color: '#fff', fontWeight: '600', fontSize: 16 },
  error: { color: '#c00', marginBottom: 12, textAlign: 'center' },
});
```

`updatePost` вызывай из **`onPress`**, не из `useEffect`. Эффект здесь только чтобы **загрузить** пост. Если вызвать PUT в эффекте, правка уйдёт сама при открытии экрана.

Фамилию в заголовке не стирай: иначе `isMine` перестанет узнавать пост.

---

## Как увидеть правку в списке

После `goBack` список должен показать новый текст сам, без перезапуска Metro.

Самый простой путь — потянуть список вниз (pull-to-refresh).

Надёжнее — грузить список, когда экран снова в фокусе (это уже делали на паре 4):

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

Почему не `useEffect([])`: экран списка после возврата **не размонтируется**. Эффект с `[]` больше не сработает, и в карточках останется старый текст.

---

## Чек-лист

- [ ] `updatePost` и `isMine` в `api.ts`, в `MY_SURNAME` своя фамилия
- [ ] `screens/EditPostScreen.tsx` в стеке Posts
- [ ] Кнопка «Изменить» только на своём посте, с `PostViewScreen`
- [ ] Поля controlled и сразу заполнены
- [ ] Пустое не отправляется
- [ ] Во время сохранения кнопка неактивна
- [ ] После успеха правка видна в списке и в Swagger
- [ ] В заголовке по-прежнему фамилия
- [ ] `SPECS/lab-edit-post.md`

---

## Частые ошибки

| Ошибка | Что будет |
|---|---|
| Пустые поля на старте, пост не загрузили | форма как «создать заново» |
| Нет `Content-Type: application/json` | сервер вернёт 400 |
| `body` без `JSON.stringify` | 400 |
| Отправили пустой `title` или `content` | 400 «поле обязательно» |
| Кнопка «Изменить» на чужом посте | можно случайно переписать чужое |
| Стерли фамилию из title | `isMine` больше не сработает |
| `updatePost` в `useEffect` | PUT уходит сам при открытии экрана |
| Список не обновляется после `goBack` | нет `useFocusEffect` / pull-to-refresh |
| Проверяли только в браузере | CORS — смотри в Expo Go |

> Пиши в заголовке свою фамилию и не правь чужие посты — база общая.
