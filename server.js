// server.js
const express = require('express');
const cors = require('cors');
require('dotenv').config();

const authRoutes = require('./routes/auth');
const studentRoutes = require('./routes/students');

const app = express();

// Middlewares
app.use(cors()); // Permite que seu frontend React se comunique com este backend
app.use(express.json());

// Rotas
app.use('/api/auth', authRoutes);
app.use('/api/students', studentRoutes);

// Rota de teste
app.get('/api/health', (req, res) => {
    res.json({ message: 'Servidor está funcionando!' });
});

// O Railway usa a variável PORT para definir onde o servidor deve rodar
const PORT = process.env.PORT || 3001; 
app.listen(PORT, () => {
    console.log(`Servidor rodando na porta ${PORT}`);
});
