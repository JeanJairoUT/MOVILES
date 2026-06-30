const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');
const bcrypt = require('bcrypt'); // Librería de encriptación integrada

const app = express();
app.use(cors());

// Aumentamos los límites de JSON para soportar las imágenes Base64 de las incidencias
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

// Conexión a la base de datos
const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: 'test',
    database: 'indra_incidencias'
});

// 1. Endpoint: Login (Seguro con Encriptación Nativa SHA256)
app.post('/api/login', (req, res) => {
    const { username, password, rolSeleccionado } = req.body;

    // Encriptamos el password recibido en la misma consulta para compararlo con la BD
    const query = 'SELECT * FROM usuarios WHERE (username = ? OR email = ?) AND password = SHA2(?, 256)';

    db.query(query, [username, username, password], (err, results) => {
        if (err) return res.status(500).json({ error: err.message });

        if (results.length > 0) {
            const usuarioBD = results[0];

            // VALIDACIÓN DE ROL
            if (usuarioBD.rol !== rolSeleccionado) {
                return res.status(403).json({
                    success: false,
                    message: `Acceso denegado. Tu cuenta no tiene permisos de ${rolSeleccionado}.`
                });
            }

            // Quitamos la contraseña del objeto que viaja a la app por seguridad
            const { password: _, ...userWithoutPassword } = usuarioBD;
            res.json({ success: true, user: userWithoutPassword });
        } else {
            res.status(401).json({ success: false, message: 'Credenciales incorrectas' });
        }
    });
});

// 2. Endpoint: Registrar Nuevo Usuario (Encriptado Nativo)
app.post('/api/usuarios', (req, res) => {
    const { username, full_name, email, password, phone } = req.body;

    db.query('SELECT * FROM usuarios WHERE username = ?', [username], (err, results) => {
        if (err) return res.status(500).json({ error: err.message });

        if (results.length > 0) {
            return res.status(400).json({ success: false, message: 'El nombre de usuario ya está en uso' });
        }

        // Aplicamos SHA2(?, 256) directamente en los valores del INSERT
        db.query(
            'INSERT INTO usuarios (username, full_name, email, password, phone, rol) VALUES (?, ?, ?, SHA2(?, 256), ?, "Usuario")',
            [username, full_name, email, password, phone],
            (insertErr, result) => {
                if (insertErr) return res.status(500).json({ error: insertErr.message });
                res.json({ success: true, message: 'Cuenta creada correctamente' });
            }
        );
    });
});

// 3. Endpoint: Actualizar Perfil y Validar/Encriptar Contraseñas
app.put('/api/usuarios/:id', (req, res) => {
    const { full_name, phone, foto, oldPassword, newPassword } = req.body;
    const userId = req.params.id;

    db.query('SELECT password FROM usuarios WHERE id = ?', [userId], async (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        if (results.length === 0) return res.status(404).json({ success: false, message: 'Usuario no encontrado' });

        const passwordEnBd = results[0].password;

        if (newPassword && newPassword.trim() !== '') {
            // 🚀 Comparamos la contraseña actual escrita con el hash de la base de datos
            const match = await bcrypt.compare(oldPassword, passwordEnBd);
            if (!match) {
                return res.status(400).json({ success: false, message: 'La contraseña actual es incorrecta' });
            }

            // Encriptamos la nueva clave antes de guardar
            const hashedPassword = await bcrypt.hash(newPassword, 10);

            db.query(
                'UPDATE usuarios SET full_name = ?, phone = ?, foto = ?, password = ? WHERE id = ?',
                [full_name, phone, foto, hashedPassword, userId],
                (updateErr) => {
                    if (updateErr) return res.status(500).json({ error: updateErr.message });
                    res.json({ success: true, message: 'Perfil y contraseña actualizados' });
                }
            );
        } else {
            // Si no cambia contraseña, actualizamos datos comunes
            db.query(
                'UPDATE usuarios SET full_name = ?, phone = ?, foto = ? WHERE id = ?',
                [full_name, phone, foto, userId],
                (updateErr) => {
                    if (updateErr) return res.status(500).json({ error: updateErr.message });
                    res.json({ success: true, message: 'Perfil actualizado correctamente' });
                }
            );
        }
    });
});

// 4. Endpoint: Listar Incidencias (Clientes)
app.get('/api/incidencias/:usuario_id', (req, res) => {
    db.query('SELECT * FROM incidencias WHERE usuario_id = ? ORDER BY created_at DESC', [req.params.usuario_id], (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(results);
    });
});

// 5. Endpoint: Listar Incidencias Asignadas a un Soporte Específico
app.get('/api/incidencias-todas', (req, res) => {
    const { tecnico_id } = req.query;

    if (!tecnico_id) {
        return res.status(400).json({ error: "Falta el parámetro tecnico_id" });
    }

    db.query(
        'SELECT * FROM incidencias WHERE asignado_a_id = ? ORDER BY created_at DESC', 
        [tecnico_id], 
        (err, results) => {
            if (err) return res.status(500).json({ error: err.message });
            res.json(results);
        }
    );
});

// Permisos en consultas complementarias
app.get('/api/incidencias/:userId/:rol', (req, res) => {
    const { userId, rol } = req.params;
    let query = (rol === 'Administrador' || rol === 'Soporte') 
        ? "SELECT * FROM incidencias" 
        : "SELECT * FROM incidencias WHERE usuario_id = ?";
    let params = (rol === 'Administrador' || rol === 'Soporte') ? [] : [userId];

    db.query(query, params, (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(results);
    });
});

