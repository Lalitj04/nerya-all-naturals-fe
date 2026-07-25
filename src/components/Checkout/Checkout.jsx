import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart, getUnitPrice } from '../../context/CartContext';
import * as ordersService from '../../services/ordersService';
import * as paymentsService from '../../services/paymentsService';
import AddressBook from '../Profile/AddressBook';
import { ErrorMessage } from '../common';
import { loadRazorpayCheckout } from '../../utils/razorpay';
import './Checkout.css';

const PAYMENT_METHODS = [
  { value: 'COD', label: 'Cash on Delivery' },
  { value: 'RAZORPAY', label: 'Pay online (Razorpay)' },
];

const Checkout = () => {
  const navigate = useNavigate();
  const { cartItems, getTotalPrice, clearCart } = useCart();
  const [selectedAddressId, setSelectedAddressId] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState('COD');
  const [placing, setPlacing] = useState(false);
  const [error, setError] = useState(null);

  const finishToConfirmation = (orderNumber) => {
    // Cart is emptied server-side on checkout; sync local state.
    clearCart().catch(() => {});
    navigate(`/orders/${orderNumber}`, { replace: true });
  };

  const startRazorpay = async (order, payment) => {
    try {
      const Razorpay = await loadRazorpayCheckout();
      const rzp = new Razorpay({
        key: payment.checkoutKeyId,
        order_id: payment.providerOrderId,
        amount: Math.round(payment.amount * 100),
        currency: payment.currency,
        name: 'Nerya All Naturals',
        description: `Order ${order.orderNumber}`,
        handler: () => finishToConfirmation(order.orderNumber),
        modal: {
          ondismiss: () => {
            setPlacing(false);
            setError({
              message:
                'Payment was not completed. Your order is awaiting payment — you can retry from your orders.',
            });
          },
        },
      });
      rzp.on('payment.failed', () => {
        setPlacing(false);
        setError({ message: 'Payment failed. Please try again.' });
      });
      rzp.open();
    } catch {
      setPlacing(false);
      setError({ message: 'Could not load the payment gateway. Please try again.' });
    }
  };

  const handlePlaceOrder = async () => {
    if (!selectedAddressId) {
      setError({ message: 'Please select a delivery address.' });
      return;
    }
    setPlacing(true);
    setError(null);
    try {
      // Idempotency key guards against duplicate orders on retry.
      const idempotencyKey = `checkout-${selectedAddressId}-${Date.now()}`;
      const order = await ordersService.checkout(selectedAddressId, idempotencyKey);
      const payment = await paymentsService.createPayment(order.orderNumber, paymentMethod);

      if (paymentMethod === 'RAZORPAY' && payment.status === 'CREATED') {
        await startRazorpay(order, payment);
        return; // navigation happens in the Razorpay handler
      }
      finishToConfirmation(order.orderNumber);
    } catch (err) {
      setError(err.apiError || err);
      setPlacing(false);
    }
  };

  if (cartItems.length === 0) {
    return (
      <div className="checkout-page">
        <h1>Checkout</h1>
        <p className="muted">Your cart is empty.</p>
        <button className="btn-primary" onClick={() => navigate('/')}>
          Continue shopping
        </button>
      </div>
    );
  }

  return (
    <div className="checkout-page">
      <h1 className="checkout-title">Checkout</h1>

      {error && <ErrorMessage error={error} />}

      <div className="checkout-grid">
        <div className="checkout-main">
          <section className="checkout-section">
            <h2>Delivery address</h2>
            <AddressBook
              selectable
              selectedId={selectedAddressId}
              onSelect={setSelectedAddressId}
            />
          </section>

          <section className="checkout-section">
            <h2>Payment method</h2>
            {PAYMENT_METHODS.map((m) => (
              <label key={m.value} className="payment-option">
                <input
                  type="radio"
                  name="payment"
                  value={m.value}
                  checked={paymentMethod === m.value}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                />
                {m.label}
              </label>
            ))}
          </section>
        </div>

        <aside className="checkout-summary">
          <h2>Order summary</h2>
          <ul className="checkout-items">
            {cartItems.map((item) => (
              <li key={item.id}>
                <span>
                  {item.name} × {item.quantity}
                </span>
                <span>₹{(getUnitPrice(item) * item.quantity).toFixed(2)}</span>
              </li>
            ))}
          </ul>
          <div className="summary-row total">
            <span>Total</span>
            <span>₹{getTotalPrice().toFixed(2)}</span>
          </div>
          <button
            className="btn-primary place-order-btn"
            onClick={handlePlaceOrder}
            disabled={placing || !selectedAddressId}
          >
            {placing ? 'Placing order…' : 'Place order'}
          </button>
        </aside>
      </div>
    </div>
  );
};

export { Checkout };
