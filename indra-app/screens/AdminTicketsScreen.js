import React, { useState, useCallback } from 'react';
import { View, Text, FlatList, StyleSheet, ActivityIndicator, Alert, TouchableOpacity } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import axios from 'axios';

// 🚀 VITAL: Agregamos "{ navigation }" en los parámetros para que la pantalla pueda navegar
export default function AdminTicketsScreen({ navigation }) {
    const [tickets, setTickets] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchAllTickets = async () => {
        try {
            // Revisa que la URL sea exactamente esta
            const res = await axios.get('http://10.0.2.2:3000/api/admin/tickets');
            setTickets(res.data);
        } catch (e) {
            Alert.alert('Error', 'No se pudieron obtener las incidencias globales');
        } finally {
            setLoading(false);
        }
    };

    useFocusEffect(
        useCallback(() => {
            fetchAllTickets();
        }, [])
    );

    const getStatusColor = (estado) => {
        switch (estado) {
            case 'Pendiente': return '#F59E0B';
            case 'Asignado': return '#8B5CF6';
            case 'En curso': return '#3B82F6';
            case 'Resuelto': return '#10B981';
            case 'Cerrado': return '#4B5563';
            default: return '#F59E0B';
        }
    };

    return (
        <View style={styles.container}>
            <Text style={styles.title}>Historial Global de Tickets</Text>
            <FlatList
                data={tickets}
                keyExtractor={(item) => item.id.toString()}
                showsVerticalScrollIndicator={false}
                renderItem={({ item }) => (
                    <TouchableOpacity
                        style={styles.card}
                        activeOpacity={0.7}
                        onPress={() => navigation.navigate('TicketDetail', { ticket: item })}
                    >
                        <View style={styles.cardTop}>
                            <Text style={styles.cardTitle} numberOfLines={1}>{item.titulo}</Text>
                            <Text style={styles.ticketId}>{item.ticket_id}</Text>
                        </View>

                        {/* 🚀 LÓGICA CONDICIONAL SEGÚN EL ESTADO ACTUAL DE LA INCIDENCIA */}
                        <View style={{ marginBottom: 8 }}>
                            {item.tecnico_asignado ? (
                                // Si ya fue solucionado o cerrado, cambia la etiqueta dinámicamente
                                item.estado === 'Resuelto' || item.estado === 'Cerrado' ? (
                                    <Text style={{ fontSize: 13, color: '#10B981', fontWeight: '700' }}>
                                        ✅ Resuelto por: {item.tecnico_asignado}
                                    </Text>
                                ) : (
                                    // Para estados intermedios como 'Asignado' o 'En curso'
                                    <Text style={{ fontSize: 13, color: '#007AFF', fontWeight: '600' }}>
                                        👤 Asignado a: {item.tecnico_asignado}
                                    </Text>
                                )
                            ) : (
                                // Si la columna en MySQL es NULL (normalmente en estado 'Pendiente')
                                <Text style={{ fontSize: 13, color: '#9CA3AF', fontWeight: '600', fontStyle: 'italic' }}>
                                    ❌ Sin asignar
                                </Text>
                            )}
                        </View>

                        <Text style={styles.description} numberOfLines={2}>{item.descripcion}</Text>

                        <View style={styles.cardBottom}>
                            <View style={[styles.badge, { backgroundColor: getStatusColor(item.estado) }]}>
                                <Text style={styles.badgeText}>{item.estado || 'Pendiente'}</Text>
                            </View>
                            <Text style={styles.priorityText}>Prioridad: {item.prioridad || 'Media'}</Text>
                        </View>
                    </TouchableOpacity>
                )}
                ListEmptyComponent={
                    <Text style={styles.emptyText}>No hay incidencias registradas en el sistema</Text>
                }
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#FAFAFA', padding: 20, paddingTop: 40 },
    title: { fontSize: 22, fontWeight: 'bold', color: '#111827', marginBottom: 20 },
    center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    card: { backgroundColor: '#FFF', padding: 16, borderRadius: 12, marginBottom: 15, elevation: 2, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 5 },
    cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
    cardTitle: { fontSize: 16, fontWeight: 'bold', flex: 1, marginRight: 10, color: '#333' },
    ticketId: { fontSize: 13, color: '#6B7280', fontWeight: '600' },
    tecnicoText: { fontSize: 13, color: '#007AFF', fontWeight: '600', marginBottom: 8 },
    description: { fontSize: 14, color: '#666', marginBottom: 12 },
    cardBottom: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    badge: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20 },
    badgeText: { fontSize: 12, fontWeight: 'bold', color: '#FFF' },
    priorityText: { fontSize: 13, color: '#4B5563', fontWeight: '500' },
    emptyText: { textAlign: 'center', marginTop: 50, color: '#666', fontSize: 15 }
});