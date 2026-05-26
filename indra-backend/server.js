const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

// Conexión a la base de datos
const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: 'test',
    database: 'indra_incidencias'
});

// 1. Endpoint: Login
app.post('/api/login', (req, res) => {
    const { username, password } = req.body;
    db.query('SELECT * FROM usuarios WHERE username = ? AND password = ?', [username, password], (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        if (results.length > 0) res.json({ success: true, user: results[0] });
        else res.status(401).json({ success: false, message: 'Credenciales incorrectas' });
    });
});

// 2. Endpoint: Registrar Nuevo Usuario
app.post('/api/usuarios', (req, res) => {
    const { username, full_name, email, password, phone } = req.body;
    
    db.query('SELECT * FROM usuarios WHERE username = ?', [username], (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        
        if (results.length > 0) {
            return res.status(400).json({ success: false, message: 'El nombre de usuario ya está en uso' });
        }

        db.query(
            'INSERT INTO usuarios (username, full_name, email, password, phone, rol) VALUES (?, ?, ?, ?, ?, ?)',
            [username, full_name, email, password, phone, 'Usuario'],
            (err, result) => {
                if (err) return res.status(500).json({ error: err.message });
                res.json({ success: true, message: 'Cuenta creada correctamente' });
            }
        );
    });
});

// 3. Endpoint: Actualizar Perfil
app.put('/api/usuarios/:id', (req, res) => {
    const { full_name, phone, foto, oldPassword, newPassword } = req.body;
    const userId = req.params.id;
    
    if (newPassword && newPassword.trim() !== '') {
        db.query('SELECT password FROM usuarios WHERE id = ?', [userId], (err, results) => {
            if (err) return res.status(500).json({ error: err.message });
            if (results.length === 0) return res.status(404).json({ success: false, message: 'Usuario no encontrado' });

            const passwordEnBd = results[0].password;

            if (oldPassword !== passwordEnBd) {
                return res.status(400).json({ success: false, message: 'La contraseña actual es incorrecta' });
            }

            db.query(
                'UPDATE usuarios SET full_name = ?, phone = ?, foto = ?, password = ? WHERE id = ?', 
                [full_name, phone, foto, newPassword, userId], 
                (err, result) => {
                    if (err) return res.status(500).json({ error: err.message });
                    res.json({ success: true, message: 'Perfil y contraseña actualizados' });
                }
            );
        });
    } else {
        db.query(
            'UPDATE usuarios SET full_name = ?, phone = ?, foto = ? WHERE id = ?', 
            [full_name, phone, foto, userId], 
            (err, result) => {
                if (err) return res.status(500).json({ error: err.message });
                res.json({ success: true, message: 'Perfil actualizado correctamente' });
            }
        );
    }
});

// 4. Endpoint: Listar Incidencias
app.get('/api/incidencias/:usuario_id', (req, res) => {
    db.query('SELECT * FROM incidencias WHERE usuario_id = ? ORDER BY created_at DESC', [req.params.usuario_id], (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(results);
    });
});

// 5. Endpoint: Listar Todas las Incidencias (Soporte)
app.get('/api/incidencias-todas', (req, res) => {
    db.query('SELECT * FROM incidencias ORDER BY created_at DESC', (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(results);
    });
});

// 6. Endpoint: Registrar nueva incidencia
app.post('/api/incidencias', (req, res) => {
    const { titulo, descripcion, prioridad, usuario_id } = req.body;
    const ticket_id = 'TK-' + Math.floor(10000 + Math.random() * 90000);
    
    db.query('INSERT INTO incidencias (ticket_id, titulo, descripcion, prioridad, usuario_id, estado) VALUES (?, ?, ?, ?, ?, ?)', 
    [ticket_id, titulo, descripcion, prioridad, usuario_id, 'Pendiente'], (err, result) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ success: true, ticket_id });
    });
});

// 7. Endpoint: Cambiar el estado de un ticket (Soporte)
app.put('/api/incidencias/:id/estado', (req, res) => {
    const { estado } = req.body;
    db.query('UPDATE incidencias SET estado = ? WHERE id = ?', [estado, req.params.id], (err, result) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ success: true, message: 'Estado actualizado' });
    });
});

app.listen(3000, () => console.log('Servidor corriendo en http://localhost:3000'));