// 6. Endpoint: Registrar nueva incidencia
app.post('/api/incidencias', (req, res) => {
    const { titulo, descripcion, prioridad, usuario_id, imagen_inicial } = req.body;
    const ticket_id = 'TK-' + Math.floor(10000 + Math.random() * 90000);

    db.query(
        'INSERT INTO incidencias (ticket_id, titulo, descripcion, prioridad, usuario_id, estado, imagen_inicial) VALUES (?, ?, ?, ?, ?, ?, ?)',
        [ticket_id, titulo, descripcion, prioridad, usuario_id, 'Pendiente', imagen_inicial],
        (err, result) => {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ success: true, ticket_id });
        }
    );
});

// Endpoint: Obtener comentarios
app.get('/api/ticket/:id/comentarios', (req, res) => {
    const incidenciaId = req.params.id; 
    const query = `
        SELECT c.*, u.full_name, u.rol 
        FROM comentarios c 
        JOIN usuarios u ON c.usuario_id = u.id 
        WHERE c.incidencia_id = ? 
        ORDER BY c.created_at ASC`;

    db.query(query, [incidenciaId], (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(results); 
    });
});

// Endpoint: Crear comentario
app.post('/api/comentarios', (req, res) => {
    const { incidencia_id, usuario_id, comentario, imagen } = req.body;
    db.query(
        'INSERT INTO comentarios (incidencia_id, usuario_id, comentario, imagen) VALUES (?, ?, ?, ?)',
        [incidencia_id, usuario_id, comentario, imagen],
        (err, result) => {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ success: true });
        }
    );
});

// Unificado: Obtener TODOS los tickets de la plataforma con su Técnico Asignado (Admin)
app.get('/api/admin/tickets', (req, res) => {
    const query = `
        SELECT i.*, u.full_name AS tecnico_asignado 
        FROM incidencias i 
        LEFT JOIN usuarios u ON i.asignado_a_id = u.id 
        ORDER BY i.created_at DESC`;

    db.query(query, (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(results);
    });
});

// Endpoint para que el Soporte se asigne un ticket
app.put('/api/incidencias/:id/asignar', (req, res) => {
    const { tecnico_id } = req.body;
    db.query('UPDATE incidencias SET asignado_a_id = ?, estado = "Asignado" WHERE id = ?', [tecnico_id, req.params.id], (err, result) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ success: true });
    });
});

// 7. Endpoint: Cambiar el estado de un ticket e inyectar el técnico operativo
app.post('/api/incidencias/:id/estado', (req, res) => {
    const { estado, usuario_id } = req.body; 
    const incidenciaId = req.params.id;

    db.query(
        'UPDATE incidencias SET estado = ?, asignado_a_id = ? WHERE id = ?', 
        [estado, usuario_id, incidenciaId], 
        (err, result) => {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ success: true, message: 'Estado y asignación actualizados' });
        }
    );
});

// Endpoint: Recuperar contraseña por pregunta de seguridad (Con encriptación)
app.post('/api/recuperar', async (req, res) => {
    const { username, respuesta, newPass } = req.body;

    db.query('SELECT id FROM usuarios WHERE username = ? AND respuesta_seguridad = ?', [username, respuesta], async (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        
        if (results.length > 0) {
            const hashedPassword = await bcrypt.hash(newPass, 10);
            db.query('UPDATE usuarios SET password = ? WHERE username = ?', [hashedPassword, username], (updateErr) => {
                if (updateErr) return res.status(500).json({ error: updateErr.message });
                res.json({ success: true });
            });
        } else {
            res.status(401).json({ success: false });
        }
    });
});

// Admin: Obtener todos los usuarios
app.get('/api/admin/usuarios', (req, res) => {
    db.query('SELECT id, full_name, username, email, rol FROM usuarios', (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(results);
    });
});

// Admin: Restablecer contraseña a un valor estándar encriptado
app.put('/api/admin/usuarios/:id/reset-password', async (req, res) => {
    const userId = req.params.id;
    const defaultPassword = 'Indra2026*';

    try {
        const hashedPassword = await bcrypt.hash(defaultPassword, 10);
        db.query('UPDATE usuarios SET password = ? WHERE id = ?', [hashedPassword, userId], (err, result) => {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ success: true, message: 'Contraseña restablecida exitosamente' });
        });
    } catch (e) {
        res.status(500).json({ error: "Error de encriptación" });
    }
});

// Admin: Obtener la lista de soportes
app.get('/api/admin/soportes', (req, res) => {
    db.query('SELECT id, full_name FROM usuarios WHERE rol = "Soporte"', (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(results);
    });
});

// Admin: Reasignar el técnico de una incidencia
app.put('/api/admin/incidencias/:id/reasignar', (req, res) => {
    const { nuevo_tecnico_id } = req.body;
    const incidenciaId = req.params.id;

    db.query(
        'UPDATE incidencias SET asignado_a_id = ?, estado = "Asignado" WHERE id = ?',
        [nuevo_tecnico_id, incidenciaId],
        (err, result) => {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ success: true, message: 'Ticket reasignado correctamente' });
        }
    );
});

app.listen(3000, () => console.log('Servidor corriendo de forma segura en http://localhost:3000'));