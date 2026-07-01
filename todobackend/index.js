const express = require('express');
const cors = require('cors');
const fs = require('fs').promises;
const { existsSync, writeFileSync } = require('fs');
const path = require('path');
const yup = require('yup');

// ==========================================
// 1. CONFIGURATION & SETUP
// ==========================================
const app = express();
const PORT = 3001;
const DB_FILE = path.join(__dirname, 'todos.json');

// Ensure the JSON database file exists synchronously ONCE at startup
if (!existsSync(DB_FILE)) {
  writeFileSync(DB_FILE, JSON.stringify([], null, 2));
}

// ==========================================
// 2. MIDDLEWARE PIPELINE
// ==========================================
app.use(cors());
app.use(express.json());

// ==========================================
// 3. NON-BLOCKING DATABASE HELPERS
// ==========================================
async function readTodos() {
  try {
    const data = await fs.readFile(DB_FILE, 'utf-8');
    return JSON.parse(data);
  } catch (err) {
    return [];
  }
}

async function writeTodos(todos) {
  await fs.writeFile(DB_FILE, JSON.stringify(todos, null, 2));
}

// ==========================================
// 4. VALIDATION SCHEMAS (Yup)
// ==========================================
const todoSchema = yup.object({
  title: yup.string().required('Title is required and cannot be empty.').trim(),
  description: yup.string().optional().default(''),
  completed: yup.boolean().required('Completed status is required.'),
});

// ==========================================
// 5. SYSTEM & HEALTH ENDPOINTS
// ==========================================
app.get('/api/health', (req, res) => {
  res.json({ 
    success: true, 
    status: 'online', 
    timestamp: new Date().toISOString() 
  });
});

// ==========================================
// 6. TODO CRUD ENDPOINTS
// ==========================================

// GET /api/todos — Get all tasks
app.get('/api/todos', async (req, res) => {
  try {
    const todos = await readTodos();
    res.json({ success: true, data: todos });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to retrieve todos.' });
  }
});

// GET /api/todos/:id — Get a single task by ID
app.get('/api/todos/:id', async (req, res) => {
  try {
    const todos = await readTodos();
    const todo = todos.find(t => t.id === req.params.id);

    if (!todo) {
      return res.status(404).json({ success: false, message: 'Todo not found.' });
    }

    res.json({ success: true, data: todo });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// POST /api/todos — Create a new task
app.post('/api/todos', async (req, res) => {
  try {
    const validated = await todoSchema.validate(req.body, { abortEarly: false, stripUnknown: true });
    const todos = await readTodos();

    const newTodo = {
      id: Date.now().toString(),
      title: validated.title,
      description: validated.description,
      completed: validated.completed,
      createdAt: new Date().toISOString(),
    };

    todos.push(newTodo);
    await writeTodos(todos);

    res.status(201).json({ success: true, data: newTodo });
  } catch (err) {
    if (err.name === 'ValidationError') {
      return res.status(400).json({ success: false, message: err.errors });
    }
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// PUT /api/todos/:id — Update an existing task
app.put('/api/todos/:id', async (req, res) => {
  try {
    const validated = await todoSchema.validate(req.body, { abortEarly: false, stripUnknown: true });
    const todos = await readTodos();
    const index = todos.findIndex(t => t.id === req.params.id);

    if (index === -1) {
      return res.status(404).json({ success: false, message: 'Todo not found.' });
    }

    todos[index] = {
      ...todos[index], // Retain original fields like createdAt
      title: validated.title,
      description: validated.description,
      completed: validated.completed,
    };

    await writeTodos(todos);
    res.json({ success: true, data: todos[index] });
  } catch (err) {
    if (err.name === 'ValidationError') {
      return res.status(400).json({ success: false, message: err.errors });
    }
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// DELETE /api/todos/:id — Delete a task
app.delete('/api/todos/:id', async (req, res) => {
  try {
    const todos = await readTodos();
    const index = todos.findIndex(t => t.id === req.params.id);

    if (index === -1) {
      return res.status(404).json({ success: false, message: 'Todo not found.' });
    }

    todos.splice(index, 1);
    await writeTodos(todos);

    res.json({ success: true, message: 'Todo deleted successfully.' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// ==========================================
// 7. START THE SERVER
// ==========================================
app.listen(PORT, () => {
  const today = new Date().toLocaleDateString('en-US', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
  });

  console.log('\n========================================================');
  console.log(' 🚀 TASKFLOW — FULL STACK ENTERPRISE DASHBOARD');
  console.log(` 📅 Date: ${today}`);
  console.log('========================================================');
  console.log(` 📡 Backend REST API:   http://localhost:${PORT}/api/todos`);
  console.log(` 🏥 Health Check:       http://localhost:${PORT}/api/health`);
  console.log(' 💻 Frontend Client:    http://localhost:5173');
  console.log('========================================================\n');
});