const { useState, useEffect } = React;

const TodoApp = () => {
    const [tasks, setTasks] = useState([]);
    const [inputValue, setInputValue] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    // Load tasks from server on component mount
    useEffect(() => {
        fetchTasks();
    }, []);

    // Fetch all tasks from server
    const fetchTasks = async () => {
        try {
            const response = await fetch('/todo/tasks');
            const data = await response.json();
            setTasks(data);
        } catch (error) {
            console.error('Error fetching tasks:', error);
        }
    };

    // Add a new task
    const addTask = async () => {
        if (!inputValue.trim()) return;

        setIsLoading(true);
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

            const newTask = await response.json();
            setTasks([...tasks, newTask]);
            setInputValue(''); // Reset input to original state
        } catch (error) {
            console.error('Error adding task:', error);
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

            const updatedTask = await response.json();
            setTasks(tasks.map(t => t.id === task.id ? updatedTask : t));
        } catch (error) {
            console.error('Error updating task:', error);
        }
    };

    return (
        <div>
            {/* Box logo */}
            <div style={{ textAlign: 'center', marginBottom: '20px' }}>
                <h1 style={{ 
                    fontSize: '48px', 
                    fontWeight: 'bold', 
                    color: '#0066cc',
                    fontFamily: 'sans-serif',
                    margin: '20px 0'
                }}>box</h1>
            </div>

            {/* Task input section */}
            <div style={{ marginBottom: '20px', textAlign: 'center' }}>
                <label htmlFor="task-input" style={{ marginRight: '10px' }}>Enter a task:</label>
                <input
                    id="task-input"
                    type="text"
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    onKeyPress={handleKeyPress}
                    placeholder="What do you have to do?"
                    disabled={isLoading}
                    style={{
                        padding: '5px 10px',
                        marginRight: '10px',
                        fontSize: '14px',
                        border: '1px solid #ccc',
                        borderRadius: '4px'
                    }}
                />
                <button
                    onClick={addTask}
                    disabled={isLoading || !inputValue.trim()}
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
            </div>

            {/* Task list */}
            {tasks.length > 0 && (
                <div style={{ textAlign: 'center' }}>
                    {tasks.map(task => (
                        <div key={task.id} style={{ marginBottom: '10px' }}>
                            <input
                                type="checkbox"
                                checked={task.completed || false}
                                onChange={() => toggleTask(task)}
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
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<TodoApp />);
