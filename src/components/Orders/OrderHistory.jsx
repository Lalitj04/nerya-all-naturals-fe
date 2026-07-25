import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import * as ordersService from '../../services/ordersService';
import { Spinner, ErrorMessage } from '../common';
import './Orders.css';

const PAGE_SIZE = 10;

const OrderHistory = () => {
  const [orders, setOrders] = useState([]);
  const [pageInfo, setPageInfo] = useState({ page: 0, totalPages: 0, last: true });
  const [page, setPage] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = useCallback(() => {
    setLoading(true);
    setError(null);
    ordersService
      .getMyOrders({ page, size: PAGE_SIZE, sort: 'createdAt,desc' })
      .then((data) => {
        setOrders(data.content || []);
        setPageInfo({
          page: data.page,
          totalPages: data.totalPages,
          last: data.last,
        });
      })
      .catch((err) => setError(err.apiError || err))
      .finally(() => setLoading(false));
  }, [page]);

  useEffect(() => {
    load();
  }, [load]);

  if (loading) return <Spinner fullPage label="Loading orders…" />;

  return (
    <div className="order-page">
      <h1 className="order-title">My Orders</h1>

      {error && <ErrorMessage error={error} onRetry={load} />}

      {!error && orders.length === 0 && (
        <p className="muted">You haven&apos;t placed any orders yet.</p>
      )}

      <ul className="order-history-list">
        {orders.map((order) => (
          <li key={order.orderNumber} className="order-history-item">
            <Link to={`/orders/${order.orderNumber}`} className="order-history-link">
              <div>
                <p className="order-history-number">{order.orderNumber}</p>
                <p className="muted">
                  {order.placedAt
                    ? new Date(order.placedAt).toLocaleDateString()
                    : ''}
                  {' · '}
                  {order.items?.length || 0} item(s)
                </p>
              </div>
              <div className="order-history-right">
                <span
                  className={`order-status order-status--${order.status?.toLowerCase()}`}
                >
                  {order.status}
                </span>
                <span className="order-history-total">
                  ₹{Number(order.total).toFixed(2)}
                </span>
              </div>
            </Link>
          </li>
        ))}
      </ul>

      {pageInfo.totalPages > 1 && (
        <div className="pagination">
          <button
            className="btn-secondary"
            disabled={page === 0}
            onClick={() => setPage((p) => Math.max(0, p - 1))}
          >
            Previous
          </button>
          <span>
            Page {pageInfo.page + 1} of {pageInfo.totalPages}
          </span>
          <button
            className="btn-secondary"
            disabled={pageInfo.last}
            onClick={() => setPage((p) => p + 1)}
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
};

export { OrderHistory };
