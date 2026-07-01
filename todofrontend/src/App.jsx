import { useEffect, useState, useRef } from 'react';
import axios from 'axios';

/* ─── Move Style Configurations to the Top (Fixes Initialization Bug) ─── */
const inputStyle = {
  width: '100%', padding: '11px 14px',
  background: 'rgb(255, 255, 255)', border: '1px solid #ffffff',
  borderRadius: 10, color: '#2D3319', fontSize: 14,
  fontFamily: "'Plus Jakarta Sans', system-ui, sans-serif",
  fontWeight: 500,
};

const btnBase = {
  padding: '11px 20px', borderRadius: 10, border: 'none',
  cursor: 'pointer', fontWeight: 700, fontSize: 14,
  fontFamily: "'Plus Jakarta Sans', system-ui, sans-serif",
};

const btnSmall = {
  ...btnBase,
  padding: '8px 14px', fontSize: 13,
  display: 'flex', alignItems: 'center', gap: 6,
};

const iconBtn = {
  width: 32, height: 32, borderRadius: 8, border: 'none',
  cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
  color: '#fff',
};

/* ─── Inlined Axios Client Config ─── */
const API_URL = 'http://localhost:3001/api';
const axiosClient = axios.create({
  baseURL: API_URL,
  headers: { 'Content-Type': 'application/json' }
});

/* ─── Inlined Todo Service Layer ─── */
const getAllTodos = () => axiosClient.get('/todos');
const createTodo = (data) => axiosClient.post('/todos', data);
const updateTodo = (id, data) => axiosClient.put(`/todos/${id}`, data);
const deleteTodo = (id) => axiosClient.delete(`/todos/${id}`);

/* ─── Google Font injected at runtime ─── */
if (!document.getElementById('taskflow-font')) {
  const fontLink = document.createElement('link');
  fontLink.id = 'taskflow-font';
  fontLink.href = 'https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap';
  fontLink.rel  = 'stylesheet';
  document.head.appendChild(fontLink);
}

/* ─── Global styles injected once ─── */
if (!document.getElementById('taskflow-global-styles')) {
  const globalCSS = `
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: 'Plus Jakarta Sans', system-ui, sans-serif;
      background: linear-gradient(180deg, #4D7C0F 0%, #A8E063 45%, #FEF9C3 100%);
      color: #2D3319;
      min-height: 100vh;
    }
    ::selection { background: #A8E063; color: #2D3319; }
    ::-webkit-scrollbar { width: 6px; }
    ::-webkit-scrollbar-track { background: transparent; }
    ::-webkit-scrollbar-thumb { background: #D9E89A; border-radius: 99px; }
    input:focus { outline: none; box-shadow: 0 0 0 3px rgba(132,204,22,0.25); border-color: #84CC16 !important; }
    button:focus-visible { outline: 2px solid #84CC16; outline-offset: 2px; }
    @keyframes fadeUp { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: translateY(0); } }
    @keyframes pulse { 0%,100% { box-shadow: 0 0 0 0 rgba(132,204,22,0.4); } 50% { box-shadow: 0 0 0 8px rgba(132,204,22,0); } }
    @keyframes spin { to { transform: rotate(360deg); } }
    @keyframes dotPulse { 0%,100% { opacity: 1; } 50% { opacity: 0.35; } }
    .todo-card { animation: fadeUp 0.35s cubic-bezier(0.16,1,0.3,1) both; }
    .progress-fill { transition: width 0.6s cubic-bezier(0.34, 1.56, 0.64, 1); }
    .status-dot { animation: dotPulse 2s ease-in-out infinite; }
    .btn-primary:hover  { background: linear-gradient(135deg,#FACC15,#65A30D) !important; transform: translateY(-1px); box-shadow: 0 6px 16px rgba(101,163,13,0.35); }
    .btn-toggle:hover   { background: #65A30D !important; transform: translateY(-1px); }
    .btn-undo:hover     { background: #A8A29E !important; transform: translateY(-1px); }
    .btn-edit:hover     { background: #CA8A04 !important; transform: translateY(-1px); }
    .btn-delete:hover   { background: #DC2626 !important; transform: translateY(-1px); }
    .btn-save:hover     { background: linear-gradient(135deg,#FACC15,#65A30D) !important; transform: translateY(-1px); }
    .btn-cancel:hover   { background: #A8A29E !important; transform: translateY(-1px); }
    .filter-pill:hover  { border-color: #84CC16 !important; }
    .todo-card:hover    { box-shadow: 0 6px 20px rgba(132,204,22,0.14) !important; transform: translateY(-1px); }
    button { transition: background 0.15s ease, transform 0.15s ease, box-shadow 0.15s ease; }
    .todo-card { transition: box-shadow 0.2s ease, transform 0.2s ease; }
    @media (max-width: 640px) { .todo-item { flex-direction: column !important; } }
    @media (prefers-reduced-motion: reduce) { *, .todo-card, .progress-fill, .status-dot { animation: none !important; transition: none !important; } }
  `;
  const styleTag = document.createElement('style');
  styleTag.id = 'taskflow-global-styles';
  styleTag.textContent = globalCSS;
  document.head.appendChild(styleTag);
}

