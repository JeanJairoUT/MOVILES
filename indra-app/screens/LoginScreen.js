import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, SafeAreaView, KeyboardAvoidingView, Platform } from 'react-native';
import { Feather } from '@expo/vector-icons';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

// IMPORTANTE: Agregamos "navigation" aquí para poder movernos a la pantalla de registro
export default function LoginScreen({ setUser, navigation }) {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [type, setType] = useState('Usuario');

const handleLogin = async () => {
        if (!username || !password) {
            Alert.alert('Aviso', 'Por favor ingresa tu usuario y contraseña.');
            return;
        }

        try {
            const userClean = username.trim();
            const passClean = password.trim();

            const response = await axios.post('http://10.0.2.2:3000/api/login', {
                username: userClean,
                password: passClean
            });

            if (response.data.success) {
                await AsyncStorage.setItem('userData', JSON.stringify(response.data.user));
                setUser(response.data.user);
            }
        } catch (error) {
            // AQUÍ ESTÁ LA CORRECCIÓN
            if (error.response && error.response.status === 401) {
                // Si el backend responde 401, es porque las credenciales están mal
                Alert.alert('Aviso', 'Usuario o contraseña incorrectos');
            } else if (error.response) {
                // Cualquier otro error del servidor (ej. 500)
                Alert.alert('Error del Servidor', `El backend respondió con estado: ${error.response.status}`);
            } else if (error.request) {
                Alert.alert('Error de Red', 'El emulador no encuentra a Node.js. ¿Sigue corriendo server.js?');
            } else {
                Alert.alert('Error Interno de la App', error.message);
            }
        }
    };

    return (
        <SafeAreaView style={styles.safeArea}>
            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                style={styles.container}
            >
                <Text style={styles.mainTitle}>Reporte de Incidencias</Text>

                <View style={styles.iconContainer}>
                    <Feather name="lock" size={50} color="#000" />
                </View>

                <Text style={styles.subtitle}>Iniciar Sesión</Text>

                <View style={styles.toggleContainer}>
                    <TouchableOpacity
                        style={[styles.toggleBtn, type === 'Usuario' && styles.activeToggleBtn]}
                        onPress={() => setType('Usuario')}
                    >
                        <Feather name="user" size={18} color={type === 'Usuario' ? '#007AFF' : '#666'} />
                        <Text style={[styles.toggleText, type === 'Usuario' && styles.activeToggleText]}>Usuario</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={[styles.toggleBtn, type === 'Soporte' && styles.activeToggleBtn]}
                        onPress={() => setType('Soporte')}
                    >
                        <Feather name="headphones" size={18} color={type === 'Soporte' ? '#000' : '#666'} />
                        <Text style={[styles.toggleText, type === 'Soporte' && { color: '#000', fontWeight: '600' }]}>Soporte</Text>
                    </TouchableOpacity>
                </View>

                <View style={styles.formContainer}>
                    <TextInput
                        style={styles.input}
                        placeholder="Usuario"
                        placeholderTextColor="#999"
                        onChangeText={(text) => setUsername(text.trim())}
                        autoCapitalize="none"
                    />
                    <TextInput
                        style={styles.input}
                        placeholder="Contraseña"
                        placeholderTextColor="#999"
                        secureTextEntry
                        onChangeText={(text) => setPassword(text.trim())}
                    />

                    <TouchableOpacity style={styles.loginBtn} onPress={handleLogin}>
                        <Text style={styles.loginBtnText}>Ingresar</Text>
                    </TouchableOpacity>

                    <TouchableOpacity>
                        <Text style={styles.forgotText}>¿Olvidaste tu contraseña?</Text>
                    </TouchableOpacity>

                    {/* NUEVO BOTÓN: Enlace al Registro */}
                    <TouchableOpacity style={{marginTop: 20}} onPress={() => navigation.navigate('UserRegistration')}>
                        <Text style={[styles.forgotText, {color: '#007AFF', fontWeight: 'bold', textAlign: 'center'}]}>
                            ¿No tienes cuenta? Regístrate aquí
                        </Text>
                    </TouchableOpacity>
                </View>

            </KeyboardAvoidingView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    safeArea: { flex: 1, backgroundColor: '#FFFFFF' },
    container: { flex: 1, paddingHorizontal: 30, justifyContent: 'center', alignItems: 'center' },
    mainTitle: { fontSize: 26, fontWeight: '700', color: '#000', marginBottom: 40, textAlign: 'center' },
    iconContainer: { marginBottom: 20 },
    subtitle: { fontSize: 20, fontWeight: '700', color: '#000', marginBottom: 25 },
    toggleContainer: { flexDirection: 'row', backgroundColor: '#F5F5F5', borderRadius: 12, padding: 4, marginBottom: 30, width: '100%' },
    toggleBtn: { flex: 1, flexDirection: 'row', paddingVertical: 12, alignItems: 'center', justifyContent: 'center', borderRadius: 10 },
    activeToggleBtn: { backgroundColor: '#FFFFFF', shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 4, elevation: 2 },
    toggleText: { marginLeft: 8, fontSize: 15, color: '#666', fontWeight: '500' },
    activeToggleText: { color: '#007AFF', fontWeight: '600' },
    formContainer: { width: '100%' },
    input: { backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#E0E0E0', paddingVertical: 16, paddingHorizontal: 15, borderRadius: 10, marginBottom: 15, fontSize: 15, color: '#000' },
    loginBtn: { backgroundColor: '#000000', paddingVertical: 18, borderRadius: 10, alignItems: 'center', marginTop: 5, marginBottom: 20 },
    loginBtnText: { color: '#FFFFFF', fontSize: 16, fontWeight: '700' },
    forgotText: { textAlign: 'left', color: '#333', fontSize: 14 }
});