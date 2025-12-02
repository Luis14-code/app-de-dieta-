// routes/auth.js
const express = require('express');
const bcryptjs = require('bcryptjs');
const jwt = require('jsonwebtoken');
const pool = require('../utils/db');

const router = express.Router();

// POST /api/auth/register - Registrar novo usuário
router.post('/register', async (req, res) => {
    try {
        const { email, password, name, role } = req.body;

        // Validar entrada
        if (!email || !password || !name || !role) {
            return res.status(400).json({ message: 'Email, senha, nome e papel são obrigatórios' });
        }

        // Verificar se o usuário já existe
        const connection = await pool.getConnection();
        const [existingUser] = await connection.query('SELECT id FROM users WHERE email = ?', [email]);
        
        if (existingUser.length > 0) {
            connection.release();
            return res.status(400).json({ message: 'Usuário já existe' });
        }

        // Hash da senha
        const hashedPassword = await bcryptjs.hash(password, 10);

        // Inserir novo usuário
        const [result] = await connection.query(
            'INSERT INTO users (email, password, name, role) VALUES (?, ?, ?, ?)',
            [email, hashedPassword, name, role]
        );

        connection.release();

        res.status(201).json({ 
            message: 'Usuário registrado com sucesso',
            userId: result.insertId 
        });
    } catch (error) {
        console.error('Erro ao registrar:', error);
        res.status(500).json({ message: 'Erro ao registrar usuário' });
    }
});

// POST /api/auth/login - Fazer login
router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        // Validar entrada
        if (!email || !password) {
            return res.status(400).json({ message: 'Email e senha são obrigatórios' });
        }

        // Buscar usuário no banco
        const connection = await pool.getConnection();
        const [users] = await connection.query('SELECT id, email, password, name, role FROM users WHERE email = ?', [email]);

        if (users.length === 0) {
            connection.release();
            return res.status(401).json({ message: 'Email ou senha inválidos' });
        }

        const user = users[0];

        // Comparar senha
        const isPasswordValid = await bcryptjs.compare(password, user.password);

        if (!isPasswordValid) {
            connection.release();
            return res.status(401).json({ message: 'Email ou senha inválidos' });
        }

        // Gerar JWT
        const token = jwt.sign(
            { id: user.id, role: user.role },
            process.env.JWT_SECRET || 'sua_chave_secreta_aqui',
            { expiresIn: '24h' }
        );

        connection.release();

        res.json({ 
            message: 'Login realizado com sucesso',
            token,
            user: {
                id: user.id,
                email: user.email,
                name: user.name,
                role: user.role
            }
        });
    } catch (error) {
        console.error('Erro ao fazer login:', error);
        res.status(500).json({ message: 'Erro ao fazer login' });
    }
});

module.exports = router;
