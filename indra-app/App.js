import React, { useState, useEffect } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Feather } from '@expo/vector-icons';

import LoginScreen from './screens/LoginScreen';
import HomeScreen from './screens/HomeScreen';
import RegisterScreen from './screens/RegisterScreen';
import ProfileScreen from './screens/ProfileScreen';
import UserRegistrationScreen from './screens/UserRegistrationScreen';
import RecoverPasswordScreen from './screens/RecoverPasswordScreen';
import AdminTicketsScreen from './screens/AdminTicketsScreen';
import AdminUsersScreen from './screens/AdminUsersScreen';
import TicketDetailScreen from './screens/TicketDetailScreen';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

// --- NAVEGACIÓN CON PESTAÑAS ---
function MainTabs({ user, setUser }) {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarIcon: ({ color, size }) => {
          let iconName = route.name === 'Inicio' ? 'home' : 'user';
          return <Feather name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: '#007AFF',
        tabBarInactiveTintColor: 'gray',
      })}
    >
      <Tab.Screen name="Inicio">
        {(props) => <HomeScreen {...props} user={user} setUser={setUser} />}
      </Tab.Screen>
      <Tab.Screen name="Perfil">
        {(props) => <ProfileScreen {...props} user={user} setUser={setUser} />}
      </Tab.Screen>
    </Tab.Navigator>
  );
}
// --- NAVEGACIÓN CON PESTAÑAS EXCLUSIVA PARA ADMINISTRADORES (CORREGIDA) ---
function AdminTabs({ user, setUser }) {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarIcon: ({ color, size }) => {
          let iconName;
          if (route.name === 'Panel') iconName = 'activity';
          else if (route.name === 'Todos los Tickets') iconName = 'list';
          else if (route.name === 'Gestión Usuarios') iconName = 'users';
          else if (route.name === 'Perfil') iconName = 'user'; // 👈 Agregado icon
          return <Feather name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: '#FF3B30',
        tabBarInactiveTintColor: 'gray',
        tabBarStyle: { paddingBottom: 5, height: 60 }
      })}
    >
      <Tab.Screen name="Panel">
        {(props) => <HomeScreen {...props} user={user} setUser={setUser} />}
      </Tab.Screen>
      <Tab.Screen name="Todos los Tickets">
        {(props) => <AdminTicketsScreen {...props} user={user} />}
      </Tab.Screen>
      <Tab.Screen name="Gestión Usuarios">
        {(props) => <AdminUsersScreen {...props} user={user} />}
      </Tab.Screen>
      {/* 🚀 ¡AQUÍ AGREGAMOS LA PESTAÑA DE PERFIL PARA PODER CERRAR SESIÓN! */}
      <Tab.Screen name="Perfil">
        {(props) => <ProfileScreen {...props} user={user} setUser={setUser} />}
      </Tab.Screen>
    </Tab.Navigator>
  );
}

// --- NAVEGACIÓN PRINCIPAL ---
export default function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // GESTIÓN DE SESIÓN
  useEffect(() => {
    const checkSession = async () => {
      try {
        const savedUser = await AsyncStorage.getItem('userData');
        if (savedUser) {
          setUser(JSON.parse(savedUser));
        }
      } catch (e) {
        console.error("Error leyendo la sesión", e);
      } finally {
        setLoading(false);
      }
    };
    checkSession();
  }, []);

  if (loading) {
    return <View style={{ flex: 1, justifyContent: 'center' }}><ActivityIndicator size="large" color="#000" /></View>;
  }

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {!user ? (
          // Zona Pública
          <>
            <Stack.Screen name="Login">
              {(props) => <LoginScreen {...props} setUser={setUser} />}
            </Stack.Screen>
            <Stack.Screen
              name="UserRegistration"
              component={UserRegistrationScreen}
              options={{ headerShown: true, title: 'Registro' }}
            />
            {/* 🚀 ¡AQUÍ AGREGAMOS LA PANTALLA QUE FALTABA DECLARAR! */}
            <Stack.Screen
              name="Recover"
              component={RecoverPasswordScreen}
              options={{ headerShown: true, title: 'Recuperar Contraseña' }}
            />
          </>
        ) : (
          // Zona Privada
          <>
            <Stack.Screen name="MainTabs">
              {(props) =>
                user.rol === 'Administrador'
                  ? <AdminTabs {...props} user={user} setUser={setUser} />
                  : <MainTabs {...props} user={user} setUser={setUser} />
              }
            </Stack.Screen>

            <Stack.Screen name="Register" options={{ headerShown: true, title: 'Registrar Incidencia' }}>
              {(props) => <RegisterScreen {...props} user={user} />}
            </Stack.Screen>

            {/* 🚀 DEBE QUEDAR EXACTAMENTE ASÍ DECLARADA */}
            <Stack.Screen name="TicketDetail" options={{ headerShown: true, title: 'Detalle del Ticket' }}>
              {(props) => <TicketDetailScreen {...props} user={user} />}
            </Stack.Screen>
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}