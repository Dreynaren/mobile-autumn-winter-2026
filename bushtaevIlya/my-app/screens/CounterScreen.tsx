import { StatusBar } from 'expo-status-bar';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import { useState } from 'react';

export default function CounterScreen(){
    const [count, setCount] = useState(0);
    return (
        <View style = {styles.container}>
          <Text style = {styles.title} >Экран манипуляции с числами</Text>
          <View style = {styles.containerRow}>

            <Pressable style = {styles.button} onPress={() => setCount((c) => Math.max(0, c - 1))}>
                <Text style = {styles.buttonText}>-1</Text>
            </Pressable>
            <Text style = {styles.countDisplay}>{count}</Text>
            <Pressable style = {styles.button} onPress={() => setCount((c) => (c + 1))}>
                <Text style = {styles.buttonText}>+1</Text>
            </Pressable>

          </View>
          <Pressable style = {styles.button} onPress={()=> setCount((c)=> 0)}> 
            <Text>Обнулить</Text>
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
  containerRow: {
    alignItems: 'center',
    flexDirection:'row',
  },
  title: {
    fontSize:16
  },
  countDisplay: {
    fontSize:16,
    margin:10,
    fontWeight:'bold'
  },
  button: {
    backgroundColor:'aqua',
    borderRadius: 15,
    paddingHorizontal:15,
    paddingVertical:10
  },
  buttonText: {}
});
