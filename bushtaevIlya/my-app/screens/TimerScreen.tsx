import { useState, useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';

export default function TimerScreen() {
    const [seconds, setSeconds] = useState(0);

    useEffect(() => {
        const id = setInterval(() => {
            setSeconds((s) => s + 1);
        }, 10);

        return () => clearInterval(id);
    }, []);

    return (
        <View style={styles.container}>
            <Text style={styles.title}>Время на экране</Text>
            <Text style={styles.value}>{Math.floor(seconds/100)},{seconds%100} с</Text>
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
    value:{}
});