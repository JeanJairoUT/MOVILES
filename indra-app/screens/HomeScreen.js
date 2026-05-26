import React, { useState, useCallback } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, Alert, Modal } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Feather } from '@expo/vector-icons';
import axios from 'axios';

export default function HomeScreen({ user, navigation }) {
  const [incidencias, setIncidencias] = useState([]);
  
  // ESTADOS PARA EL MENÚ DE SOPORTE (MODAL)
  const [modalVisible, setModalVisible] = useState(false);
  const [ticketSeleccionado, setTicketSeleccionado] = useState(null);

  const fetchIncidencias = async () => {
    try {
      let url = `http://10.0.2.2:3000/api/incidencias/${user.id}`; // Cambia por tu IP si es necesario
      if (user.rol === 'Soporte') {
        url = 'http://10.0.2.2:3000/api/incidencias-todas';
      }
      const res = await axios.get(url);
      setIncidencias(res.data);
    } catch (e) { console.error(e); }
  };

  useFocusEffect(useCallback(() => { fetchIncidencias(); }, []));

  // Función para guardar el nuevo estado
  const updateStatus = async (nuevoEstado) => {
    try {
      await axios.put(`http://10.0.2.2:3000/api/incidencias/${ticketSeleccionado.id}/estado`, { estado: nuevoEstado });
      setModalVisible(false); // Escondemos el menú
      fetchIncidencias(); // Recargamos la lista para ver los colores nuevos
    } catch (e) {
      Alert.alert('Error', 'No se pudo actualizar el estado');
    }
  };

  const handleTicketPress = (item) => {
    if (user.rol !== 'Soporte') {
      Alert.alert(`Detalles del ${item.ticket_id}`, `${item.titulo}\n\nEstado actual: ${item.estado || 'Pendiente'}`);
      return;
    }
    // Si es Soporte, abrimos nuestro Menú Modal personalizado
    setTicketSeleccionado(item);
    setModalVisible(true);
  };

  // Colores para tus 5 estados
  const getStatusColor = (estado) => {
    switch(estado) {
      case 'Pendiente': return '#F59E0B'; // Naranja
      case 'Asignado': return '#8B5CF6';  // Morado
      case 'En curso': return '#3B82F6';  // Azul
      case 'Resuelto': return '#10B981';  // Verde
      case 'Cerrado': return '#4B5563';   // Gris Oscuro
      default: return '#F59E0B';
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>
          {user.rol === 'Soporte' ? 'Panel de Soporte 🎧' : 'Mis Tickets 🛡️'}
        </Text>
      </View>

      <FlatList 
        data={incidencias}
        keyExtractor={(item) => item.id.toString()}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => (
          <TouchableOpacity 
            style={styles.card} 
            activeOpacity={user.rol === 'Soporte' ? 0.7 : 0.9} 
            onPress={() => handleTicketPress(item)}
          >
            <View style={styles.cardTop}>
              <Text style={styles.cardTitle} numberOfLines={1}>{item.titulo}</Text>
              <Text style={styles.ticketId}>{item.ticket_id}</Text>
            </View>
            
            <View style={styles.cardBottom}>
              <View style={[styles.badge, { backgroundColor: getStatusColor(item.estado) }]}>
                <Text style={styles.badgeText}>{item.estado || 'Pendiente'}</Text>
              </View>
              
              {user.rol === 'Soporte' && (
                <View style={styles.supportAction}>
                  <Text style={styles.supportText}>Toca para gestionar</Text>
                  <Feather name="edit" size={14} color="#666" />
                </View>
              )}
            </View>
          </TouchableOpacity>
        )}
        ListEmptyComponent={<Text style={{textAlign: 'center', marginTop: 50, color: '#666'}}>No hay incidencias registradas</Text>}
      />

      {user.rol !== 'Soporte' && (
        <TouchableOpacity style={styles.fab} onPress={() => navigation.navigate('Register')}>
          <Feather name="plus" size={24} color="#FFF" />
        </TouchableOpacity>
      )}

      {/* --- MENÚ MODAL PARA SOPORTE (Oculto por defecto) --- */}
      <Modal visible={modalVisible} transparent={true} animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Gestionar Ticket</Text>
            <Text style={styles.modalSubtitle}>{ticketSeleccionado?.ticket_id}</Text>

            {/* Opciones de los 5 estados */}
            <TouchableOpacity style={[styles.statusBtn, {borderLeftColor: '#F59E0B'}]} onPress={() => updateStatus('Pendiente')}>
              <Text style={styles.statusBtnText}>Pendiente</Text>
            </TouchableOpacity>
            
            <TouchableOpacity style={[styles.statusBtn, {borderLeftColor: '#8B5CF6'}]} onPress={() => updateStatus('Asignado')}>
              <Text style={styles.statusBtnText}>Asignado</Text>
            </TouchableOpacity>
            
            <TouchableOpacity style={[styles.statusBtn, {borderLeftColor: '#3B82F6'}]} onPress={() => updateStatus('En curso')}>
              <Text style={styles.statusBtnText}>En curso</Text>
            </TouchableOpacity>
            
            <TouchableOpacity style={[styles.statusBtn, {borderLeftColor: '#10B981'}]} onPress={() => updateStatus('Resuelto')}>
              <Text style={styles.statusBtnText}>Resuelto</Text>
            </TouchableOpacity>

            <TouchableOpacity style={[styles.statusBtn, {borderLeftColor: '#4B5563'}]} onPress={() => updateStatus('Cerrado')}>
              <Text style={styles.statusBtnText}>Cerrado</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.cancelBtn} onPress={() => setModalVisible(false)}>
              <Text style={styles.cancelBtnText}>Cancelar</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FAFAFA', padding: 20, paddingTop: 50 },
  header: { marginBottom: 20 },
  headerTitle: { fontSize: 24, fontWeight: 'bold', color: '#000' },
  card: { backgroundColor: '#FFF', padding: 16, borderRadius: 12, marginBottom: 15, elevation: 2, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 5 },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  cardTitle: { fontSize: 16, fontWeight: 'bold', flex: 1, marginRight: 10, color: '#333' },
  ticketId: { fontSize: 13, color: '#6B7280', fontWeight: '600' },
  cardBottom: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  badge: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20 },
  badgeText: { fontSize: 12, fontWeight: 'bold', color: '#FFF' },
  supportAction: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  supportText: { fontSize: 12, color: '#666', fontStyle: 'italic' },
  fab: { position: 'absolute', bottom: 20, right: 20, backgroundColor: '#007AFF', width: 60, height: 60, borderRadius: 30, justifyContent: 'center', alignItems: 'center', elevation: 4, shadowColor: '#000', shadowOpacity: 0.2, shadowRadius: 5 },
  
  /* ESTILOS DEL MODAL */
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modalContent: { backgroundColor: '#FFF', borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 25, paddingBottom: 40 },
  modalTitle: { fontSize: 20, fontWeight: 'bold', textAlign: 'center', color: '#000' },
  modalSubtitle: { fontSize: 14, color: '#666', textAlign: 'center', marginBottom: 20 },
  statusBtn: { backgroundColor: '#F9FAFB', padding: 15, borderRadius: 10, marginBottom: 10, borderLeftWidth: 5 },
  statusBtnText: { fontSize: 16, fontWeight: '600', color: '#333', textAlign: 'center' },
  cancelBtn: { marginTop: 10, padding: 15 },
  cancelBtnText: { fontSize: 16, color: '#EF4444', textAlign: 'center', fontWeight: 'bold' }
});