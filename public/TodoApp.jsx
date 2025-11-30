const { useState, useEffect, useRef } = React;

const TodoApp = () => {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");

  const refSignal = useRef(null);

  const fetchTasks = async () => {
    setError("");
    setLoading(true);

    try {
      if (refSignal.current != null) {
        refSignal.current.abort();
      }

      refSignal.current = new AbortController();

      const res = await fetch("/todo/tasks", {
        signal: refSignal.current.signal,
      });

      setTasks(await res.json());
    } catch (e) {
      setError("Something happend while getting tasks");
      console.error("Erro while fetching tasks", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  const addTask = async () => {
    try {
      if (refSignal.current != null) {
        refSignal.current.abort();
      }

      refSignal.current = new AbortController();

      const res = await fetch("/todo/tasks/create", {
        method: "post",
        signal: refSignal.current.signal,
        body: JSON.stringify({ text: query, completed: false }),
        headers: {
          "Content-Type": "application/json",
        },
      });

      fetchTasks();
    } catch (e) {
      setError("Error while adding a task");
      console.error("Error while adding a task", e);
    } finally {
      setLoading(false);
      setQuery("");
    }
  };

  const toggleTask = async (id) => {
    try {
      if (refSignal.current != null) {
        refSignal.current.abort();
      }

      refSignal.current = new AbortController();

      const editedTask = tasks.find((task) => task.id === id);
      editedTask.completed = !editedTask.completed;

      const res = await fetch(`/todo/tasks/${id}/edit`, {
        method: "post",
        signal: refSignal.current.signal,
        body: JSON.stringify(editedTask),
        headers: {
          "Content-Type": "application/json",
        },
      });

      fetchTasks();
    } catch (e) {
      setError("Error while editing a task");
      console.error("Error while editing a task", e);
    } finally {
      setLoading(false);
    }
  };

  const handleInput = (event) => {
    if (!event.target.value.trim()) {
      return;
    }

    // replaceAll - Sanity
    setQuery(event.target.value);
  };

  return (
    <main>
      <form onSubmit={(e) => e.preventDefault()}>
        <input
          type="text"
          value={query}
          aria-label="Type new task"
          onChange={handleInput}
        />
        <button
          disabled={!query}
          type="button"
          aria-label="Add new task"
          onClick={addTask}
        >
          Add
        </button>
      </form>

      {tasks.length > 0 ? (
        <div aria-label="List of your tasks">
          <ul role="listbox">
            {tasks.map(({ id, text, completed }) => (
              <li
                role="option"
                key={id}
                aria-label={text}
                style={{ textDecoration: completed ? "line-through" : null }}
              >
                <input
                  id={text}
                  type="checkbox"
                  checked={completed}
                  aria-label="Complete your task"
                  onChange={() => toggleTask(id)}
                />
                <label htmlFor={text} aria-label={text}>
                  {text}
                </label>
              </li>
            ))}
          </ul>
        </div>
      ) : (
        !loading && (
          <div role="status" aria-live="polite">
            No items yet
          </div>
        )
      )}

      {loading && (
        <div role="status" aria-live="polite">
          Loading...
        </div>
      )}

      {error && <div role="alert">{error}</div>}
    </main>
  );
};

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(<TodoApp />);
