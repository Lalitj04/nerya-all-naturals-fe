import { useState, useEffect, useCallback } from 'react';
import PropTypes from 'prop-types';
import * as customersService from '../../services/customersService';
import { Spinner, ErrorMessage } from '../common';
import './Profile.css';

const EMPTY_FORM = {
  name: '',
  addressLine1: '',
  addressLine2: '',
  city: '',
  state: '',
  pinCode: '',
  isDefault: false,
};

/**
 * Address book UI (T26). Lists the customer's addresses with add/edit/delete.
 * Reused inside checkout (T27) via `selectable`/`selectedId`/`onSelect`.
 */
const AddressBook = ({ selectable = false, selectedId = null, onSelect }) => {
  const [addresses, setAddresses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState(null);

  const load = useCallback(() => {
    setLoading(true);
    setError(null);
    customersService
      .getAddresses()
      .then((data) => {
        setAddresses(data);
        // Auto-select default (or first) address in selection mode.
        if (selectable && onSelect && data.length && selectedId == null) {
          const def = data.find((a) => a.isDefault) || data[0];
          onSelect(def.id);
        }
      })
      .catch((err) => setError(err.apiError || err))
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectable]);

  useEffect(() => {
    load();
  }, [load]);

  const openCreate = () => {
    setForm(EMPTY_FORM);
    setEditingId(null);
    setFormError(null);
    setShowForm(true);
  };

  const openEdit = (addr) => {
    setForm({
      name: addr.name || '',
      addressLine1: addr.addressLine1 || '',
      addressLine2: addr.addressLine2 || '',
      city: addr.city || '',
      state: addr.state || '',
      pinCode: addr.pinCode || '',
      isDefault: !!addr.isDefault,
    });
    setEditingId(addr.id);
    setFormError(null);
    setShowForm(true);
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setFormError(null);
    try {
      if (editingId != null) {
        await customersService.updateAddress(editingId, form);
      } else {
        await customersService.createAddress(form);
      }
      setShowForm(false);
      load();
    } catch (err) {
      setFormError(err.apiError || err);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (addressId) => {
    if (!window.confirm('Delete this address?')) return;
    try {
      await customersService.deleteAddress(addressId);
      load();
    } catch (err) {
      setError(err.apiError || err);
    }
  };

  if (loading) return <Spinner label="Loading addresses…" />;

  return (
    <div className="address-book">
      <div className="address-book__header">
        <h3>Addresses</h3>
        <button type="button" className="btn-secondary" onClick={openCreate}>
          + Add address
        </button>
      </div>

      {error && <ErrorMessage error={error} onRetry={load} />}

      {addresses.length === 0 && !showForm && (
        <p className="muted">No saved addresses yet.</p>
      )}

      <ul className="address-list">
        {addresses.map((addr) => (
          <li
            key={addr.id}
            className={`address-card${
              selectable && selectedId === addr.id ? ' address-card--selected' : ''
            }`}
          >
            {selectable && (
              <input
                type="radio"
                name="selected-address"
                checked={selectedId === addr.id}
                onChange={() => onSelect(addr.id)}
                aria-label={`Select address ${addr.name}`}
              />
            )}
            <div className="address-card__body">
              <p className="address-card__name">
                {addr.name}
                {addr.isDefault && <span className="badge">Default</span>}
              </p>
              <p>{addr.addressLine1}</p>
              {addr.addressLine2 && <p>{addr.addressLine2}</p>}
              <p>
                {addr.city}, {addr.state} {addr.pinCode}
              </p>
            </div>
            <div className="address-card__actions">
              <button type="button" className="link-button" onClick={() => openEdit(addr)}>
                Edit
              </button>
              <button
                type="button"
                className="link-button link-button--danger"
                onClick={() => handleDelete(addr.id)}
              >
                Delete
              </button>
            </div>
          </li>
        ))}
      </ul>

      {showForm && (
        <form className="address-form" onSubmit={handleSubmit}>
          <h4>{editingId != null ? 'Edit address' : 'New address'}</h4>
          {formError && <ErrorMessage error={formError} />}
          <div className="form-row">
            <label>
              Name*
              <input name="name" value={form.name} onChange={handleChange} required />
            </label>
            <label>
              Pin code*
              <input name="pinCode" value={form.pinCode} onChange={handleChange} required />
            </label>
          </div>
          <label>
            Address line 1*
            <input
              name="addressLine1"
              value={form.addressLine1}
              onChange={handleChange}
              required
            />
          </label>
          <label>
            Address line 2
            <input name="addressLine2" value={form.addressLine2} onChange={handleChange} />
          </label>
          <div className="form-row">
            <label>
              City*
              <input name="city" value={form.city} onChange={handleChange} required />
            </label>
            <label>
              State*
              <input name="state" value={form.state} onChange={handleChange} required />
            </label>
          </div>
          <label className="checkbox-label">
            <input
              type="checkbox"
              name="isDefault"
              checked={form.isDefault}
              onChange={handleChange}
            />
            Set as default address
          </label>
          <div className="form-actions">
            <button type="submit" className="btn-primary" disabled={saving}>
              {saving ? 'Saving…' : 'Save address'}
            </button>
            <button
              type="button"
              className="btn-secondary"
              onClick={() => setShowForm(false)}
            >
              Cancel
            </button>
          </div>
        </form>
      )}
    </div>
  );
};

AddressBook.propTypes = {
  selectable: PropTypes.bool,
  selectedId: PropTypes.number,
  onSelect: PropTypes.func,
};

export default AddressBook;
