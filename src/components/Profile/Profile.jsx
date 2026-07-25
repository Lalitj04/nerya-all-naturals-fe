import { useState, useEffect, useCallback } from 'react';
import * as customersService from '../../services/customersService';
import { Spinner, ErrorMessage } from '../common';
import AddressBook from './AddressBook';
import './Profile.css';

const GENDERS = ['MALE', 'FEMALE', 'OTHER', 'PREFER_NOT_TO_SAY'];

const Profile = () => {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [form, setForm] = useState({
    customerName: '',
    customerPhone: '',
    dateOfBirth: '',
    gender: '',
  });
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState(null);
  const [saved, setSaved] = useState(false);

  const load = useCallback(() => {
    setLoading(true);
    setError(null);
    customersService
      .getMe()
      .then((data) => {
        setProfile(data);
        setForm({
          customerName: data.customerName || '',
          customerPhone: data.customerPhone || '',
          dateOfBirth: data.dateOfBirth || '',
          gender: data.gender || '',
        });
      })
      .catch((err) => setError(err.apiError || err))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    setSaved(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setSaveError(null);
    setSaved(false);
    try {
      const payload = {
        customerName: form.customerName || null,
        customerPhone: form.customerPhone || null,
        dateOfBirth: form.dateOfBirth || null,
        gender: form.gender || null,
      };
      const updated = await customersService.updateMe(payload);
      setProfile(updated);
      setSaved(true);
    } catch (err) {
      setSaveError(err.apiError || err);
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Spinner fullPage label="Loading profile…" />;
  if (error) return <div className="profile-page"><ErrorMessage error={error} onRetry={load} /></div>;

  return (
    <div className="profile-page">
      <h1 className="profile-title">My Profile</h1>

      <section className="profile-section">
        <h2>Account details</h2>
        <p className="muted">
          {profile?.username} · {profile?.email}
        </p>

        {saveError && <ErrorMessage error={saveError} />}
        {saved && <p className="success-text" role="status">Profile updated.</p>}

        <form className="profile-form" onSubmit={handleSubmit}>
          <label>
            Full name
            <input
              name="customerName"
              value={form.customerName}
              onChange={handleChange}
            />
          </label>
          <label>
            Phone
            <input
              name="customerPhone"
              value={form.customerPhone}
              onChange={handleChange}
            />
          </label>
          <div className="form-row">
            <label>
              Date of birth
              <input
                type="date"
                name="dateOfBirth"
                value={form.dateOfBirth}
                onChange={handleChange}
              />
            </label>
            <label>
              Gender
              <select name="gender" value={form.gender} onChange={handleChange}>
                <option value="">—</option>
                {GENDERS.map((g) => (
                  <option key={g} value={g}>
                    {g.replace(/_/g, ' ')}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <button type="submit" className="btn-primary" disabled={saving}>
            {saving ? 'Saving…' : 'Save changes'}
          </button>
        </form>
      </section>

      <section className="profile-section">
        <AddressBook />
      </section>
    </div>
  );
};

export { Profile };
