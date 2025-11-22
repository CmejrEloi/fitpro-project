const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const cors = require('cors');
const bodyParser = require('body-parser');
const crypto = require('crypto'); // Para hash de senha simples

const app = express();
const PORT = 3001;

// Middleware
app.use(cors());
app.use(bodyParser.json());

// Database Setup
const db = new sqlite3.Database('./fitness.db', (err) => {
  if (err) console.error(err.message);
  console.log('Conectado ao banco de dados SQLite.');
});

// Criação das tabelas
db.serialize(() => {
  db.run(`CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT UNIQUE,
    phone TEXT,
    password TEXT,
    active INTEGER DEFAULT 0
  )`);

  db.run(`CREATE TABLE IF NOT EXISTS profiles (
    user_id INTEGER PRIMARY KEY,
    name TEXT,
    sex TEXT,
    weight REAL,
    height REAL,
    goal TEXT,
    frequency INTEGER,
    FOREIGN KEY(user_id) REFERENCES users(id)
  )`);
});

// --- Rotas ---

// Cadastro
app.post('/register', (req, res) => {
  const { email, phone, password } = req.body;
  const hashedPassword = crypto.createHash('sha256').update(password).digest('hex');
  
  // Obs: Active setado como 1 (true) para facilitar teste local.
  // Em produção, seria 0 e aguardaria admin.
  const sql = `INSERT INTO users (email, phone, password, active) VALUES (?, ?, ?, 1)`;
  
  db.run(sql, [email, phone, hashedPassword], function(err) {
    if (err) {
      return res.status(400).json({ error: "E-mail já cadastrado ou erro de dados." });
    }
    res.json({ id: this.lastID, message: "Usuário criado com sucesso." });
  });
});

// Login
app.post('/login', (req, res) => {
  const { email, password } = req.body;
  const hashedPassword = crypto.createHash('sha256').update(password).digest('hex');
  
  const sql = `SELECT * FROM users WHERE (email = ? OR phone = ?) AND password = ?`;
  
  db.get(sql, [email, email, hashedPassword], (err, user) => {
    if (err) return res.status(500).json({ error: err.message });
    if (!user) return res.status(401).json({ error: "Credenciais inválidas." });
    if (!user.active) return res.status(403).json({ error: "Conta inativa." });

    // Buscar perfil se existir
    db.get(`SELECT * FROM profiles WHERE user_id = ?`, [user.id], (err, profile) => {
      res.json({ ...user, profile: profile || null });
    });
  });
});

// Salvar/Atualizar Perfil
app.post('/profile', (req, res) => {
  const { userId, name, sex, weight, height, goal, frequency } = req.body;
  
  const sql = `INSERT OR REPLACE INTO profiles (user_id, name, sex, weight, height, goal, frequency) 
               VALUES (?, ?, ?, ?, ?, ?, ?)`;
               
  db.run(sql, [userId, name, sex, weight, height, goal, frequency], function(err) {
    if (err) return res.status(500).json({ error: err.message });
    
    // Retornar usuário completo atualizado
    db.get(`SELECT * FROM users WHERE id = ?`, [userId], (err, user) => {
        db.get(`SELECT * FROM profiles WHERE user_id = ?`, [userId], (err, profile) => {
            res.json({ ...user, profile });
        });
    });
  });
});

app.listen(PORT, () => {
  console.log(`Servidor rodando em http://localhost:${PORT}`);
});