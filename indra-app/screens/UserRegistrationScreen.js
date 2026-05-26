import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import axios from 'axios';

export default function UserRegistrationScreen({ navigation }) {
  const [username, setUsername] = useState('');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');

  const handleRegister = async () => {
    if (!username || !fullName || !email || !password) {
      Alert.alert('Aviso', 'Por favor llena todos los campos obligatorios');
      return;
    }

    try {
      const response = await axios.post('http://10.0.2.2:3000/api/usuarios', {
        username: username.trim(),
        full_name: fullName,
        email: email.trim(),
        password: password.trim(),
        phone: phone.trim()
      });

      if (response.data.success) {
        Alert.alert('¡Éxito!', 'Tu cuenta ha sido creada. Ya puedes iniciar sesión.', [
          { text: 'OK', onPress: () => navigation.goBack() } // Lo regresa al Login
        ]);
      }
    } catch (error) {
      if (error.response && error.response.status === 400) {
        Alert.alert('Error', error.response.data.message); 
      } else {
        Alert.alert('Error', 'No se pudo conectar con el servidor');
      }
    }
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        <Text style={styles.title}>Crear una cuenta</Text>
        <Text style={styles.subtitle}>Únete a nuestro sistema de incidencias</Text>

        <TextInput style={styles.input} placeholder="Nombre de Usuario (Login)" autoCapitalize="none" onChangeText={setUsername} />
        <TextInput style={styles.input} placeholder="Nombre Completo" onChangeText={setFullName} />
        <TextInput style={styles.input} placeholder="Correo Electrónico" keyboardType="email-address" autoCapitalize="none" onChangeText={setEmail} />
        <TextInput style={styles.input} placeholder="Teléfono" keyboardType="phone-pad" onChangeText={setPhone} />
        <TextInput style={styles.input} placeholder="Contraseña" secureTextEntry onChangeText={setPassword} />

        <TouchableOpacity style={styles.btn} onPress={handleRegister}>
          <Text style={styles.btnText}>Registrarme</Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFF' },
  scroll: { padding: 30, flexGrow: 1, justifyContent: 'center' },
  title: { fontSize: 26, fontWeight: 'bold', color: '#000', marginBottom: 5 },
  subtitle: { fontSize: 16, color: '#666', marginBottom: 30 },
  input: { backgroundColor: '#F9FAFB', borderWidth: 1, borderColor: '#E5E7EB', padding: 15, borderRadius: 10, marginBottom: 15, fontSize: 15 },
  btn: { backgroundColor: '#007AFF', padding: 18, borderRadius: 10, alignItems: 'center', marginTop: 10 },
  btnText: { color: '#FFF', fontSize: 16, fontWeight: 'bold' }
});