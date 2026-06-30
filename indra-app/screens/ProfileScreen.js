import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert, TextInput, KeyboardAvoidingView, Platform, Image, ScrollView } from 'react-native';
import { Feather } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as ImagePicker from 'expo-image-picker'; 
import axios from 'axios';

export default function ProfileScreen({ user, setUser }) {
  const [isEditing, setIsEditing] = useState(false);
  const [fullName, setFullName] = useState(user.full_name);
  const [phone, setPhone] = useState(user.phone);
  const [foto, setFoto] = useState(user.foto);
  
  // ESTADOS PARA LAS CONTRASEÑAS
  const [oldPassword, setOldPassword] = useState(''); 
  const [newPassword, setNewPassword] = useState(''); 

  const handleLogout = async () => {
    try {
      await AsyncStorage.removeItem('userData');
      setUser(null);
    } catch (e) {
      Alert.alert('Error', 'No se pudo cerrar sesión');
    }
  };

  const pickImage = async () => {
    if (!isEditing) return; 

    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1], 
      quality: 0.5, 
      base64: true, 
    });

    if (!result.canceled) {
      setFoto(`data:image/jpeg;base64,${result.assets[0].base64}`);
    }
  };

  const handleSave = async () => {
    // 1. Validación de campos básicos
    if (!fullName || !phone) {
      Alert.alert('Aviso', 'El nombre y el teléfono no pueden estar vacíos');
      return;
    }

    // 2. Validación de seguridad: Si escribe una nueva contraseña, DEBE poner la antigua
    if (newPassword && !oldPassword) {
      Alert.alert('Seguridad', 'Para cambiar tu contraseña, debes ingresar tu contraseña actual.');
      return;
    }

    try {
      const response = await axios.put(`http://10.0.2.2:3000/api/usuarios/${user.id}`, {
        full_name: fullName,
        phone: phone,
        foto: foto,
        oldPassword: oldPassword, // Mandamos la antigua para que el backend la verifique
        newPassword: newPassword  // Mandamos la nueva para guardarla
      });

      if (response.data.success) {
        const updatedUser = { ...user, full_name: fullName, phone: phone, foto: foto };
        
        await AsyncStorage.setItem('userData', JSON.stringify(updatedUser));
        setUser(updatedUser);
        setIsEditing(false);
        
        // Limpiamos los campos de seguridad al terminar
        setOldPassword('');
        setNewPassword(''); 
        
        Alert.alert('Éxito', response.data.message);
      }
    } catch (error) {
      // Capturamos el error 400 que manda el backend si la contraseña antigua está mal
      if (error.response && error.response.status === 400) {
        Alert.alert('Error de Seguridad', error.response.data.message);
      } else {
        Alert.alert('Error', 'No se pudo actualizar el perfil');
      }
    }
  };

  const cancelEditing = () => {
    setIsEditing(false);
    setOldPassword('');
    setNewPassword('');
    setFullName(user.full_name); // Restauramos el nombre original si cancela
    setPhone(user.phone); // Restauramos el teléfono original si cancela
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 20 }}>
        
        <View style={styles.topBar}>
          <TouchableOpacity onPress={() => isEditing ? cancelEditing() : setIsEditing(true)} style={styles.editBtn}>
            <Feather name={isEditing ? "x" : "edit-2"} size={24} color="#007AFF" />
          </TouchableOpacity>
        </View>

        <View style={styles.header}>
          <TouchableOpacity onPress={pickImage} disabled={!isEditing}>
            <View style={[styles.avatarPlaceholder, isEditing && styles.avatarEditing]}>
              {foto ? (
                <Image source={{ uri: foto }} style={styles.avatarImage} />
              ) : (
                <Feather name="user" size={50} color="#666" />
              )}
              {isEditing && (
                <View style={styles.cameraIconBadge}>
                  <Feather name="camera" size={16} color="#FFF" />
                </View>
              )}
            </View>
          </TouchableOpacity>
          
          {isEditing ? (
            <TextInput style={styles.inputTitle} value={fullName} onChangeText={setFullName} placeholder="Nombre Completo" />
          ) : (
            <Text style={styles.name}>{user.full_name}</Text>
          )}
          <Text style={styles.role}>{user.rol}</Text>
        </View>

        <View style={styles.infoSection}>
          <View style={styles.infoRow}>
            <Feather name="mail" size={20} color="#666" />
            <Text style={styles.infoText}>{user.email}</Text>
          </View>
          
          <View style={styles.infoRow}>
            <Feather name="phone" size={20} color="#666" />
            {isEditing ? (
              <TextInput style={styles.inputBox} value={phone} onChangeText={setPhone} keyboardType="phone-pad" placeholder="Número de teléfono" />
            ) : (
              <Text style={styles.infoText}>{user.phone}</Text>
            )}
          </View>

          {/* CAMPOS DE SEGURIDAD: Solo aparecen al editar */}
          {isEditing && (
            <>
              <View style={styles.infoRow}>
                <Feather name="unlock" size={20} color="#EF4444" />
                <TextInput 
                  style={styles.inputBox} 
                  value={oldPassword} 
                  onChangeText={setOldPassword} 
                  secureTextEntry 
                  placeholder="Contraseña actual" 
                  placeholderTextColor="#999"
                />
              </View>
              <View style={styles.infoRow}>
                <Feather name="lock" size={20} color="#10B981" />
                <TextInput 
                  style={styles.inputBox} 
                  value={newPassword} 
                  onChangeText={setNewPassword} 
                  secureTextEntry 
                  placeholder="Nueva contraseña (opcional)" 
                  placeholderTextColor="#999"
                />
              </View>
            </>
          )}
        </View>

        {isEditing ? (
          <TouchableOpacity style={styles.saveBtn} onPress={handleSave}>
            <Feather name="save" size={20} color="#FFF" />
            <Text style={styles.btnText}>Guardar Cambios</Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
            <Feather name="log-out" size={20} color="#FFF" />
            <Text style={styles.btnText}>Cerrar Sesión</Text>
          </TouchableOpacity>
        )}

      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  // 🚀 CORRECCIÓN 1: Le damos un espacio global arriba para esquivar el reloj y la batería
  container: { 
    flex: 1, 
    backgroundColor: '#FAFAFA', 
    paddingHorizontal: 20,
    paddingTop: 50 // 👈 Añadido para dar el aire seguro superior que le faltaba
  },

  // 🚀 CORRECCIÓN 2: Limpiamos el margen excesivo para que se acople al nuevo colchón superior
  topBar: { 
    alignItems: 'flex-end', 
    marginTop: 10 // 👈 Bajado de 30 a 10 porque el contenedor ya hace el trabajo pesado
  },

  editBtn: { padding: 5 },
  header: { alignItems: 'center', marginBottom: 30 },
  avatarPlaceholder: { width: 100, height: 100, backgroundColor: '#E0E0E0', borderRadius: 50, justifyContent: 'center', alignItems: 'center', marginBottom: 15, position: 'relative' },
  avatarEditing: { borderWidth: 2, borderColor: '#007AFF', borderStyle: 'dashed' },
  avatarImage: { width: 100, height: 100, borderRadius: 50 },
  cameraIconBadge: { position: 'absolute', bottom: 0, right: 0, backgroundColor: '#007AFF', padding: 6, borderRadius: 15, borderWidth: 2, borderColor: '#FFF' },
  name: { fontSize: 22, fontWeight: 'bold', color: '#000' },
  inputTitle: { fontSize: 22, fontWeight: 'bold', color: '#000', borderBottomWidth: 1, borderBottomColor: '#007AFF', textAlign: 'center', minWidth: 200, paddingBottom: 5 },
  role: { fontSize: 16, color: '#007AFF', marginTop: 5, fontWeight: '600' },
  infoSection: { backgroundColor: '#FFF', borderRadius: 12, padding: 15, elevation: 2 },
  infoRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 15, borderBottomWidth: 1, borderBottomColor: '#F0F0F0' },
  infoText: { marginLeft: 15, fontSize: 16, color: '#333' },
  inputBox: { marginLeft: 15, fontSize: 16, color: '#000', borderBottomWidth: 1, borderBottomColor: '#007AFF', flex: 1 },
  saveBtn: { flexDirection: 'row', backgroundColor: '#10B981', padding: 15, borderRadius: 10, justifyContent: 'center', alignItems: 'center', marginTop: 40 },
  logoutBtn: { flexDirection: 'row', backgroundColor: '#EF4444', padding: 15, borderRadius: 10, justifyContent: 'center', alignItems: 'center', marginTop: 40 },
  btnText: { color: '#FFF', fontSize: 16, fontWeight: 'bold', marginLeft: 10 }
});