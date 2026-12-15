import { useCallback, useEffect, useState } from 'react';

const API_BASE = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000').replace(/\/$/, '');

export default function App() {
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState('');
  const [hostname, setHostname] = useState('Not connected');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const request = useCallback(async (path, options = {}) => {
    const response = await fetch(`${API_BASE}${path}`, {
      ...options,
      headers: { 'Content-Type': 'application/json', ...(options.headers || {}) }
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.error || `Request failed (${response.status})`);
    if (data.hostname) setHostname(data.hostname);
    return data;
  }, []);

  const loadTasks = useCallback(async () => {
    try {
      setError('');
      const data = await request('/api/tasks');
      setTasks(data.tasks || []);
    } catch (err) {
      setError(err.message);
    }
  }, [request]);

  useEffect(() => { loadTasks(); }, [loadTasks]);

  async function addTask(event) {
    event.preventDefault();
    if (!title.trim()) return;
    setBusy(true);
    try {
      await request('/api/tasks', {
        method: 'POST',
        body: JSON.stringify({ title: title.trim() })
      });
      setTitle('');
      await loadTasks();
    } catch (err) { setError(err.message); }
    finally { setBusy(false); }
  }

  async function toggleTask(task) {
    try {
      await request(`/api/tasks/${task.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ completed: !task.completed })
      });
      await loadTasks();
    } catch (err) { setError(err.message); }
  }

  async function deleteTask(id) {
    try {
      await request(`/api/tasks/${id}`, { method: 'DELETE' });
      await loadTasks();
    } catch (err) { setError(err.message); }
  }

  return (
    <main className="page">
      <section className="panel">
        <div className="eyebrow">SIMPLE TASK MANAGER</div>
        <h1>TaskHub</h1>
        <p className="subtitle">Keep your work organised, one task at a time.</p>

        <form className="add-form" onSubmit={addTask}>
          <input
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="What do you need to do?"
            aria-label="New task"
          />
          <button disabled={busy || !title.trim()} type="submit">Add task</button>
        </form>

        {error && <div className="error" role="alert">{error}</div>}

        <div className="list-heading">
          <h2>Your tasks</h2>
          <span>{tasks.length} total</span>
        </div>

        {tasks.length === 0 ? (
          <p className="empty">No tasks yet. Add your first task above.</p>
        ) : (
          <ul className="tasks">
            {tasks.map((task) => (
              <li className={task.completed ? 'task completed' : 'task'} key={task.id}>
                <label>
                  <input
                    type="checkbox"
                    checked={task.completed}
                    onChange={() => toggleTask(task)}
                  />
                  <span>{task.title}</span>
                </label>
                <button className="delete" onClick={() => deleteTask(task.id)} type="button">
                  Delete
                </button>
              </li>
            ))}
          </ul>
        )}

        <footer>
          <span>Latest API instance: <strong>{hostname}</strong></span>
          <button className="refresh" onClick={loadTasks} type="button">Refresh</button>
        </footer>
      </section>
    </main>
  );
}
