const BASE_URL = 'http://185.233.185.109:8080/api/v1';

export type Post = {
    id: number;
    title: string;
    content: string;
    created_at: string;
    updated_at: string;
};

export interface AuthUser {
    id: number;
    email: string;
    created_at: string;
}

export interface AuthResponse {
    user: AuthUser;
    token: string;
}

async function readErrorMessage(response: Response): Promise<string> {
    try {
        const data = await response.json();
        if (data && typeof data.error === 'string' && data.error.trim()) {
        return data.error;
        }
    } catch {
        // Игнорируем невалидный JSON
}
    return `Ошибка ${response.status}`;
}

async function authRequest<T>(path: string, options?: RequestInit): Promise<T> {
    let response: Response;
    try {
        response = await fetch(`${BASE_URL}${path}`, options);
    } catch {
        throw new Error('Не удалось подключиться к серверу');
    }

    if (!response.ok) {
        throw new Error(await readErrorMessage(response));
    }

    return response.json() as Promise<T>;
}

export async function login(email: string, password: string): Promise<AuthResponse> {
    return authRequest<AuthResponse>('/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), password }),
    });
}

export async function register(email: string, password: string): Promise<AuthResponse> {
    return authRequest<AuthResponse>('/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), password }),
    });
}

export async function getMe(token: string): Promise<AuthUser> {
    return authRequest<AuthUser>('/auth/me', {
        headers: { Authorization: `Bearer ${token}` },
    });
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

export async function createPost(data: { title: string; content: string }): Promise<Post> {
    const res = await fetch(`${BASE_URL}/posts`, {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error(`Ошибка ${res.status}`);
    return res.json();
}

export async function updatePost(id: number, data: { title: string; content: string }): Promise<Post> {
    const res = await fetch(`${BASE_URL}/posts/${id}`, {
        method: 'PUT',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error(`Ошибка ${res.status}`);
    return res.json();
}

export async function deletePost(id: number): Promise<void> {
    const res = await fetch(`${BASE_URL}/posts/${id}`, {
        method: 'DELETE',
    });
    if (!res.ok) throw new Error(`Ошибка ${res.status}`);
}