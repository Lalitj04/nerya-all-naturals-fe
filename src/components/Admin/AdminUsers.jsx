import { useState, useEffect, useCallback } from 'react';
import * as usersService from '../../services/usersService';
import { Spinner, ErrorMessage } from '../common';

const ROLES = ['ROLE_USER', 'ROLE_CUSTOMER', 'ROLE_ADMIN'];

const emptyForm = {
  username: '',
  email: '',
  password: '',
  firstName: '',
  lastName: '',
  phoneNumber: '',
  roles: ['ROLE_USER'],
};

const AdminUsers = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [saveError, setSaveError] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);

  const load = useCallback(() => {
    setLoading(true);
    setError(null);
    usersService
      .getUsers()
      .then((data) => setUsers(Array.isArray(data) ? data : data.content || []))
      .catch((err) => setError(err.apiError || { message: 'Failed to load users' }))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const resetForm = () => {
    setForm(emptyForm);
    setEditingId(null);
    setShowForm(false);
    setSaveError(null);
  };

  const handleEdit = (u) => {
    setForm({
      username: u.username || '',
      email: u.email || '',
      password: '',
      firstName: u.firstName || '',
      lastName: u.lastName || '',
      phoneNumber: u.phoneNumber || '',
      roles: u.roles || ['ROLE_USER'],
    });
    setEditingId(u.id);
    setShowForm(true);
    setSaveError(null);
  };

  const setField = (key) => (e) =>
    setForm((f) => ({ ...f, [key]: e.target.value }));

  const toggleRole = (role) =>
    setForm((f) => ({
      ...f,
      roles: f.roles.includes(role)
        ? f.roles.filter((r) => r !== role)
        : [...f.roles, role],
    }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaveError(null);
    const payload = {
      username: form.username.trim(),
      email: form.email.trim(),
      password: form.password,
      firstName: form.firstName.trim(),
      lastName: form.lastName.trim(),
      phoneNumber: form.phoneNumber.trim() || null,
      roles: form.roles,
    };
    try {
      if (editingId) {
        await usersService.updateUser(editingId, payload);
      } else {
        await usersService.createUser(payload);
      }
      resetForm();
      load();
    } catch (err) {
      setSaveError(err.apiError || { message: 'Failed to save user' });
    }
  };

  const handleDelete = async (u) => {
    if (!window.confirm(`Delete user "${u.username}"?`)) return;
    try {
      await usersService.deleteUser(u.id);
      load();
    } catch (err) {
      setSaveError(err.apiError || { message: 'Failed to delete user' });
    }
  };

  if (loading) return <Spinner label="Loading users…" />;
  if (error) return <ErrorMessage error={error} onRetry={load} />;

  return (
    <section className="admin-section">
      <div className="admin-section-header">
        <h2>Users</h2>
        <button
          type="button"
          className="admin-btn primary"
          onClick={() => {
            resetForm();
            setShowForm(true);
          }}
        >
          Add User
        </button>
      </div>

      {saveError && <ErrorMessage error={saveError} />}

      {showForm && (
        <form className="admin-product-form" onSubmit={handleSubmit}>
          <h3>{editingId ? 'Edit User' : 'New User'}</h3>
          <div className="form-row">
            <label>Username</label>
            <input value={form.username} onChange={setField('username')} required />
          </div>
          <div className="form-row">
            <label>Email</label>
            <input type="email" value={form.email} onChange={setField('email')} required />
          </div>
          <div className="form-row">
            <label>Password {editingId && '(re-enter to keep)'}</label>
            <input
              type="password"
              value={form.password}
              onChange={setField('password')}
              required
              minLength={8}
            />
          </div>
          <div className="form-row">
            <label>First name</label>
            <input value={form.firstName} onChange={setField('firstName')} />
          </div>
          <div className="form-row">
            <label>Last name</label>
            <input value={form.lastName} onChange={setField('lastName')} />
          </div>
          <div className="form-row">
            <label>Phone</label>
            <input value={form.phoneNumber} onChange={setField('phoneNumber')} />
          </div>
          <div className="form-row form-row--inline">
            {ROLES.map((r) => (
              <label key={r}>
                <input
                  type="checkbox"
                  checked={form.roles.includes(r)}
                  onChange={() => toggleRole(r)}
                />{' '}
                {r}
              </label>
            ))}
          </div>
          <div className="form-actions">
            <button type="submit" className="admin-btn primary">
              {editingId ? 'Update' : 'Add'} User
            </button>
            <button type="button" className="admin-btn secondary" onClick={resetForm}>
              Cancel
            </button>
          </div>
        </form>
      )}

      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Username</th>
              <th>Email</th>
              <th>Name</th>
              <th>Roles</th>
              <th>Active</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id}>
                <td>{u.username}</td>
                <td>{u.email}</td>
                <td>{[u.firstName, u.lastName].filter(Boolean).join(' ')}</td>
                <td>{(u.roles || []).join(', ')}</td>
                <td>{u.isActive ? 'Yes' : 'No'}</td>
                <td>
                  <button type="button" className="admin-btn small" onClick={() => handleEdit(u)}>Edit</button>
                  <button type="button" className="admin-btn small danger" onClick={() => handleDelete(u)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
};

export { AdminUsers };
