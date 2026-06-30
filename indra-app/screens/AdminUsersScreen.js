import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, Alert, ActivityIndicator } from 'react-native';
import { Feather } from '@expo/vector-icons';
import axios from 'axios';

export default function AdminUsersScreen() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchUsuarios = async () => {
    try {
      const res = await axios.get('http://10.0.2.2:3000/api/admin/usuarios');
      setUsers(res.data);
    } catch (e) {
      Alert.alert('Error', 'No se pudieron cargar los usuarios');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchUsuarios(); }, []);

  const handleResetPassword = (userId, username) => {
    Alert.alert(
      'Restablecer Contraseña',
      `¿Confirmas restablecer la contraseña de ${username} a "Indra2026*"?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Restablecer',
          onPress: async () => {
            try {
              await axios.put(`http://10.0.2.2:3000/api/admin/usuarios/${userId}/reset-password`);
              Alert.alert('Éxito', 'Contraseña restablecida correctamente.');
            } catch (error) {
              Alert.alert('Error', 'No se pudo cambiar la contraseña');
            }
          }
        }
      ]
    );
  };

  if (loading) return <View style={styles.center}><ActivityIndicator size="large" color="#FF3B30" /></View>;

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Control de Usuarios</Text>
      <FlatList
        data={users}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => (
          <View style={styles.userCard}>
            <View>
              <Text style={styles.userName}>{item.full_name}</Text>
              <Text style={styles.userMeta}>@{item.username} | {item.rol}</Text>
              <Text style={styles.userEmail}>{item.email}</Text>
            </View>
            <TouchableOpacity 
              style={styles.resetBtn} 
              onPress={() => handleResetPassword(item.id, item.username)}
            >
              <Feather name="refresh-cw" size={18} color="#FFF" />
            </TouchableOpacity>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F9FAFB', paddingHorizontal: 20, paddingTop: 40 },
  title: { fontSize: 22, fontWeight: 'bold', marginBottom: 20, color: '#111827' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  userCard: { flexDirection: 'row', backgroundColor: '#FFF', padding: 16, borderRadius: 12, marginBottom: 12, justifyContent: 'space-between', alignItems: 'center', borderWidth: 1, borderColor: '#E5E7EB' },
  userName: { fontSize: 16, fontWeight: '600', color: '#1F2937' },
  userMeta: { fontSize: 13, color: '#4B5563', marginTop: 2 },
  userEmail: { fontSize: 13, color: '#9CA3AF', marginTop: 1 },
  resetBtn: { backgroundColor: '#FF3B30', padding: 10, borderRadius: 8 }
});