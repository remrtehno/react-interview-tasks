const { useState, useEffect } = React;

const TodoApp = () => {
    const [tasks, setTasks] = useState([]);
    const [inputValue, setInputValue] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState(null);

    // Load tasks from server on component mount
    useEffect(() => {
        fetchTasks();
    }, []);

    // Fetch all tasks from server
    const fetchTasks = async () => {
        try {
            setError(null);
            const response = await fetch('/todo/tasks');
            
            if (!response.ok) {
                throw new Error(`Failed to fetch tasks: ${response.status} ${response.statusText}`);
            }
            
            const data = await response.json();
            setTasks(data);
        } catch (error) {
            console.error('Error fetching tasks:', error);
            setError('Failed to load tasks. Please refresh the page.');
        }
    };

    // Add a new task
    const addTask = async () => {
        if (!inputValue.trim()) return;

        setIsLoading(true);
        setError(null);
        try {
            const response = await fetch('/todo/tasks/create', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    text: inputValue.trim(),
                    completed: false
                })
            });

            if (!response.ok) {
                throw new Error(`Failed to create task: ${response.status} ${response.statusText}`);
            }

            const newTask = await response.json();
            setTasks([...tasks, newTask]);
            setInputValue(''); // Reset input to original state
        } catch (error) {
            console.error('Error adding task:', error);
            setError('Failed to add task. Please try again.');
        } finally {
            setIsLoading(false);
        }
    };

    // Handle Enter key press
    const handleKeyPress = (e) => {
        if (e.key === 'Enter' && !isLoading) {
            addTask();
        }
    };

    // Toggle task completion
    const toggleTask = async (task) => {
        try {
            setError(null);
            const response = await fetch(`/todo/tasks/${task.id}/edit`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    ...task,
                    completed: !task.completed
                })
            });

            if (!response.ok) {
                throw new Error(`Failed to update task: ${response.status} ${response.statusText}`);
            }

            const updatedTask = await response.json();
            setTasks(tasks.map(t => t.id === task.id ? updatedTask : t));
        } catch (error) {
            console.error('Error updating task:', error);
            setError('Failed to update task. Please try again.');
            // Revert the checkbox state on error
            setTasks(tasks.map(t => t.id === task.id ? { ...t, completed: task.completed } : t));
        }
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        addTask();
    };

    return (
        <main>
            {/* Box logo */}
            <header style={{ textAlign: 'center', marginBottom: '20px' }}>
                <h1 style={{ 
                    fontSize: '48px', 
                    fontWeight: 'bold', 
                    color: '#0066cc',
                    fontFamily: 'sans-serif',
                    margin: '20px 0'
                }}>box</h1>
            </header>

            {/* Error message */}
            {error && (
                <div 
                    id="error-message"
                    role="alert" 
                    aria-live="polite"
                    style={{
                        textAlign: 'center',
                        color: 'red',
                        marginBottom: '10px',
                        padding: '10px',
                        backgroundColor: '#ffe6e6',
                        borderRadius: '4px'
                    }}
                >
                    {error}
                </div>
            )}

            {/* Task input section */}
            <section aria-label="Add new task">
                <form onSubmit={handleSubmit} style={{ marginBottom: '20px', textAlign: 'center' }}>
                    <label htmlFor="task-input" style={{ marginRight: '10px' }}>
                        Enter a task:
                    </label>
                    <input
                        id="task-input"
                        type="text"
                        value={inputValue}
                        onChange={(e) => setInputValue(e.target.value)}
                        onKeyPress={handleKeyPress}
                        placeholder="What do you have to do?"
                        disabled={isLoading}
                        aria-describedby={error ? "error-message" : undefined}
                        style={{
                            padding: '5px 10px',
                            marginRight: '10px',
                            fontSize: '14px',
                            border: '1px solid #ccc',
                            borderRadius: '4px'
                        }}
                    />
                    <button
                        type="submit"
                        disabled={isLoading || !inputValue.trim()}
                        aria-label="Add new task"
                        style={{
                            padding: '5px 15px',
                            fontSize: '14px',
                            backgroundColor: '#0066cc',
                            color: 'white',
                            border: 'none',
                            borderRadius: '4px',
                            cursor: isLoading || !inputValue.trim() ? 'not-allowed' : 'pointer'
                        }}
                    >
                        Add
                    </button>
                </form>
            </section>

            {/* Task list */}
            {tasks.length > 0 && (
                <section aria-label="Task list">
                    <ul style={{ listStyle: 'none', padding: 0, textAlign: 'center' }}>
                        {tasks.map(task => (
                            <li key={task.id} style={{ marginBottom: '10px' }}>
                                <label 
                                    htmlFor={`task-${task.id}`}
                                    style={{
                                        display: 'inline-flex',
                                        alignItems: 'center',
                                        cursor: 'pointer'
                                    }}
                                >
                                    <input
                                        id={`task-${task.id}`}
                                        type="checkbox"
                                        checked={task.completed || false}
                                        onChange={() => toggleTask(task)}
                                        aria-label={`Mark "${task.text}" as ${task.completed ? 'incomplete' : 'complete'}`}
                                        style={{ marginRight: '10px' }}
                                    />
                                    <span
                                        style={{
                                            color: task.completed ? 'gray' : 'black',
                                            textDecoration: task.completed ? 'line-through' : 'none'
                                        }}
                                    >
                                        {task.text}
                                    </span>
                                </label>
                            </li>
                        ))}
                    </ul>
                </section>
            )}
        </main>
    );
};

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<TodoApp />);