/* ─── Icons ─── */
const IconPlus    = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>;
const IconCheck   = () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>;
const IconEdit    = () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>;
const IconTrash   = () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4h6v2"/></svg>;
const IconSave    = () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/></svg>;
const IconX       = () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>;
const IconSpinner = () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#84CC16" strokeWidth="2.5" strokeLinecap="round" style={{animation:'spin 0.8s linear infinite'}}><path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83"/></svg>;

function Checkbox({ checked, onChange }) {
  return (
    <button
      onClick={onChange}
      type="button"
      aria-label={checked ? 'Mark incomplete' : 'Mark complete'}
      style={{
        width: 22, height: 22, borderRadius: 6, border: checked ? 'none' : '2px solid #BBF246',
        background: checked ? 'linear-gradient(135deg,#FDE047,#65A30D)' : 'transparent', cursor: 'pointer',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        flexShrink: 0, marginTop: 2, color: '#fff',
        animation: checked ? 'pulse 0.4s ease' : 'none',
      }}
    >
      {checked && <IconCheck />}
    </button>
  );
}

function ServerStatus({ status }) {
  const cfg = {
    checking: { label: 'Checking…', color: '#CA8A04', bg: '#FEF9C3', dot: '#EAB308' },
    online:   { label: 'Server online', color: '#3F6212', bg: '#ECFCCB', dot: '#65A30D' },
    offline:  { label: 'Server offline', color: '#991B1B', bg: '#FEF2F2', dot: '#DC2626' },
  }[status] || { label: 'Checking…', color: '#CA8A04', bg: '#FEF9C3', dot: '#EAB308' };

  return (
    <div style={{
      display: 'inline-flex', alignItems: 'center', gap: 7,
      background: cfg.bg, color: cfg.color, padding: '5px 12px',
      borderRadius: 99, fontSize: 12, fontWeight: 700,
    }}>
      <span className="status-dot" style={{ width: 7, height: 7, borderRadius: '50%', background: cfg.dot }} />
      {cfg.label}
    </div>
  );
}

