import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, SafeAreaView, KeyboardAvoidingView, Platform } from 'react-native';
import { Feather } from '@expo/vector-icons';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function LoginScreen({ setUser, navigation }) {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [type, setType] = useState('Usuario'); // 'Usuario', 'Soporte', 'Administrador'

    const handleLogin = async () => {
        if (!username || !password) {
            Alert.alert('Aviso', 'Por favor ingresa tu usuario y contraseña.');
            return;
        }

        try {
            const response = await axios.post('http://10.0.2.2:3000/api/login', {
                username: username.trim(),
                password: password.trim(),
                rolSeleccionado: type // 🚀 Mandamos el rol que seleccionó en los botones flotantes
            });

            if (response.data.success) {
                await AsyncStorage.setItem('userData', JSON.stringify(response.data.user));
                setUser(response.data.user);
            }
        } catch (error) {
            // Capturamos el error si los roles no coinciden (Código 403)
            if (error.response && error.response.status === 403) {
                Alert.alert('Permiso Denegado', error.response.data.message);
            } else {
                Alert.alert('Error', 'Usuario o contraseña incorrectos');
            }
        }
    };

    return (
        <SafeAreaView style={styles.safeArea}>
            <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.container}>
                <Text style={styles.mainTitle}>Reporte de Incidencias</Text>
                <Feather name="lock" size={50} color="#000" style={{marginBottom: 20}} />
                <Text style={styles.subtitle}>Iniciar Sesión</Text>

                {/* Selección de ROL */}
                <View style={styles.toggleContainer}>
                    {['Usuario', 'Soporte', 'Administrador'].map((role) => (
                        <TouchableOpacity
                            key={role}
                            style={[styles.toggleBtn, type === role && styles.activeToggleBtn]}
                            onPress={() => setType(role)}
                        >
                            <Text style={type === role ? styles.activeToggleText : styles.toggleText}>{role}</Text>
                        </TouchableOpacity>
                    ))}
                </View>

                <View style={styles.formContainer}>
                    <TextInput style={styles.input} placeholder="Usuario" onChangeText={setUsername} autoCapitalize="none" />
                    <TextInput style={styles.input} placeholder="Contraseña" secureTextEntry onChangeText={setPassword} />

                    <TouchableOpacity style={styles.loginBtn} onPress={handleLogin}>
                        <Text style={styles.loginBtnText}>Ingresar</Text>
                    </TouchableOpacity>

                    <TouchableOpacity onPress={() => navigation.navigate('Recover')}>
                        <Text style={styles.forgotText}>¿Olvidaste tu contraseña?</Text>
                    </TouchableOpacity>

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
    mainTitle: { fontSize: 26, fontWeight: '700', marginBottom: 40 },
    subtitle: { fontSize: 20, fontWeight: '700', marginBottom: 25 },
    toggleContainer: { flexDirection: 'row', backgroundColor: '#F5F5F5', borderRadius: 12, padding: 4, marginBottom: 30, width: '100%' },
    toggleBtn: { flex: 1, paddingVertical: 12, alignItems: 'center', borderRadius: 10 },
    activeToggleBtn: { backgroundColor: '#FFFFFF', elevation: 2 },
    toggleText: { color: '#666' },
    activeToggleText: { color: '#007AFF', fontWeight: '600' },
    formContainer: { width: '100%' },
    input: { backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#E0E0E0', padding: 16, borderRadius: 10, marginBottom: 15 },
    loginBtn: { backgroundColor: '#000', padding: 18, borderRadius: 10, alignItems: 'center' },
    loginBtnText: { color: '#FFF', fontWeight: '700' },
    forgotText: { textAlign: 'center', marginTop: 15, color: '#333' }
});