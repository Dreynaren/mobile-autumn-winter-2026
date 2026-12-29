import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { ActivityIndicator, View, Text, Pressable, StyleSheet } from 'react-native';
import { useAuthStore } from './store/authStore';
import WelcomeScreen from './screens/WelcomeScreen';
import CounterScreen from './screens/CounterScreen';
import NameScreen from './screens/NameScreen';
import TimerScreen from './screens/TimerScreen';
import PostsScreen from './screens/PostsScreen';
import PostViewScreen from './screens/PostViewScreen';
import EditPostScreen from './screens/EditPostScreen';
import CreatePostScreen from './screens/CreatePostScreen';
import LoginScreen from './screens/LoginScreen';
import RegisterScreen from './screens/RegisterScreen';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

function PostsStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen name="PostsList" component={PostsScreen} options={{ title: 'Posts' }} />
      <Stack.Screen name="PostView" component={PostViewScreen} options={{ title: 'Пост' }} />
      <Stack.Screen name="EditPost" component={EditPostScreen} options={{ title: 'Редактировать' }} />
    </Stack.Navigator>
  );
}

function MainTabs() {
  const logout = useAuthStore((s) => s.logout);
  const user = useAuthStore((s) => s.user);

  return (
    <Tab.Navigator>
      <Tab.Screen name="Home" component={WelcomeScreen} />
      <Tab.Screen name="Labs" component={CounterScreen} />
      <Tab.Screen name="Name" component={NameScreen} />
      <Tab.Screen name="Timer" component={TimerScreen} />
      <Tab.Screen name="Posts" component={PostsStack} options={{ headerShown: false }} />
      <Tab.Screen name="Create" component={CreatePostScreen} />
      <Tab.Screen name="Profile" options={{ title: 'Профиль' }}>
        {() => (
          <View style={styles.profile}>
            <Text style={styles.hello}>Привет, {user?.email ?? 'гость'}</Text>
            <Pressable style={styles.logoutBtn} onPress={logout}>
              <Text style={styles.logoutText}>Выйти</Text>
            </Pressable>
          </View>
        )}
      </Tab.Screen>
    </Tab.Navigator>
  );
}

function AuthStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen name="Login" component={LoginScreen} options={{ title: 'Вход' }} />
      <Stack.Screen name="Register" component={RegisterScreen} options={{ title: 'Регистрация' }} />
    </Stack.Navigator>
  );
}

export default function App() {
  const token = useAuthStore((s) => s.token);
  const hasHydrated = useAuthStore((s) => s.hasHydrated);

  if (!hasHydrated) {
    return (
      <View style={styles.loader}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <NavigationContainer>
      {token ? <MainTabs /> : <AuthStack />}
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  loader: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  profile: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: 16, padding: 24 },
  hello: { fontSize: 22, fontWeight: '600' },
  logoutBtn: { backgroundColor: '#b00020', paddingHorizontal: 20, paddingVertical: 12, borderRadius: 12 },
  logoutText: { color: '#fff', fontWeight: '600' },
});