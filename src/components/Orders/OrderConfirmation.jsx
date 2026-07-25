import { useState, useEffect, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import * as ordersService from '../../services/ordersService';
import { Spinner, ErrorMessage } from '../common';
import './Orders.css';

const CANCELLABLE = ['PENDING', 'CONFIRMED', 'PACKED'];

const OrderConfirmation = () => {
  const { orderNumber } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [cancelling, setCancelling] = useState(false);
  const [cancelError, setCancelError] = useState(null);

  const load = useCallback(() => {
    setLoading(true);
    setError(null);
    ordersService
      .getMyOrder(orderNumber)
      .then(setOrder)
      .catch((err) => setError(err.apiError || err))
      .finally(() => setLoading(false));
  }, [orderNumber]);

  useEffect(() => {
    load();
  }, [load]);

  const handleCancel = async () => {
    if (!window.confirm('Cancel this order?')) return;
    setCancelling(true);
    setCancelError(null);
    try {
      const updated = await ordersService.cancelOrder(orderNumber);
      setOrder(updated);
    } catch (err) {
      setCancelError(err.apiError || err);
    } finally {
      setCancelling(false);
    }
  };

  if (loading) return <Spinner fullPage label="Loading order…" />;
  if (error)
    return (
      <div className="order-page">
        <ErrorMessage error={error} onRetry={load} />
      </div>
    );
  if (!order) return null;

  const addr = order.shippingAddress;

  return (
    <div className="order-page">
      <div className="order-success-banner">
        <h1>Thank you for your order!</h1>
        <p>
          Order <strong>{order.orderNumber}</strong> has been placed.
        </p>
      </div>

      <div className="order-meta">
        <span className={`order-status order-status--${order.status?.toLowerCase()}`}>
          {order.status}
        </span>
        <span className="order-payment">Payment: {order.paymentStatus}</span>
      </div>

      <section className="order-section">
        <h2>Items</h2>
        <ul className="order-items">
          {order.items.map((item) => (
            <li key={item.productId}>
              <span>
                {item.productName} × {item.quantity}
              </span>
              <span>₹{Number(item.lineTotal).toFixed(2)}</span>
            </li>
          ))}
        </ul>
        <div className="order-totals">
          <div className="summary-row">
            <span>Subtotal</span>
            <span>₹{Number(order.subtotal).toFixed(2)}</span>
          </div>
          <div className="summary-row">
            <span>Shipping</span>
            <span>₹{Number(order.shippingFee).toFixed(2)}</span>
          </div>
          {Number(order.discount) > 0 && (
            <div className="summary-row">
              <span>Discount</span>
              <span>-₹{Number(order.discount).toFixed(2)}</span>
            </div>
          )}
          <div className="summary-row total">
            <span>Total</span>
            <span>₹{Number(order.total).toFixed(2)}</span>
          </div>
        </div>
      </section>

      {addr && (
        <section className="order-section">
          <h2>Shipping address</h2>
          <p className="address-block">
            {addr.name}
            {addr.phone && ` · ${addr.phone}`}
            <br />
            {addr.line1}
            {addr.line2 && <>, {addr.line2}</>}
            <br />
            {addr.city}, {addr.state} {addr.pincode}
          </p>
        </section>
      )}

      {cancelError && <ErrorMessage error={cancelError} />}

      <div className="order-actions">
        {CANCELLABLE.includes(order.status) && (
          <button className="btn-secondary" onClick={handleCancel} disabled={cancelling}>
            {cancelling ? 'Cancelling…' : 'Cancel order'}
          </button>
        )}
        <Link to="/orders" className="btn-primary">
          View all orders
        </Link>
      </div>
    </div>
  );
};

export { OrderConfirmation };
