import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart, getUnitPrice } from '../../context/CartContext';
import { useUser } from '../../context/UserContext';
import { Spinner, ErrorMessage } from '../common';
import './Cart.css';

const Cart = () => {
  const navigate = useNavigate();
  const { cartItems, loading, removeFromCart, updateQuantity, clearCart, getTotalPrice } =
    useCart();
  const { isAuthenticated } = useUser();
  const [actionError, setActionError] = useState(null);

  const runAction = async (fn) => {
    setActionError(null);
    try {
      await fn();
    } catch (err) {
      setActionError(err.apiError || err);
    }
  };

  const handleQuantityChange = (productId, delta) => {
    const item = cartItems.find((it) => it.id === productId);
    if (item) runAction(() => updateQuantity(productId, item.quantity + delta));
  };

  const handleCheckout = () => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: '/checkout' } });
      return;
    }
    navigate('/checkout');
  };

  if (loading) {
    return (
      <div className="cart-page">
        <Spinner fullPage label="Loading your cart…" />
      </div>
    );
  }

  if (cartItems.length === 0) {
    return (
      <div className="cart-page">
        <div className="cart-empty">
          <div className="empty-cart-icon">🛒</div>
          <h2>Your cart is empty</h2>
          <p>Looks like you haven&apos;t added anything to your cart yet.</p>
          <button onClick={() => navigate('/')} className="shop-now-button">
            Shop Now
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="cart-page">
      <div className="cart-container">
        {/* Cart Header */}
        <div className="cart-header">
          <h1 className="cart-title">Shopping Cart</h1>
          <button onClick={() => runAction(clearCart)} className="clear-cart-button">
            Clear Cart
          </button>
        </div>

        {actionError && <ErrorMessage error={actionError} />}

        {/* Cart Items */}
        <div className="cart-items">
          {cartItems.map((item) => (
            <div key={item.id} className="cart-item">
              <div className="cart-item-image">
                <img src={item.image} alt={item.name} />
              </div>
              <div className="cart-item-details">
                <h3 className="cart-item-name">{item.name}</h3>
                <p className="cart-item-category">{item.category}</p>
                <p className="cart-item-price">₹{getUnitPrice(item).toFixed(2)}</p>
              </div>
              <div className="cart-item-quantity">
                <button
                  className="quantity-btn"
                  onClick={() => handleQuantityChange(item.id, -1)}
                >
                  -
                </button>
                <span className="quantity-value">{item.quantity}</span>
                <button
                  className="quantity-btn"
                  onClick={() => handleQuantityChange(item.id, 1)}
                >
                  +
                </button>
              </div>
              <div className="cart-item-total">
                <p className="item-total-price">
                  ₹{(getUnitPrice(item) * item.quantity).toFixed(2)}
                </p>
              </div>
              <button
                className="remove-item-button"
                onClick={() => runAction(() => removeFromCart(item.id))}
                aria-label="Remove item"
              >
                ×
              </button>
            </div>
          ))}
        </div>

        {/* Cart Summary */}
        <div className="cart-summary">
          <div className="summary-row">
            <span className="summary-label">Subtotal:</span>
            <span className="summary-value">₹{getTotalPrice().toFixed(2)}</span>
          </div>
          <div className="summary-row">
            <span className="summary-label">Shipping:</span>
            <span className="summary-value">Free</span>
          </div>
          <div className="summary-row total">
            <span className="summary-label">Total:</span>
            <span className="summary-value">₹{getTotalPrice().toFixed(2)}</span>
          </div>
          <button className="checkout-button" onClick={handleCheckout}>
            Proceed to Checkout
          </button>
        </div>
      </div>
    </div>
  );
};

export { Cart };
