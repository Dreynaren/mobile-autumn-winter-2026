import { StatusBar } from 'expo-status-bar';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';

export default function WelcomeScreen(){
  return (
    <View style = {styles.container}>
      <Text style = {styles.title} >Добро∙пожаловать</Text>
      <Pressable style = {styles.button} onPress={()=> Alert.alert('Привет')}>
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
