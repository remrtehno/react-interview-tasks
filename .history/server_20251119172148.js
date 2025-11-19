const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(express.static('public'));

// In-memory storage for tasks
let tasks = [];
let nextId = 1;

// GET /todo/tasks - Get all tasks
app.get('/todo/tasks', (req, res) => {
    res.json(tasks);
});

// POST /todo/tasks/create - Create a new task
app.post('/todo/tasks/create', (req, res) => {
    const task = {
        id: nextId++,
        text: req.body.text || '',
        completed: req.body.completed || false
    };
    
    tasks.push(task);
    res.json(task);
});

// POST /todo/tasks/:id/edit - Update a task
app.post('/todo/tasks/:id/edit', (req, res) => {
    const taskId = parseInt(req.params.id);
    const taskIndex = tasks.findIndex(t => t.id === taskId);
    
    if (taskIndex === -1) {
        return res.status(404).json({ error: 'Task not found' });
    }
    
    // Update task with new data
    tasks[taskIndex] = {
        ...tasks[taskIndex],
        ...req.body,
        id: taskId // Ensure ID doesn't change
    };
    
    res.json(tasks[taskIndex]);
});

// Serve the HTML file
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});

