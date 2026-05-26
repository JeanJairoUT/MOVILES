import React, { useState } from 'react';
import { View, TextInput, TouchableOpacity, Text, StyleSheet, Alert } from 'react-native';
import axios from 'axios';

export default function RegisterScreen({ navigation, route }) {
  const [titulo, setTitulo] = useState('');
  const [descripcion, setDescripcion] = useState('');
  
  

  const handleRegister = async () => {
    try {
      await axios.post('http://10.0.2.2:3000/api/incidencias', {
        titulo, descripcion, prioridad: 'Media', usuario_id: user.id
      });
      Alert.alert('Éxito', 'Incidencia registrada');
      navigation.goBack();
    } catch (e) { Alert.alert('Error', 'No se pudo registrar'); }
  };

  return (
    <View style={styles.container}>
      <TextInput style={styles.input} placeholder="Título" onChangeText={setTitulo} />
      <TextInput style={[styles.input, {height: 100}]} placeholder="Descripción" multiline onChangeText={setDescripcion} />
      <TouchableOpacity style={styles.button} onPress={handleRegister}>
        <Text style={styles.buttonText}>Enviar</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20 },
  input: { backgroundColor: '#f0f0f0', padding: 15, borderRadius: 10, marginBottom: 15 },
  button: { backgroundColor: '#000', padding: 15, borderRadius: 10, alignItems: 'center' },
  buttonText: { color: '#fff', fontWeight: 'bold' }
});