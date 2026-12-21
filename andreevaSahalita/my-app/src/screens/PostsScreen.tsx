import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, Pressable, ActivityIndicator, StyleSheet, TextInput, Button, Alert } from 'react-native';
import { getPosts, Post } from '../api';

export default function PostsScreen({ navigation }: any) {
    const [posts, setPosts] = useState<Post[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    // Состояния для формы (Create/Update)
    const [newTitle, setNewTitle] = useState('');
    const [newContent, setNewContent] = useState('');
    const [editingId, setEditingId] = useState<number | null>(null);

    // Загрузка постов при старте
    useEffect(() => {
        getPosts()
            .then(data => setPosts(data))
            .catch(() => setError('Failed to load posts'))
            .finally(() => setLoading(false));
    }, []);

    // --- CREATE (Создание) ---
    const handleAddPost = () => {
        if (!newTitle || !newContent) return;
        const newPost = {
            id: Date.now(), // Генерируем уникальный ID
            title: newTitle,
            content: newContent,
            created_at: new Date().toISOString(),
        };
        setPosts([newPost, ...posts]);
        setNewTitle('');
        setNewContent('');
    };

    // --- UPDATE (Редактирование) ---
    const handleSaveEdit = () => {
        if (!editingId) return;
        setPosts(posts.map(p =>
            p.id === editingId ? { ...p, title: newTitle, content: newContent } : p
        ));
        setEditingId(null);
        setNewTitle('');
        setNewContent('');
    };

    const startEdit = (post: Post) => {
        setEditingId(post.id);
        setNewTitle(post.title);
        setNewContent(post.content);
    };

    // --- DELETE (Удаление) ---
    const handleDelete = (id: number) => {
        Alert.alert('Delete', 'Are you sure you want to delete this post?', [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Delete', onPress: () => setPosts(posts.filter(p => p.id !== id)), style: 'destructive' }
        ]);
    };

    if (loading) {
        return (
            <View style={styles.center}>
                <ActivityIndicator size="large" />
            </View>
        );
    }

    return (
        <View style={styles.container}>
            {/* Форма добавления/редактирования */}
            <View style={styles.form}>
                <Text style={styles.formTitle}>{editingId ? 'Edit Post' : 'New Post'}</Text>
                <TextInput
                    style={styles.input}
                    placeholder="Title"
                    value={newTitle}
                    onChangeText={setNewTitle}
                />
                <TextInput
                    style={styles.input}
                    placeholder="Post content"
                    value={newContent}
                    onChangeText={setNewContent}
                />
                <Button
                    title={editingId ? 'Save Changes' : 'Create Post'}
                    onPress={editingId ? handleSaveEdit : handleAddPost}
                />
                {editingId && (
                    <Button
                        title="Cancel"
                        color="red"
                        onPress={() => { setEditingId(null); setNewTitle(''); setNewContent(''); }}
                    />
                )}
            </View>

            {/* Список постов (используем твой дизайн) */}
            <FlatList
                data={posts}
                keyExtractor={(item) => String(item.id)}
                contentContainerStyle={styles.list}
                renderItem={({ item }) => (
                    <View style={styles.card}>
                        <Pressable
                            onPress={() => navigation.navigate('PostView', { id: item.id })}
                        >
                            <Text style={styles.title}>{item.title}</Text>
                            <Text style={styles.date}>{item.created_at}</Text>
                        </Pressable>

                        {/* Кнопки редактирования и удаления */}
                        <View style={styles.actions}>
                            <Button title="Edit" onPress={() => startEdit(item)} />
                            <Button title="Delete" color="red" onPress={() => handleDelete(item.id)} />
                        </View>
                    </View>
                )}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#f5f5f5' },
    center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    form: { padding: 16, backgroundColor: '#fff', marginBottom: 8, borderBottomWidth: 1, borderColor: '#eee' },
    formTitle: { fontSize: 18, fontWeight: 'bold', marginBottom: 8 },
    input: { borderWidth: 1, borderColor: '#ccc', padding: 8, marginBottom: 8, borderRadius: 6, backgroundColor: '#fff' },
    list: { padding: 16 },
    card: {
        backgroundColor: '#fff',
        padding: 16,
        marginBottom: 12,
        borderRadius: 12,
        shadowColor: '#000',
        shadowOpacity: 0.05,
        shadowRadius: 4,
        elevation: 2,
    },
    title: { fontSize: 18, fontWeight: '600', marginBottom: 4 },
    date: { fontSize: 12, color: '#888', marginBottom: 8 },
    actions: { flexDirection: 'row', justifyContent: 'flex-start', gap: 10, marginTop: 8 },
});