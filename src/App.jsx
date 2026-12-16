import { useCallback, useEffect, useMemo, useState } from 'react';

const API_BASE = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000').replace(/\/$/, '');

function Icon({ name }) {
  const paths = {
    grid: <><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></>,
    check: <><path d="m5 12 4 4L19 6"/></>,
    clock: <><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></>,
    plus: <><path d="M12 5v14M5 12h14"/></>,
    search: <><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></>,
    refresh: <><path d="M20 7v5h-5M4 17v-5h5"/><path d="M5.6 9A7 7 0 0 1 18 6l2 6M4 12l2 6a7 7 0 0 0 12.4-3"/></>,
    trash: <><path d="M3 6h18M8 6V4h8v2m3 0-1 14H6L5 6m4 4v6m6-6v6"/></>,
    spark: <><path d="m12 3 1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3Z"/><path d="m19 16 .8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8L19 16Z"/></>
  };
  return <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">{paths[name] || paths.grid}</svg>;
}

export default function App() {
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState('');
  const [hostname, setHostname] = useState('Connecting…');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [editTitle, setEditTitle] = useState('');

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
      setTasks(Array.isArray(data.tasks) ? data.tasks : []);
    } catch (err) { setError(err.message); }
  }, [request]);

  useEffect(() => { loadTasks(); }, [loadTasks]);

  const completed = tasks.filter(task => task.completed).length;
  const pending = tasks.length - completed;
  const progress = tasks.length ? Math.round((completed / tasks.length) * 100) : 0;
  const visibleTasks = useMemo(() => tasks.filter(task => {
    const matchesFilter = filter === 'all' || (filter === 'active' ? !task.completed : task.completed);
    return matchesFilter && task.title.toLowerCase().includes(search.toLowerCase());
  }), [tasks, filter, search]);

  async function addTask(event) {
    event.preventDefault();
    if (!title.trim()) return;
    setBusy(true);
    try {
      await request('/api/tasks', { method: 'POST', body: JSON.stringify({ title: title.trim() }) });
      setTitle('');
      await loadTasks();
    } catch (err) { setError(err.message); }
    finally { setBusy(false); }
  }

  async function toggleTask(task) {
    try {
      await request(`/api/tasks/${task.id}`, { method: 'PATCH', body: JSON.stringify({ completed: !task.completed }) });
      await loadTasks();
    } catch (err) { setError(err.message); }
  }

  function startEdit(task) { setEditingId(task.id); setEditTitle(task.title); }

  async function saveEdit(id) {
    if (!editTitle.trim()) { setError('Task title cannot be empty'); return; }
    try {
      await request(`/api/tasks/${id}`, { method: 'PATCH', body: JSON.stringify({ title: editTitle.trim() }) });
      setEditingId(null);
      setEditTitle('');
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
    <div className="app-shell">
      <aside className="sidebar">
        <a className="brand" href="#" aria-label="TaskHub home"><span className="brand-mark"><Icon name="spark"/></span><span>task<span>hub</span></span></a>
        <div className="side-label">WORKSPACE</div>
        <nav className="side-nav" aria-label="Main navigation">
          <a className="nav-link active" href="#dashboard"><Icon name="grid"/> Overview</a>
          <button className={filter === 'active' ? 'nav-link active' : 'nav-link'} onClick={() => setFilter('active')}><Icon name="clock"/> My tasks <span className="nav-count">{pending}</span></button>
          <button className={filter === 'completed' ? 'nav-link active' : 'nav-link'} onClick={() => setFilter('completed')}><Icon name="check"/> Completed</button>
        </nav>
        <div className="sidebar-bottom">
          <div className="upgrade-card"><div className="upgrade-icon"><Icon name="spark"/></div><strong>Make today count.</strong><p>Small steps lead to big progress.</p><div className="mini-progress"><span style={{width: progress + '%'}}/></div><small>{progress}% of tasks completed</small></div>
          <div className="profile"><div className="avatar">T</div><div><strong>TaskHub Member</strong><small>Personal workspace</small></div><span className="online-dot"/></div>
        </div>
      </aside>

      <main className="main-content" id="dashboard">
        <header className="topbar"><div className="breadcrumb">Workspace <span>/</span> <strong>Overview</strong></div><div className="topbar-right"><span className="today-label">{new Date().toLocaleDateString(undefined,{weekday:'short',month:'short',day:'numeric'})}</span><div className="top-avatar">T</div></div></header>
        <section className="welcome-row"><div><div className="eyebrow"><span className="eyebrow-dot"/> YOUR PRODUCTIVITY SPACE</div><h1>Good things happen<br className="mobile-break"/> when you <em>get things done.</em></h1><p className="welcome-copy">A little progress each day adds up to big results. Let’s make it happen.</p></div><div className="welcome-art"><div className="art-orbit orbit-one"/><div className="art-orbit orbit-two"/><div className="art-center"><Icon name="spark"/></div><span className="art-star star-one">✦</span><span className="art-star star-two">✧</span></div></section>

        {error && <div className="error-banner" role="alert">{error}<button onClick={() => setError('')} aria-label="Dismiss error">×</button></div>}

        <section className="stats-grid" aria-label="Task statistics">
          <article className="stat-card"><div className="stat-top"><span>Total tasks</span><span className="stat-icon lavender"><Icon name="grid"/></span></div><div className="stat-value">{tasks.length}</div><div className="stat-foot">All your tasks in one place</div></article>
          <article className="stat-card"><div className="stat-top"><span>In progress</span><span className="stat-icon peach"><Icon name="clock"/></span></div><div className="stat-value">{pending}</div><div className="stat-foot">Ready for your attention</div></article>
          <article className="stat-card"><div className="stat-top"><span>Completed</span><span className="stat-icon mint"><Icon name="check"/></span></div><div className="stat-value">{completed}</div><div className="stat-foot">You’re making progress!</div></article>
          <article className="stat-card progress-stat"><div className="stat-top"><span>Completion rate</span><span className="stat-icon blue"><Icon name="spark"/></span></div><div className="stat-value">{progress}<small>%</small></div><div className="progress-track"><span style={{width: progress + '%'}}/></div><div className="stat-foot">Keep the momentum going</div></article>
        </section>

        <section className="tasks-panel">
          <div className="panel-heading"><div><div className="eyebrow">STAY ON TRACK</div><h2>Your tasks <span className="task-total">{tasks.length}</span></h2><p>Capture it, complete it, celebrate it.</p></div><button className="refresh-button" onClick={loadTasks} type="button"><Icon name="refresh"/> Refresh</button></div>
          <form className="create-task" onSubmit={addTask}><span className="create-plus"><Icon name="plus"/></span><input value={title} onChange={event => setTitle(event.target.value)} placeholder="What needs to get done today?" aria-label="New task"/><button type="submit" disabled={busy || !title.trim()}><Icon name="plus"/> Add task</button></form>
          <div className="task-toolbar"><div className="filter-tabs" role="group" aria-label="Filter tasks"><button className={filter==='all'?'selected':''} onClick={()=>setFilter('all')} type="button">All tasks</button><button className={filter==='active'?'selected':''} onClick={()=>setFilter('active')} type="button">In progress</button><button className={filter==='completed'?'selected':''} onClick={()=>setFilter('completed')} type="button">Completed</button></div><label className="search-box"><Icon name="search"/><input value={search} onChange={event=>setSearch(event.target.value)} placeholder="Search tasks..." aria-label="Search tasks"/></label></div>
          {visibleTasks.length ? <ul className="task-list">{visibleTasks.map(task=><li className={task.completed?'task-row is-complete':'task-row'} key={task.id}><button className={task.completed?'task-check checked':'task-check'} onClick={()=>toggleTask(task)} type="button" aria-label={task.completed?'Mark as in progress':'Mark as completed'}>{task.completed && <Icon name="check"/>}</button><div className="task-main">{editingId===task.id ? <input className="edit-task-input" value={editTitle} onChange={event=>setEditTitle(event.target.value)} aria-label="Edit task title" onKeyDown={event=>{if(event.key==='Enter')saveEdit(task.id);if(event.key==='Escape')setEditingId(null);}} autoFocus/> : <span className="task-title">{task.title}</span>}<span className="task-subtitle">{task.completed?'Completed':'In progress'}</span></div><span className={task.completed?'status-pill done':'status-pill active-status'}><i/>{task.completed?'Done':'In progress'}</span>{editingId===task.id ? <><button className="edit-action save-edit" onClick={()=>saveEdit(task.id)} type="button">Save</button><button className="edit-action cancel-edit" onClick={()=>setEditingId(null)} type="button">Cancel</button></> : <button className="edit-action" onClick={()=>startEdit(task)} type="button" aria-label={`Edit ${task.title}`}>Edit</button>}<button className="delete-button" onClick={()=>deleteTask(task.id)} type="button" aria-label={`Delete ${task.title}`}><Icon name="trash"/></button></li>)}</ul> : <div className="empty-state"><div className="empty-icon"><Icon name="check"/></div><strong>{search?'No matching tasks':filter==='completed'?'Nothing completed yet':'Your space is clear'}</strong><p>{search?'Try another search term.':'Add a task above and take the first step.'}</p></div>}
          <div className="list-footer"><span>Showing <strong>{visibleTasks.length}</strong> of <strong>{tasks.length}</strong> tasks</span><span className="sync-status"><i/> Live API connection</span></div>
        </section>
        <footer className="app-footer"><span>Made for focused days. <b>♥</b></span><span>Latest API instance: <strong>{hostname}</strong></span></footer>
      </main>
    </div>
  );
}
