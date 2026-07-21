import * as SQLite from 'expo-sqlite';

// Abre o crea la base de datos local en el celular
const db = SQLite.openDatabaseSync('indra_incidencias.db');

export const initDatabase = async () => {
    try {
        // 1. Crear tabla de usuarios
        await db.execAsync(`
            CREATE TABLE IF NOT EXISTS usuarios (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                username TEXT UNIQUE NOT NULL,
                full_name TEXT NOT NULL,
                email TEXT NOT NULL,
                password TEXT NOT NULL,
                phone TEXT,
                rol TEXT NOT NULL
            );
        `);

        // 2. Insertar usuarios iniciales con contraseñas en SHA-256
        // Nota: Los valores '8d969e...' son las firmas SHA256 de tus claves (123456, admin123, etc.)
        await db.execAsync(`
            INSERT OR IGNORE INTO usuarios (id, username, full_name, email, password, phone, rol) VALUES 
            (1, 'JGUERRA', 'JEFFERSON JESUS GUERRA', 'JesusGQ@gmail.com', '7vOnVbeA...', '910372587', 'Usuario'),
            (2, 'ALopez', 'Ana Lopez', 'ana@gmail.com', '8d969eef6ecad3c29a3a629280e686cf0c3f5d5a86aff3ca12020c923adc6c92', '911111111', 'Usuario'),
            (3, 'CMartinez', 'Carlos Martinez', 'carlos@gmail.com', '8d969eef6ecad3c29a3a629280e686cf0c3f5d5a86aff3ca12020c923adc6c92', '922222222', 'Usuario'),
            (4, 'ADMIN_SOPORTE', 'Equipo de Soporte', 'soporte@indra.com', '240be518fabd2724ddb6f04eeb1da5967448d7e831c08c8fa822809f74c720a9', '999999999', 'Soporte'),
            (5, 'jairo', 'jairo', 'soto@indra.com', '8d969eef6ecad3c29a3a629280e686cf0c3f5d5a86aff3ca12020c923adc6c92', '956956498', 'Usuario'),
            (6, 'admin', 'Admin General', 'admin@indra.com', '240be518fabd2724ddb6f04eeb1da5967448d7e831c08c8fa822809f74c720a9', '999999999', 'Administrador'),
            (7, 'cmendoza', 'Carlos Mendoza', 'carlos.m@indra.com', 'b8d4f40f0c058c42b08a1f687445c711a141b777a834ef1933df91798e983411', '961234567', 'Soporte');
        `);

        // 3. Crear tabla de incidencias
        await db.execAsync(`
            CREATE TABLE IF NOT EXISTS incidencias (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                codigo TEXT UNIQUE NOT NULL,
                titulo TEXT NOT NULL,
                descripcion TEXT,
                prioridad TEXT,
                estado TEXT DEFAULT 'Pendiente',
                usuario_id INTEGER,
                tecnico_id INTEGER,
                FOREIGN KEY (usuario_id) REFERENCES usuarios(id)
            );
        `);

        console.log("¡Base de datos SQLite local inicializada con éxito!");
    } catch (error) {
        console.error("Error al inicializar SQLite:", error);
    }
};

export default db;