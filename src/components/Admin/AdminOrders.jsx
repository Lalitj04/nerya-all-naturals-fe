import { useState, useEffect, useCallback } from 'react';
import * as ordersService from '../../services/ordersService';
import { Spinner, ErrorMessage } from '../common';

const STATUSES = ['PENDING', 'CONFIRMED', 'PACKED', 'SHIPPED', 'DELIVERED', 'CANCELLED'];
const PAGE_SIZE = 10;

const AdminOrders = () => {
  const [orders, setOrders] = useState([]);
  const [pageInfo, setPageInfo] = useState({ page: 0, totalPages: 0, last: true });
  const [page, setPage] = useState(0);
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [actionError, setActionError] = useState(null);
  const [selected, setSelected] = useState(null);

  const load = useCallback(() => {
    setLoading(true);
    setError(null);
    const params = { page, size: PAGE_SIZE, sort: 'createdAt,desc' };
    if (statusFilter) params.status = statusFilter;
    ordersService
      .getOrdersAdmin(params)
      .then((data) => {
        setOrders(data.content || []);
        setPageInfo({ page: data.page, totalPages: data.totalPages, last: data.last });
      })
      .catch((err) => setError(err.apiError || { message: 'Failed to load orders' }))
      .finally(() => setLoading(false));
  }, [page, statusFilter]);

  useEffect(() => {
    load();
  }, [load]);

  const handleStatusChange = async (order, status) => {
    setActionError(null);
    try {
      const updated = await ordersService.updateOrderStatus(order.orderNumber, status);
      setOrders((prev) =>
        prev.map((o) => (o.orderNumber === order.orderNumber ? updated : o))
      );
      if (selected?.orderNumber === order.orderNumber) setSelected(updated);
    } catch (err) {
      setActionError(
        err.apiError || { message: 'Failed to update status (illegal transition?)' }
      );
    }
  };

  const viewOrder = async (orderNumber) => {
    setActionError(null);
    try {
      const detail = await ordersService.getOrderAdmin(orderNumber);
      setSelected(detail);
    } catch (err) {
      setActionError(err.apiError || { message: 'Failed to load order' });
    }
  };

  return (
    <section className="admin-section">
      <div className="admin-section-header">
        <h2>Orders</h2>
        <select
          value={statusFilter}
          onChange={(e) => {
            setPage(0);
            setStatusFilter(e.target.value);
          }}
        >
          <option value="">All statuses</option>
          {STATUSES.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
      </div>

      {actionError && <ErrorMessage error={actionError} />}

      {selected && (
        <div className="admin-order-detail">
          <div className="admin-section-header">
            <h3>Order {selected.orderNumber}</h3>
            <button type="button" className="admin-btn small secondary" onClick={() => setSelected(null)}>
              Close
            </button>
          </div>
          <p className="muted">
            {selected.status} · {selected.paymentStatus} · ₹{Number(selected.total).toFixed(2)}
          </p>
          <ul className="admin-order-items">
            {selected.items?.map((it) => (
              <li key={it.productId}>
                {it.productName} × {it.quantity} — ₹{Number(it.lineTotal).toFixed(2)}
              </li>
            ))}
          </ul>
          {selected.shippingAddress && (
            <p className="muted">
              Ship to: {selected.shippingAddress.name}, {selected.shippingAddress.line1},{' '}
              {selected.shippingAddress.city} {selected.shippingAddress.pincode}
            </p>
          )}
        </div>
      )}

      {loading && <Spinner label="Loading orders…" />}
      {!loading && error && <ErrorMessage error={error} onRetry={load} />}

      {!loading && !error && (
        <>
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Order #</th>
                  <th>Placed</th>
                  <th>Items</th>
                  <th>Total</th>
                  <th>Payment</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((o) => (
                  <tr key={o.orderNumber}>
                    <td>{o.orderNumber}</td>
                    <td>{o.placedAt ? new Date(o.placedAt).toLocaleDateString() : ''}</td>
                    <td>{o.items?.length || 0}</td>
                    <td>₹{Number(o.total).toFixed(2)}</td>
                    <td>{o.paymentStatus}</td>
                    <td>
                      <select
                        value={o.status}
                        onChange={(e) => handleStatusChange(o, e.target.value)}
                      >
                        {STATUSES.map((s) => (
                          <option key={s} value={s}>{s}</option>
                        ))}
                      </select>
                    </td>
                    <td>
                      <button type="button" className="admin-btn small" onClick={() => viewOrder(o.orderNumber)}>
                        View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {pageInfo.totalPages > 1 && (
            <div className="pagination">
              <button className="admin-btn secondary" disabled={page === 0} onClick={() => setPage((p) => Math.max(0, p - 1))}>
                Previous
              </button>
              <span>Page {pageInfo.page + 1} of {pageInfo.totalPages}</span>
              <button className="admin-btn secondary" disabled={pageInfo.last} onClick={() => setPage((p) => p + 1)}>
                Next
              </button>
            </div>
          )}
        </>
      )}
    </section>
  );
};

export { AdminOrders };
