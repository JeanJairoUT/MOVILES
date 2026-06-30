import React, { useState } from 'react';
import { View, TextInput, TouchableOpacity, Text, StyleSheet, Alert } from 'react-native';
import axios from 'axios';

export default function RecoverPasswordScreen({ navigation }) {
  const [username, setUsername] = useState('');
  const [respuesta, setRespuesta] = useState('');
  const [newPass, setNewPass] = useState('');

  const handleRecover = async () => {
    if (!username || !respuesta || !newPass) {
      Alert.alert('Aviso', 'Por favor llena todos los campos.');
      return;
    }
    try {
      const res = await axios.post('http://10.0.2.2:3000/api/recuperar', { 
        username, 
        respuesta, 
        newPass 
      });
      if (res.data.success) {
        Alert.alert('Éxito', 'Contraseña actualizada correctamente.');
        navigation.navigate('Login');
      }
    } catch (e) {
      Alert.alert('Error', 'Datos incorrectos o usuario no encontrado');
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Recuperar Acceso</Text>
      
      <TextInput 
        placeholder="Usuario" 
        onChangeText={setUsername} 
        style={styles.input} 
        autoCapitalize="none"
      />
      <TextInput 
        placeholder="Respuesta a tu pregunta secreta" 
        onChangeText={setRespuesta} 
        style={styles.input} 
      />
      <TextInput 
        placeholder="Nueva Contraseña" 
        secureTextEntry 
        onChangeText={setNewPass} 
        style={styles.input} 
      />
      
      <TouchableOpacity onPress={handleRecover} style={styles.button}>
        <Text style={styles.buttonText}>Cambiar Contraseña</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 30, justifyContent: 'center', backgroundColor: '#FFF' },
  title: { fontSize: 24, fontWeight: 'bold', marginBottom: 30, textAlign: 'center', color: '#000' },
  input: { backgroundColor: '#F9FAFB', borderWidth: 1, borderColor: '#E5E7EB', padding: 15, borderRadius: 10, marginBottom: 15, fontSize: 15 },
  button: { backgroundColor: '#007AFF', padding: 18, borderRadius: 10, alignItems: 'center', marginTop: 10 },
  buttonText: { color: '#FFF', fontSize: 16, fontWeight: 'bold' }
});