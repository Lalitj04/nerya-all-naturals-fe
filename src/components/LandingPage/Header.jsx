import { Link } from 'react-router-dom';
import { useUser } from '../../context/UserContext';
import { useCart } from '../../context/CartContext';
import logoImage from '../../assets/images/logo/nerya_logo_bg.png';
import './Header.css';

const Header = () => {
  const { user, logout, isAuthenticated, isAdmin } = useUser();
  const { getTotalItems } = useCart();

  return (
    <header className="header">
      <nav className="nav-container">
        <div className="logo">
          <Link to="/">
            <img src={logoImage} alt="Nerya All Naturals" className="logo-image" />
          </Link>
        </div>
        <ul className="nav-links">
          <li><Link to="/">Home</Link></li>
          <li><Link to="/about">About</Link></li>
          <li><a href="#products">Products</a></li>
          <li><a href="#contact">Contact</a></li>
          {isAdmin && <li><Link to="/admin">Admin</Link></li>}
        </ul>
        <div className="header-actions">
          <Link to="/cart" className="cart-icon-container">
            <span className="cart-icon">🛒</span>
            {getTotalItems() > 0 && (
              <span className="cart-badge">{getTotalItems()}</span>
            )}
          </Link>
          <div className="header-auth">
            {isAuthenticated ? (
              <div className="user-info">
                <div className="user-avatar">
                  <div className="avatar-placeholder">
                    {user?.username?.charAt(0).toUpperCase() || 'U'}
                  </div>
                </div>
                <Link to="/profile" className="user-name">{user?.username}</Link>
                <Link to="/orders" className="header-link">Orders</Link>
                <button className="logout-button" onClick={logout}>
                  Logout
                </button>
              </div>
            ) : (
              <Link to="/login" className="auth-toggle-button">
                Login / Sign Up
              </Link>
            )}
          </div>
        </div>
      </nav>
    </header>
  );
};

export { Header };


