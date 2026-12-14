import { useCallback, useState } from 'react';
import { View, Text, Pressable, StyleSheet, Alert } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { User } from '../src/api';
import {useAuth} from '../src/context/AuthContext'

type RootTabParamList = {
  Home: undefined;
  Labs: undefined;
  Counter: undefined;
  Timer: undefined;
  Posts: undefined;
  Login: undefined;
};

export default function WelcomeScreen() {
  const navigation = useNavigation<BottomTabNavigationProp<RootTabParamList>>();
  const [user, setUser] = useState<User | null>(null);
  const { signOut } = useAuth();

  // Проверяем данные пользователя каждый раз при открытии экрана
  useFocusEffect(
    useCallback(() => {
      let isActive = true;

      async function loadUser() {
        try {
          const userJson = await AsyncStorage.getItem('userData');
          if (isActive) {
            setUser(userJson ? JSON.parse(userJson) : null);
          }
        } catch {
          if (isActive) setUser(null);
        }
      }

      loadUser();
      return () => {
        isActive = false;
      };
    }, [])
  );

  const handleLogout = () => {
    Alert.alert('Выход из аккаунта', 'Вы уверены, что хотите выйти?', [
      { text: 'Отмена', style: 'cancel' },
      {
        text: 'Выйти',
        style: 'destructive',
        onPress: async () => {
          await signOut();
          setUser(null);
        },
      },
    ]);
  };

  return (
    <View style={styles.container}>
      {user ? (
        <>
          <Text style={styles.title}>Добро пожаловать!</Text>
          <View style={styles.profileCard}>
            <Text style={styles.label}>Текущий аккаунт</Text>
            <Text style={styles.email}>{user.email}</Text>
            <Text style={styles.idText}>ID пользователя: {user.id}</Text>
          </View>

          <Pressable
            style={styles.button}
            onPress={() => navigation.navigate('Posts')}
          >
            <Text style={styles.buttonText}>Перейти к постам</Text>
          </Pressable>

          <Pressable
            style={[styles.button, styles.logoutButton]}
            onPress={handleLogout}
          >
            <Text style={styles.logoutText}>Выйти из аккаунта</Text>
          </Pressable>
        </>
      ) : (
        <>
          <Text style={styles.title}>Привет, гость!</Text>
          <Text style={styles.subtitle}>
            Войдите в аккаунт, чтобы создавать и редактировать посты.
          </Text>

          <Pressable
            style={styles.button}
            onPress={() => navigation.navigate('Login')}
          >
            <Text style={styles.buttonText}>Войти / Зарегистрироваться</Text>
          </Pressable>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
    backgroundColor: '#fff',
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    marginBottom: 12,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 22,
  },
  profileCard: {
    width: '100%',
    backgroundColor: '#f4f4f5',
    borderRadius: 12,
    padding: 16,
    marginBottom: 24,
    alignItems: 'center',
  },
  label: {
    fontSize: 13,
    color: '#666',
    marginBottom: 4,
  },
  email: {
    fontSize: 18,
    fontWeight: '700',
    color: '#111',
  },
  idText: {
    fontSize: 12,
    color: '#888',
    marginTop: 6,
  },
  button: {
    width: '100%',
    alignItems: 'center',
    backgroundColor: '#111',
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderRadius: 12,
    marginBottom: 12,
  },
  buttonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 16,
  },
  logoutButton: {
    backgroundColor: '#fee2e2',
  },
  logoutText: {
    color: '#dc2626',
    fontWeight: '600',
    fontSize: 16,
  },
});
