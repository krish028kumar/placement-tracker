import { useCallback, useEffect, useState } from 'react';
import { api } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import StatCards from '../components/StatCards.jsx';
import ApplicationForm, { STATUSES } from '../components/ApplicationForm.jsx';

export default function Dashboard() {
  const { user, logout } = useAuth();
  const [items, setItems] = useState([]);
  const [stats, setStats] = useState(null);
  const [status, setStatus] = useState('');
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setError('');
    try {
      const params = new URLSearchParams();
      if (status) params.set('status', status);
      if (search.trim()) params.set('search', search.trim());
      const [list, st] = await Promise.all([
        api(`/applications?${params.toString()}`),
        api('/applications/stats'),
      ]);
      setItems(list.items);
      setStats(st);
    } catch (err) {
      if (err.status === 401) logout();
      else setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [status, search, logout]);

  useEffect(() => {
    const t = setTimeout(load, 250); // debounce search typing
    return () => clearTimeout(t);
  }, [load]);

  const save = async (data) => {
    if (editing) await api(`/applications/${editing._id}`, { method: 'PUT', body: data });
    else await api('/applications', { method: 'POST', body: data });
    setEditing(null);
    await load();
  };

  const remove = async (id) => {
    if (!window.confirm('Delete this application?')) return;
    try {
      await api(`/applications/${id}`, { method: 'DELETE' });
      await load();
    } catch (err) {
      setError(err.message);
    }
  };

  const changeStatus = async (item, next) => {
    try {
      await api(`/applications/${item._id}`, { method: 'PUT', body: { status: next } });
      await load();
    } catch (err) {
      setError(err.message);
    }
  };

  const fmt = (d) => (d ? new Date(d).toLocaleDateString() : '—');
  const overdue = (i) =>
    i.deadline && new Date(i.deadline) < new Date() && !['Offer', 'Rejected'].includes(i.status);

  return (
    <div className="container">
      <header className="top">
        <h1>Placement Tracker</h1>
        <div className="row">
          <span className="muted">Hi, {user.name}</span>
          <button className="ghost" onClick={logout}>Logout</button>
        </div>
      </header>

      <StatCards stats={stats} />
      {error && <div className="alert">{error}</div>}

      <div className="layout">
        <ApplicationForm editing={editing} onSave={save} onCancel={() => setEditing(null)} />

        <section>
          <div className="row filters">
            <input
              placeholder="Search company…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <select value={status} onChange={(e) => setStatus(e.target.value)}>
              <option value="">All statuses</option>
              {STATUSES.map((s) => <option key={s}>{s}</option>)}
            </select>
          </div>

          {loading ? (
            <p className="center">Loading…</p>
          ) : items.length === 0 ? (
            <p className="center muted">No applications yet. Add your first one.</p>
          ) : (
            items.map((i) => (
              <div key={i._id} className="card item">
                <div>
                  <h3>{i.company}</h3>
                  <p>{i.role}</p>
                  <p className={`muted ${overdue(i) ? 'overdue' : ''}`}>
                    Deadline: {fmt(i.deadline)} {overdue(i) && '(overdue)'}
                  </p>
                  {i.notes && <p className="notes">{i.notes}</p>}
                </div>
                <div className="actions">
                  <select value={i.status} onChange={(e) => changeStatus(i, e.target.value)}>
                    {STATUSES.map((s) => <option key={s}>{s}</option>)}
                  </select>
                  <button className="ghost" onClick={() => setEditing(i)}>Edit</button>
                  <button className="danger" onClick={() => remove(i._id)}>Delete</button>
                </div>
              </div>
            ))
          )}
        </section>
      </div>
    </div>
  );
}
