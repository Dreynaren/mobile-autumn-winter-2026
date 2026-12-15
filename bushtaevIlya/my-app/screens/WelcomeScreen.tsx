import { StatusBar } from 'expo-status-bar';
import { Alert, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { useState } from 'react';

export default function WelcomeScreen(){
  const [username, setName] = useState('');
  return (
    <View style = {styles.container}>
      <Text style = {styles.title} >Добро∙пожаловать</Text>
      <TextInput style = {styles.title} 
        value ={username} onChangeText={setName} placeholder="Введите имя"  autoCapitalize="words">

      </TextInput>
      <Pressable style = {styles.button} 
        onPress={()=> Alert.alert('Приветствие',`${username.trim() ? `Привет, ${username.trim()}!` : 'Привет!'}`)}>
        <Text style = {styles.buttonText}>Привет</Text>
      </Pressable>
    </View>

  );

}
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize:16
  },
  button: {
    backgroundColor:'aqua',
    borderRadius: 10,
    paddingHorizontal:10,
    paddingVertical:10
  },
  buttonText: {}
});