export default function App() {
  const [todos,      setTodos]      = useState([]);
  const [loading,    setLoading]    = useState(true);
  const [error,      setError]      = useState('');
  const [filter,     setFilter]     = useState('all');
  const [serverStatus, setServerStatus] = useState('checking');

  const [newTitle,   setNewTitle]   = useState('');
  const [newDesc,    setNewDesc]    = useState('');
  const [formError,  setFormError]  = useState('');
  const [adding,     setAdding]     = useState(false);

  const [editingId,  setEditingId]  = useState(null);
  const [editTitle,  setEditTitle]  = useState('');
  const [editDesc,   setEditDesc]   = useState('');
  const [editError,  setEditError]  = useState('');

  const pollRef = useRef(null);

  useEffect(() => {
    checkServer();
    fetchTodos();
    pollRef.current = setInterval(checkServer, 15000);
    return () => clearInterval(pollRef.current);
  }, []);

  async function checkServer() {
    try {
      await axiosClient.get('/health', { timeout: 4000 });
      setServerStatus('online');
    } catch {
      setServerStatus('offline');
    }
  }

  async function fetchTodos() {
    try {
      setLoading(true);
      setError('');
      const res = await getAllTodos();
      setTodos(res.data.data);
      setServerStatus('online');
    } catch {
      setError('Cannot reach the server. Make sure your backend is running on port 3001.');
      setServerStatus('offline');
    } finally {
      setLoading(false);
    }
  }

  async function handleAdd(e) {
    e.preventDefault();
    setFormError('');
    if (!newTitle.trim()) { setFormError('Title is required.'); return; }
    try {
      setAdding(true);
      await createTodo({ title: newTitle.trim(), description: newDesc.trim(), completed: false });
      setNewTitle(''); setNewDesc('');
      fetchTodos();
    } catch (err) {
      const msg = err.response?.data?.message;
      setFormError(Array.isArray(msg) ? msg.join(', ') : msg || 'Failed to add task.');
    } finally { setAdding(false); }
  }

  async function handleDelete(id) {
    if (!window.confirm('Delete this task permanently?')) return;
    try { await deleteTodo(id); fetchTodos(); }
    catch { setError('Failed to delete task.'); }
  }

  async function handleToggle(todo) {
    try {
      await updateTodo(todo.id, { title: todo.title, description: todo.description, completed: !todo.completed });
      fetchTodos();
    } catch { setError('Failed to update task.'); }
  }

  function startEdit(todo) {
    setEditingId(todo.id); setEditTitle(todo.title);
    setEditDesc(todo.description); setEditError('');
  }

  async function handleEditSave(id) {
    setEditError('');
    if (!editTitle.trim()) { setEditError('Title is required.'); return; }
    try {
      await updateTodo(id, {
        title: editTitle.trim(), description: editDesc.trim(),
        completed: todos.find(t => t.id === id).completed,
      });
      setEditingId(null); fetchTodos();
    } catch (err) {
      const msg = err.response?.data?.message;
      setEditError(Array.isArray(msg) ? msg.join(', ') : msg || 'Failed to save.');
    }
  }

  const total     = todos.length;
  const doneCount = todos.filter(t => t.completed).length;
  const pct       = total === 0 ? 0 : Math.round((doneCount / total) * 100);

  const visible = todos.filter(t =>
    filter === 'all'    ? true :
    filter === 'active' ? !t.completed :
    t.completed
  );

  return (
    <div style={{ minHeight: '100vh', padding: '48px 16px 80px', fontFamily: "'Plus Jakarta Sans', system-ui, sans-serif" }}>
      <div style={{ maxWidth: 680, margin: '0 auto' }}>

        {/* Header */}
        <div style={{ marginBottom: 40, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 12 }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 6 }}>
              <div style={{
                width: 38, height: 38, borderRadius: 11,
                background: 'linear-gradient(135deg,#FDE047,#A8E063)',
                display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18,
                boxShadow: '0 4px 14px rgba(132,204,22,0.35)',
              }}>✦</div>
              <span style={{ fontSize: 13, fontWeight: 700, letterSpacing: '0.12em', color: '#65A30D', textTransform: 'uppercase' }}>
                Taskflow
              </span>
            </div>
            <h1 style={{ fontSize: 'clamp(1.8rem, 5vw, 2.6rem)', fontWeight: 800, letterSpacing: '-0.02em', lineHeight: 1.1, color: '#2D3319', marginBottom: 8 }}>
              Your Tasks
            </h1>
            <p style={{ color: '#71803D', fontSize: 15 }}>
              {total === 0 ? 'No tasks yet — add your first one below.' :
               doneCount === total ? '🎉 All tasks complete. Outstanding work.' :
               `${doneCount} of ${total} tasks completed.`}
            </p>
          </div>
          <ServerStatus status={serverStatus} />
        </div>

        {/* Progress Bar */}
        {total > 0 && (
          <div style={{ marginBottom: 36 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
              <span style={{ fontSize: 12, fontWeight: 600, color: '#71803D', letterSpacing: '0.08em', textTransform: 'uppercase' }}>Progress</span>
              <span style={{ fontSize: 13, fontWeight: 700, color: doneCount === total ? '#65A30D' : '#CA8A04' }}>{pct}%</span>
            </div>
            <div style={{ height: 6, borderRadius: 99, background: '#EAF0C4', overflow: 'hidden' }}>
              <div
                className="progress-fill"
                style={{
                  height: '100%', borderRadius: 99,
                  width: `${pct}%`,
                  background: doneCount === total
                    ? 'linear-gradient(90deg, #FDE047, #65A30D)'
                    : 'linear-gradient(90deg, #FDE047, #84CC16)',
                }}
              />
            </div>
          </div>
        )}

        {/* Global Error Notice */}
        {error && (
          <div style={{ background: '#FEF2F2', border: '1px solid #FCA5A5', borderRadius: 10, padding: '12px 16px', marginBottom: 24, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ color: '#DC2626', fontSize: 14 }}>{error}</span>
            <button onClick={() => setError('')} style={{ background: 'none', border: 'none', color: '#A8A29E', cursor: 'pointer' }}><IconX /></button>
          </div>
        )}

        {/* Add Task Input Form */}
        <div style={{ background: '#FFFFFF', borderRadius: 16, padding: '24px', marginBottom: 28, border: '1px solid #E5EFC1', boxShadow: '0 2px 16px rgba(132,204,22,0.10)' }}>
          <h2 style={{ fontSize: 14, fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: '#71803D', marginBottom: 16 }}>
            New Task
          </h2>
          <form onSubmit={handleAdd} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <input
              type="text"
              placeholder="What needs to be done?"
              value={newTitle}
              onChange={e => setNewTitle(e.target.value)}
              style={inputStyle}
            />
            <input
              type="text"
              placeholder="Add a note (optional)"
              value={newDesc}
              onChange={e => setNewDesc(e.target.value)}
              style={{ ...inputStyle, color: '#71803D' }}
            />
            {formError && <p style={{ color: '#DC2626', fontSize: 13, paddingLeft: 2 }}>{formError}</p>}
            <button
              className="btn-primary"
              type="submit"
              disabled={adding}
              style={{
                ...btnBase,
                background: 'linear-gradient(135deg,#FDE047,#65A30D)', color: '#fff',
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                marginTop: 4, boxShadow: '0 4px 12px rgba(101,163,13,0.25)',
              }}
            >
              {adding ? <IconSpinner /> : <><IconPlus /> Add Task</>}
            </button>
          </form>
        </div>

        {/* Filter Selection Tabs */}
        {total > 0 && (
          <div style={{ display: 'flex', gap: 6, marginBottom: 16 }}>
            {['all', 'active', 'done'].map(f => (
              <button
                key={f}
                className="filter-pill"
                type="button"
                onClick={() => setFilter(f)}
                style={{
                  padding: '6px 16px', borderRadius: 99, cursor: 'pointer',
                  fontSize: 13, fontWeight: 600, fontFamily: 'inherit',
                  background: filter === f ? 'linear-gradient(135deg,#FDE047,#65A30D)' : '#FFFFFF',
                  color: filter === f ? '#fff' : '#71803D',
                  border: filter === f ? 'none' : '1px solid #E5EFC1',
                  textTransform: 'capitalize',
                }}
              >
                {f === 'all' ? `All (${total})` : f === 'active' ? `Active (${total - doneCount})` : `Done (${doneCount})`}
              </button>
            ))}
          </div>
        )}

        {/* Task Entry Dynamic Rendering */}
        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: '60px 0' }}>
            <IconSpinner />
          </div>
        ) : visible.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '60px 0', color: '#BBC98A' }}>
            <div style={{ fontSize: 40, marginBottom: 12 }}>
              {filter === 'done' ? '🏁' : '📋'}
            </div>
            <p style={{ fontSize: 15, fontWeight: 500 }}>
              {filter === 'done' ? 'No completed tasks yet.' :
               filter === 'active' ? 'No active tasks.' : 'No tasks yet.'}
            </p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {visible.map((todo, i) => (
              <div
                key={todo.id}
                className="todo-card todo-item"
                style={{
                  background: '#FFFFFF',
                  border: `1px solid ${todo.completed ? '#BBF246' : '#E5EFC1'}`,
                  borderRadius: 14,
                  padding: '16px 18px',
                  display: 'flex',
                  gap: 14,
                  alignItems: 'flex-start',
                  animationDelay: `${i * 0.04}s`,
                  position: 'relative',
                  overflow: 'hidden',
                  boxShadow: '0 1px 6px rgba(132,204,22,0.06)',
                }}
              >
                {todo.completed && (
                  <div style={{
                    position: 'absolute', left: 0, top: 0, bottom: 0, width: 3,
                    background: 'linear-gradient(180deg, #FDE047, #65A30D)',
                    borderRadius: '14px 0 0 14px',
                  }} />
                )}

                <Checkbox checked={todo.completed} onChange={() => handleToggle(todo)} />

                {editingId !== todo.id ? (
                  <>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <p style={{
                        fontWeight: 600, fontSize: 15, color: todo.completed ? '#A3AD7A' : '#2D3319',
                        textDecoration: todo.completed ? 'line-through' : 'none',
                        marginBottom: todo.description ? 4 : 0,
                        whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
                      }}>
                        {todo.title}
                      </p>
                      {todo.description && (
                        <p style={{ fontSize: 13, color: '#71803D', marginBottom: 6, lineHeight: 1.5 }}>
                          {todo.description}
                        </p>
                      )}
                      <p style={{ fontSize: 11, color: '#BBC98A', fontWeight: 500 }}>
                        {todo.createdAt ? new Date(todo.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : ''}
                      </p>
                    </div>

                    <div style={{ display: 'flex', gap: 6, alignItems: 'center', flexShrink: 0 }}>
                      <button type="button" className="btn-edit" onClick={() => startEdit(todo)} style={{ ...iconBtn, background: '#EAB308' }} title="Edit" aria-label="Edit task">
                        <IconEdit />
                      </button>
                      <button type="button" className="btn-delete" onClick={() => handleDelete(todo.id)} style={{ ...iconBtn, background: '#EF4444' }} title="Delete" aria-label="Delete task">
                        <IconTrash />
                      </button>
                    </div>
                  </>
                ) : (
                  <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 8 }}>
                    <input type="text" value={editTitle} onChange={e => setEditTitle(e.target.value)} autoFocus style={inputStyle} />
                    <input type="text" value={editDesc} onChange={e => setEditDesc(e.target.value)} style={{ ...inputStyle, color: '#71803D' }} />
                    {editError && <p style={{ color: '#DC2626', fontSize: 13 }}>{editError}</p>}
                    <div style={{ display: 'flex', gap: 8 }}>
                      <button type="button" className="btn-save" onClick={() => handleEditSave(todo.id)} style={{ ...btnSmall, background: 'linear-gradient(135deg,#FDE047,#65A30D)', color: '#fff' }}>
                        <IconSave /> Save
                      </button>
                      <button type="button" className="btn-cancel" onClick={() => setEditingId(null)} style={{ ...btnSmall, background: '#E5EFC1', color: '#71803D' }}>
                        <IconX /> Cancel
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        <p style={{ textAlign: 'center', fontSize: 12, color: '#BBC98A', marginTop: 48, fontWeight: 500 }}>
          Taskflow · Built with React + Node.js
        </p>

      </div>
    </div>
  );
}
