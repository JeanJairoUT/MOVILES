import React, { useState } from 'react';
import { View, TextInput, TouchableOpacity, Text, StyleSheet, Alert, Image, ScrollView } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { Feather } from '@expo/vector-icons';
import axios from 'axios';

export default function RegisterScreen({ navigation, user }) {
  const [titulo, setTitulo] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [imagen, setImagen] = useState(null);

  const seleccionarImagen = async () => {
    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      quality: 0.4,
      base64: true,
    });

    if (!result.canceled) {
      setImagen(`data:image/jpeg;base64,${result.assets[0].base64}`);
    }
  };

  const handleRegister = async () => {
    if (!titulo || !descripcion) {
      Alert.alert('Error', 'Por favor llena todos los campos');
      return;
    }

    try {
      await axios.post('http://10.0.2.2:3000/api/incidencias', {
        titulo, 
        descripcion, 
        prioridad: 'Media', 
        usuario_id: user.id,
        imagen_inicial: imagen
      });
      Alert.alert('Éxito', 'Incidencia registrada correctamente');
      navigation.goBack();
    } catch (e) { 
      Alert.alert('Error', 'No se pudo conectar con el servidor'); 
    }
  };

  return (
    <ScrollView style={styles.container}>
      <TextInput style={styles.input} placeholder="Título" onChangeText={setTitulo} />
      <TextInput style={[styles.input, {height: 100}]} placeholder="Descripción" multiline onChangeText={setDescripcion} />
      
      <TouchableOpacity style={styles.imageBtn} onPress={seleccionarImagen}>
        <Feather name="camera" size={20} color="#007AFF" />
        <Text style={styles.imageBtnText}>Adjuntar foto de evidencia</Text>
      </TouchableOpacity>

      {imagen && <Image source={{ uri: imagen }} style={styles.preview} />}

      <TouchableOpacity style={styles.button} onPress={handleRegister}>
        <Text style={styles.buttonText}>Enviar Incidencia</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: '#FFF' },
  input: { backgroundColor: '#f0f0f0', padding: 15, borderRadius: 10, marginBottom: 15 },
  imageBtn: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 15, borderHeight: 1, borderWidth: 1, borderColor: '#007AFF', borderStyle: 'dashed', borderRadius: 10, marginBottom: 15, justifyContent: 'center' },
  imageBtnText: { color: '#007AFF', fontWeight: '600' },
  preview: { width: '100%', height: 200, borderRadius: 10, marginBottom: 15, resizeMode: 'cover' },
  button: { backgroundColor: '#007AFF', padding: 15, borderRadius: 10, alignItems: 'center', marginTop: 10 },
  buttonText: { color: '#fff', fontWeight: 'bold' }
});