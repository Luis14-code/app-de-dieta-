// routes/students.js
const express = require('express');
const pool = require('../utils/db');
const protect = require('../middleware/auth');

const router = express.Router();

// GET /api/students - Buscar alunos (protegido)
router.get('/', protect, async (req, res) => {
    try {
        const connection = await pool.getConnection();
        const userId = req.user.id;
        const userRole = req.user.role;

        let query = 'SELECT id, name, email, age, weight, height, goal, nutritionist_id FROM students';
        let params = [];

        // Se for nutricionista, só pode ver seus próprios alunos
        if (userRole === 'nutritionist') {
            query += ' WHERE nutritionist_id = ?';
            params.push(userId);
        }

        const [students] = await connection.query(query, params);
        connection.release();

        res.json(students);
    } catch (error) {
        console.error('Erro ao buscar alunos:', error);
        res.status(500).json({ message: 'Erro ao buscar alunos' });
    }
});

// GET /api/students/:id - Buscar um aluno específico (protegido)
router.get('/:id', protect, async (req, res) => {
    try {
        const connection = await pool.getConnection();
        const studentId = req.params.id;
        const userId = req.user.id;
        const userRole = req.user.role;

        const [students] = await connection.query(
            'SELECT id, name, email, age, weight, height, goal, nutritionist_id FROM students WHERE id = ?',
            [studentId]
        );

        if (students.length === 0) {
            connection.release();
            return res.status(404).json({ message: 'Aluno não encontrado' });
        }

        const student = students[0];

        // Verificar permissão: nutricionista só pode ver seus alunos
        if (userRole === 'nutritionist' && student.nutritionist_id !== userId) {
            connection.release();
            return res.status(403).json({ message: 'Sem permissão para acessar este aluno' });
        }

        connection.release();
        res.json(student);
    } catch (error) {
        console.error('Erro ao buscar aluno:', error);
        res.status(500).json({ message: 'Erro ao buscar aluno' });
    }
});

// POST /api/students - Criar novo aluno (protegido)
router.post('/', protect, async (req, res) => {
    try {
        const { name, email, age, weight, height, goal } = req.body;
        const userId = req.user.id;
        const userRole = req.user.role;

        // Apenas nutricionistas podem criar alunos
        if (userRole !== 'nutritionist') {
            return res.status(403).json({ message: 'Apenas nutricionistas podem criar alunos' });
        }

        // Validar entrada
        if (!name || !email || !age || !weight || !height || !goal) {
            return res.status(400).json({ message: 'Todos os campos são obrigatórios' });
        }

        const connection = await pool.getConnection();

        // Inserir novo aluno
        const [result] = await connection.query(
            'INSERT INTO students (name, email, age, weight, height, goal, nutritionist_id) VALUES (?, ?, ?, ?, ?, ?, ?)',
            [name, email, age, weight, height, goal, userId]
        );

        connection.release();

        res.status(201).json({ 
            message: 'Aluno criado com sucesso',
            studentId: result.insertId 
        });
    } catch (error) {
        console.error('Erro ao criar aluno:', error);
        res.status(500).json({ message: 'Erro ao criar aluno' });
    }
});

// PUT /api/students/:id - Atualizar aluno (protegido)
router.put('/:id', protect, async (req, res) => {
    try {
        const studentId = req.params.id;
        const userId = req.user.id;
        const userRole = req.user.role;
        const { name, email, age, weight, height, goal } = req.body;

        const connection = await pool.getConnection();

        // Buscar aluno atual
        const [students] = await connection.query(
            'SELECT nutritionist_id FROM students WHERE id = ?',
            [studentId]
        );

        if (students.length === 0) {
            connection.release();
            return res.status(404).json({ message: 'Aluno não encontrado' });
        }

        const student = students[0];

        // Verificar permissão: nutricionista só pode atualizar seus alunos
        if (userRole === 'nutritionist' && student.nutritionist_id !== userId) {
            connection.release();
            return res.status(403).json({ message: 'Sem permissão para atualizar este aluno' });
        }

        // Atualizar aluno
        await connection.query(
            'UPDATE students SET name = ?, email = ?, age = ?, weight = ?, height = ?, goal = ? WHERE id = ?',
            [name, email, age, weight, height, goal, studentId]
        );

        connection.release();

        res.json({ message: 'Aluno atualizado com sucesso' });
    } catch (error) {
        console.error('Erro ao atualizar aluno:', error);
        res.status(500).json({ message: 'Erro ao atualizar aluno' });
    }
});

// DELETE /api/students/:id - Deletar aluno (protegido)
router.delete('/:id', protect, async (req, res) => {
    try {
        const studentId = req.params.id;
        const userId = req.user.id;
        const userRole = req.user.role;

        const connection = await pool.getConnection();

        // Buscar aluno atual
        const [students] = await connection.query(
            'SELECT nutritionist_id FROM students WHERE id = ?',
            [studentId]
        );

        if (students.length === 0) {
            connection.release();
            return res.status(404).json({ message: 'Aluno não encontrado' });
        }

        const student = students[0];

        // Verificar permissão: nutricionista só pode deletar seus alunos
        if (userRole === 'nutritionist' && student.nutritionist_id !== userId) {
            connection.release();
            return res.status(403).json({ message: 'Sem permissão para deletar este aluno' });
        }

        // Deletar aluno
        await connection.query('DELETE FROM students WHERE id = ?', [studentId]);

        connection.release();

        res.json({ message: 'Aluno deletado com sucesso' });
    } catch (error) {
        console.error('Erro ao deletar aluno:', error);
        res.status(500).json({ message: 'Erro ao deletar aluno' });
    }
});

module.exports = router;
