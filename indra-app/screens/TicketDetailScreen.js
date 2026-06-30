import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, FlatList, Image, StyleSheet, Alert, Modal } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { Feather } from '@expo/vector-icons';
import axios from 'axios';

export default function TicketDetailScreen({ route, user, navigation }) {
    const { ticket } = route.params;
    const [currentTicket, setCurrentTicket] = useState(ticket);
    const [comentarios, setComentarios] = useState([]);
    const [nuevoComentario, setNuevoComentario] = useState('');
    const [imagenComentario, setImagenComentario] = useState(null);
    const [modalVisible, setModalVisible] = useState(false);
    
    // ESTADOS PARA REASIGNACIÓN DE ADMIN
    const [modalAdminVisible, setModalAdminVisible] = useState(false);
    const [soportes, setSoportes] = useState([]);

    const fetchComentarios = async () => {
        try {
            const idTarget = ticket.id || currentTicket.id;
            const res = await axios.get(`http://10.0.2.2:3000/api/ticket/${idTarget}/comentarios`);
            setComentarios(res.data);
        } catch (e) { console.error(e); }
    };

    const fetchSoportes = async () => {
        try {
            const res = await axios.get('http://10.0.2.2:3000/api/admin/soportes');
            setSoportes(res.data);
        } catch (e) { console.error(e); }
    };

    useEffect(() => { 
        fetchComentarios();
        if (user.rol === 'Administrador') {
            fetchSoportes();
        }
    }, []);

    const seleccionarImagen = async () => {
        let result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            allowsEditing: true,
            quality: 0.3,
            base64: true
        });
        if (!result.canceled) {
            setImagenComentario(`data:image/jpeg;base64,${result.assets[0].base64}`);
        }
    };

    const enviarComentario = async () => {
        if (!nuevoComentario.trim() && !imagenComentario) return;
        try {
            const response = await axios.post('http://10.0.2.2:3000/api/comentarios', {
                incidencia_id: currentTicket.id,
                usuario_id: user.id,
                comentario: nuevoComentario.trim(),
                imagen: imagenComentario
            });
            if (response.data.success) {
                setNuevoComentario('');
                setImagenComentario(null);
                await fetchComentarios();
            }
        } catch (e) { Alert.alert('Error', 'No se pudo enviar el comentario'); }
    };

    const updateStatus = async (nuevoEstado) => {
        try {
            await axios.put(`http://10.0.2.2:3000/api/incidencias/${currentTicket.id}/estado`, { estado: nuevoEstado });
            setModalVisible(false);
            setCurrentTicket({ ...currentTicket, estado: nuevoEstado });
            Alert.alert('Éxito', `Estado actualizado a ${nuevoEstado}`);
        } catch (e) { Alert.alert('Error', 'No se pudo actualizar el estado'); }
    };

    // Función para que el Admin asigne el ticket a un soporte de la lista
    const reasignarTicket = async (soporteId, soporteName) => {
        try {
            await axios.put(`http://10.0.2.2:3000/api/admin/incidencias/${currentTicket.id}/reasignar`, {
                nuevo_tecnico_id: soporteId
            });
            setModalAdminVisible(false);
            setCurrentTicket({ ...currentTicket, tecnico_asignado: soporteName, estado: 'Asignado' });
            Alert.alert('Éxito', `Ticket reasignado a ${soporteName}`);
        } catch (e) { Alert.alert('Error', 'No se pudo reasignar el ticket'); }
    };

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
            {/* Detalle Superior del Ticket */}
            <View style={styles.headerCard}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Text style={styles.title}>{currentTicket.titulo}</Text>
                    <Text style={styles.ticketId}>{currentTicket.ticket_id}</Text>
                </View>
                <Text style={styles.desc}>{currentTicket.descripcion}</Text>

                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 5 }}>
                    <View style={[styles.badge, { backgroundColor: getStatusColor(currentTicket.estado) }]}>
                        <Text style={styles.badgeText}>{currentTicket.estado || 'Pendiente'}</Text>
                    </View>

                    {currentTicket.tecnico_asignado && (
                        <Text style={styles.assignedUser}>👤 {currentTicket.tecnico_asignado}</Text>
                    )}

                    {/* Botón condicional: Soporte gestiona Estado | Admin gestiona Responsable */}
                    {user.rol === 'Soporte' && (
                        <TouchableOpacity style={styles.manageBtn} onPress={() => setModalVisible(true)}>
                            <Feather name="edit" size={14} color="#FFF" />
                            <Text style={styles.btnText}>Gestionar Estado</Text>
                        </TouchableOpacity>
                    )}

                    {user.rol === 'Administrador' && (
                        <TouchableOpacity style={[styles.manageBtn, { backgroundColor: '#FF3B30' }]} onPress={() => setModalAdminVisible(true)}>
                            <Feather name="user-plus" size={14} color="#FFF" />
                            <Text style={styles.btnText}>Reasignar</Text>
                        </TouchableOpacity>
                    )}
                </View>

                {currentTicket.imagen_inicial && (
                    <Image source={{ uri: currentTicket.imagen_inicial }} style={styles.ticketImage} />
                )}
            </View>

            {/* Listado de Comentarios */}
            <FlatList
                data={comentarios}
                keyExtractor={(item) => item.id.toString()}
                showsVerticalScrollIndicator={false}
                renderItem={({ item }) => (
                    <View style={[styles.commentCard, item.usuario_id === user.id ? styles.myComment : styles.otherComment]}>
                        <Text style={styles.commentUser}>{item.full_name} ({item.rol})</Text>
                        {item.comentario ? <Text style={styles.commentText}>{item.comentario}</Text> : null}
                        {item.imagen && <Image source={{ uri: item.imagen }} style={styles.commentImage} />}
                    </View>
                )}
                ListEmptyComponent={<Text style={styles.emptyText}>No hay comentarios aún en este ticket.</Text>}
            />

            {/* Input inferior para enviar mensajes */}
            <View style={styles.inputContainer}>
                <TouchableOpacity onPress={seleccionarImagen}>
                    <Feather name="image" size={24} color={imagenComentario ? "#10B981" : "#666"} />
                </TouchableOpacity>
                <TextInput
                    style={styles.input}
                    placeholder="Escribe un comentario..."
                    value={nuevoComentario}
                    onChangeText={setNuevoComentario}
                />
                <TouchableOpacity onPress={enviarComentario}>
                    <Feather name="send" size={24} color="#007AFF" />
                </TouchableOpacity>
            </View>

            {/* MODAL GESTIÓN ESTADOS (SOPORTE) */}
            <Modal visible={modalVisible} transparent={true} animationType="slide">
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <Text style={styles.modalTitle}>Actualizar Estado</Text>
                        {['Pendiente', 'Asignado', 'En curso', 'Resuelto', 'Cerrado'].map(s => (
                            <TouchableOpacity key={s} style={styles.statusBtn} onPress={() => updateStatus(s)}>
                                <Text style={styles.statusBtnText}>{s}</Text>
                            </TouchableOpacity>
                        ))}
                        <TouchableOpacity style={styles.cancelBtn} onPress={() => setModalVisible(false)}>
                            <Text style={styles.cancelBtnText}>Cancelar</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </Modal>

            {/* MODAL REASIGNACIÓN (ADMINISTRADOR) */}
            <Modal visible={modalAdminVisible} transparent={true} animationType="slide">
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <Text style={styles.modalTitle}>Seleccionar Técnico de Soporte</Text>
                        <FlatList
                            data={soportes}
                            keyExtractor={(item) => item.id.toString()}
                            renderItem={({ item }) => (
                                <TouchableOpacity style={styles.statusBtn} onPress={() => reasignarTicket(item.id, item.full_name)}>
                                    <Text style={styles.statusBtnText}>{item.full_name}</Text>
                                </TouchableOpacity>
                            )}
                            ListEmptyComponent={<Text style={{ textAlign: 'center', margin: 10 }}>No hay soportes registrados</Text>}
                        />
                        <TouchableOpacity style={styles.cancelBtn} onPress={() => setModalAdminVisible(false)}>
                            <Text style={styles.cancelBtnText}>Cancelar</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </Modal>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#F3F4F6', padding: 15, paddingTop: 30 },
    headerCard: { backgroundColor: '#FFF', padding: 15, borderRadius: 12, marginBottom: 15, elevation: 2 },
    title: { fontSize: 18, fontWeight: 'bold', color: '#333', flex: 1, marginRight: 10 },
    ticketId: { fontSize: 14, color: '#6B7280', fontWeight: 'bold' },
    desc: { fontSize: 15, color: '#4B5563', marginVertical: 10 },
    badge: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20 },
    badgeText: { fontSize: 12, fontWeight: 'bold', color: '#FFF' },
    assignedUser: { fontSize: 13, color: '#4B5563', fontWeight: '600' },
    manageBtn: { backgroundColor: '#007AFF', flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8 },
    btnText: { color: '#FFF', fontWeight: 'bold', fontSize: 12 },
    ticketImage: { width: '100%', height: 160, borderRadius: 8, marginTop: 15, resizeMode: 'cover' },
    commentCard: { padding: 12, borderRadius: 12, marginBottom: 8, maxWidth: '85%', elevation: 1 },
    myComment: { backgroundColor: '#DBEAFE', alignSelf: 'flex-end' },
    otherComment: { backgroundColor: '#FFF', alignSelf: 'flex-start' },
    commentUser: { fontSize: 11, fontWeight: 'bold', color: '#1F2937', marginBottom: 3 },
    commentText: { fontSize: 14, color: '#374151' },
    commentImage: { width: 180, height: 120, borderRadius: 8, marginTop: 5, resizeMode: 'cover' },
    inputContainer: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFF', padding: 10, borderRadius: 25, gap: 10, elevation: 2 },
    input: { flex: 1, backgroundColor: '#F3F4F6', paddingHorizontal: 15, paddingVertical: 8, borderRadius: 20, color: '#000' },
    emptyText: { textAlign: 'center', marginTop: 30, color: '#9CA3AF' },
    modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
    modalContent: { backgroundColor: '#FFF', borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 25, paddingBottom: 40, maxHeight: '70%' },
    modalTitle: { fontSize: 18, fontWeight: 'bold', textAlign: 'center', marginBottom: 20, color: '#000' },
    statusBtn: { backgroundColor: '#F9FAFB', padding: 15, borderRadius: 10, marginBottom: 10, borderWidth: 1, borderColor: '#E5E7EB' },
    statusBtnText: { fontSize: 16, fontWeight: '600', color: '#333', textAlign: 'center' },
    cancelBtn: { marginTop: 10, padding: 15 },
    cancelBtnText: { fontSize: 16, color: '#EF4444', textAlign: 'center', fontWeight: 'bold' }
});