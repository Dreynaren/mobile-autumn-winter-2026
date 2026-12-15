import AsyncStorage from '@react-native-async-storage/async-storage';
const BASE_URL = 'http://185.233.185.109:8080/api/v1';

export type Post = {
  id: number;
  title: string;
  content: string;
  created_at: string;
  updated_at: string;
};
export type User = {
  id: number;
  email: string;
  created_at: string;
};

export type AuthResponse = {
  token: string;
  user: User;
};

export type PostPayload = {
  title: string;
  content: string;
};

export async function loginUser(email: string, password: string): Promise<AuthResponse> {
  const res = await fetch(`${BASE_URL}/auth/login`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ email, password }),
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.message || data.error || data.detail || `Ошибка входа (${res.status})`);
  }
  return data;
}

export async function registerUser(email: string, password: string): Promise<AuthResponse> {
  const res = await fetch(`${BASE_URL}/auth/register`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ email, password }),
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.message || data.error || data.detail || `Ошибка регистрации (${res.status})`);
  }
  return data;
}

// Вспомогательная функция для формирования заголовков с токеном
async function getAuthHeaders(): Promise<Record<string, string>> {
  const token = await AsyncStorage.getItem('userToken');
  
  if (!token) {
    throw new Error('Вы не авторизованы. Войдите в аккаунт.');
  }

  return {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`,
  };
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

// Создание поста (с передачей JWT-токена)
export async function createPost(payload: PostPayload): Promise<Post> {
  const headers = await getAuthHeaders();

  const res = await fetch(`${BASE_URL}/posts`, {
    method: 'POST',
    headers,
    body: JSON.stringify(payload),
  });

  const data = await res.json();
  if (!res.ok) {
    if (res.status === 401) {
      throw new Error('Сессия истекла. Войдите в аккаунт заново.');
    }
    throw new Error(data.message || data.error || `Ошибка создания поста (${res.status})`);
  }

  return data;
}

// Обновление поста (с передачей JWT-токена)
export async function updatePost(id: number, payload: PostPayload): Promise<Post> {
  const headers = await getAuthHeaders();

  const res = await fetch(`${BASE_URL}/posts/${id}`, {
    method: 'PUT', // или 'PATCH', если ваш бэкенд использует частичное обновление
    headers,
    body: JSON.stringify(payload),
  });

  const data = await res.json();
  if (!res.ok) {
    if (res.status === 401) {
      throw new Error('Сессия истекла. Войдите в аккаунт заново.');
    }
    throw new Error(data.message || data.error || `Ошибка обновления поста (${res.status})`);
  }

  return data;
}

export async function deletePost(id: number): Promise<void> {
  const headers = await getAuthHeaders();
  const res = await fetch(`${BASE_URL}/posts/${id}`, {
    method: 'DELETE',
    headers,
  });
  if (!res.ok) {
    if (res.status === 401) {
      throw new Error('Сессия истекла. Войдите в аккаунт заново.');
    }

    // Пытаемся прочитать JSON с ошибкой, если сервер его прислал
    let errorMessage = `Ошибка удаления поста (${res.status})`;
    try {
      const data = await res.json();
      errorMessage = data.message || data.error || errorMessage;
    } catch {
      // Игнорируем ошибку парсинга, если тело ответа пустое
    }

    throw new Error(errorMessage);
  }
}