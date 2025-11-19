# Todo List Interview App

A simple Todo List application built with React and Express.

## Features

- Add new tasks
- Mark tasks as complete/incomplete
- Tasks persist on page refresh
- Full accessibility support
- Error handling with user feedback
- Semantic HTML structure

## Setup

1. Install dependencies:
```bash
npm install
```

2. Start the server:
```bash
npm start
```

3. Open your browser and navigate to:
```
http://localhost:3000
```

## API Endpoints

- `GET /todo/tasks` - Get all tasks
- `POST /todo/tasks/create` - Create a new task
- `POST /todo/tasks/:id/edit` - Update a task

## Project Structure

```
todolist-interview/
├── server.js          # Express backend server
├── package.json       # Dependencies
├── public/
│   ├── index.html     # Main HTML file
│   └── TodoApp.jsx    # React application
└── src/
    └── TodoApp.jsx    # Source React component
```

