const express = require('express');
const cors = require('cors');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors());
app.use(express.json());

// SQLite DB setup
const dbPath = path.resolve(__dirname, 'todos.db');
const db = new sqlite3.Database(dbPath);
db.serialize(() => {
  // Users table
  db.run(`CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE,
    password TEXT
  )`);

  // Lists table
  db.run(`CREATE TABLE IF NOT EXISTS lists (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT,
    owner_id INTEGER,
    FOREIGN KEY(owner_id) REFERENCES users(id)
  )`);

  // List access table
  db.run(`CREATE TABLE IF NOT EXISTS list_access (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    list_id INTEGER,
    user_id INTEGER,
    FOREIGN KEY(list_id) REFERENCES lists(id),
    FOREIGN KEY(user_id) REFERENCES users(id)
  )`);

  // Todos table (linked to lists)
  db.run(`CREATE TABLE IF NOT EXISTS todos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    list_id INTEGER,
    text TEXT,
    completed INTEGER,
    FOREIGN KEY(list_id) REFERENCES lists(id)
  )`);
});

// Get all todos
app.get('/api/todos', (req, res) => {
  db.all('SELECT * FROM todos', (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

// Add a new todo
app.post('/api/todos', (req, res) => {
  const { text } = req.body;
  db.run('INSERT INTO todos (text, completed) VALUES (?, ?)', [text, 0], function(err) {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ id: this.lastID, text, completed: 0 });
  });
});

// Update a todo
app.put('/api/todos/:id', (req, res) => {
  const { id } = req.params;
  const { text, completed } = req.body;
  db.run('UPDATE todos SET text = ?, completed = ? WHERE id = ?', [text, completed, id], function(err) {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ success: true });
  });
});

// Delete a todo
app.delete('/api/todos/:id', (req, res) => {
  const { id } = req.params;
  db.run('DELETE FROM todos WHERE id = ?', [id], function(err) {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ success: true });
  });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
