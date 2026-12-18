import { useEffect, useState } from 'react';

export const STATUSES = ['Applied', 'OA', 'Interview', 'Offer', 'Rejected'];
const empty = { company: '', role: '', status: 'Applied', deadline: '', notes: '' };

export default function ApplicationForm({ editing, onSave, onCancel }) {
  const [form, setForm] = useState(empty);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setError('');
    setForm(
      editing
        ? { ...empty, ...editing, deadline: editing.deadline ? editing.deadline.slice(0, 10) : '' }
        : empty
    );
  }, [editing]);

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    if (!form.company.trim() || !form.role.trim()) return setError('Company and role are required');
    setBusy(true);
    try {
      await onSave({
        company: form.company,
        role: form.role,
        status: form.status,
        deadline: form.deadline,
        notes: form.notes,
      });
      setForm(empty);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <form className="card form" onSubmit={submit}>
      <h2>{editing ? 'Edit application' : 'Add application'}</h2>
      {error && <div className="alert">{error}</div>}
      <input name="company" placeholder="Company" value={form.company} onChange={onChange} />
      <input name="role" placeholder="Role (e.g. SDE Intern)" value={form.role} onChange={onChange} />
      <select name="status" value={form.status} onChange={onChange}>
        {STATUSES.map((s) => <option key={s}>{s}</option>)}
      </select>
      <label className="muted">Deadline</label>
      <input name="deadline" type="date" value={form.deadline} onChange={onChange} />
      <textarea name="notes" rows="3" placeholder="Notes" value={form.notes} onChange={onChange} />
      <div className="row">
        <button disabled={busy}>{busy ? 'Saving…' : editing ? 'Update' : 'Add'}</button>
        {editing && <button type="button" className="ghost" onClick={onCancel}>Cancel</button>}
      </div>
    </form>
  );
}
