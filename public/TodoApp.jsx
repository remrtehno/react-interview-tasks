const { useState, useEffect } = React;

const TodoApp = () => {
    const [state, setState] = useState([])
    const [input, setInput] = useState("")
    const [error, setError] = useState(null)
    const [loading, setIsLoading] = useState()

    const fetchTasks = async () => {
        try {
            setIsLoading(true)
            const response = await fetch("/todo/tasks")
            setState(await response.json())
        } catch(e) {
            console.error("Error while fetching tasks", e)
            setError("Error while fetching tasks")
            setTimeout(() => setError(null), 5000)
        } finally {
            setIsLoading(false)
        }
    }    

    const updateTask = async (task) => {
        try {
            setIsLoading(true)
            const response = await fetch(`/todo/tasks/${task.id}/edit`, {
                method: "POST",
                body: JSON.stringify(task)
            })

            const body = await response.json()

            setState((oldState) => {
                return oldState.map(({id, ...rest}) => {
                    if (id === task.id) {
                        return task 
                    }
                    
                    return {
                        id,
                        ...rest
                    }
                }) 
            })
        } catch(e) {
            console.error("Error while updating tasks", e)
            setError("Error while updating tasks")
            setTimeout(() => setError(null), 5000)
        } finally {
            setIsLoading(false)
        }
    }

    const createTask = async (task) => {
        try {
            setIsLoading(true)
            const response = await fetch(`/todo/tasks/create`, {
                method: "POST",
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(task)
            })

            const createdTask = await response.json()

            setState((oldState) => {
                return [
                    ...oldState,
                    createdTask
                ]
            })
        } catch(e) {
            console.error("Error while adding task", e)
            setError("Error while adding task")
            setTimeout(() => setError(null), 5000)
        } finally {
            setIsLoading(false)
        }
    }

    useEffect(() => {
        fetchTasks()
    }, [])

    const handleSubmitAdd = (event) => {
        event.preventDefault()
        createTask({text: input, completed: false})
    }

    const handleToggleTask = (event, task) => {
        event.preventDefault()
        
        updateTask({
            ...task,
            completed: !task.completed
        })
    }

    const isDisabled = !input.trim()

    return (
        <main>
            <header>
                <div className="container">
                    <h1>Todo List</h1>
                </div> 
            </header>
            <section arial-label="Add new task">
                <div className="container">
                    <form action="#" handleSubmitAdd={handleSubmitAdd}>
                        <label htmlFor="task-input">Enter the title:</label>
                        <input type="text" id="task-input" name="task-name" onChange={e => setInput(e.target.value.trim())} value={input}/>
                        <button aria-label="Add new Task" type="submit" onClick={handleSubmitAdd} disabled={isDisabled}>Add</button>
                    </form>
                </div>
            </section>
            <section aria-label="List of tasks">
                <div className="container">
                    {
                        state.length > 0 && <>
                            <ol className="list-tasks">
                                {state.map((task) => {
                                        const {id, text, completed} = task

                                        return <li key={id} aria-label={text}>
                                            <input id={"task" + id} type="checkbox" checked={completed} onChange={(event) => handleToggleTask(event, task)}/>
                                            <label className="label-task" htmlFor={"task" + id}>{text}</label>
                                        </li>
                                    })
                                }
                            </ol>
                        </>
                    }
                </div>

                {error && <div role="alet" aria-live="polite">
                    {error}
                </div>}
                {loading && <div role="alet">
                    Loading
                </div>}
            </section>
        </main>
    );
};

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<TodoApp />);

