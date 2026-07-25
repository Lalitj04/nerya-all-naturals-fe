import { Link } from 'react-router-dom';
import { useUser } from '../../context/UserContext';
import { useCart } from '../../context/CartContext';
import logoImage from '../../assets/images/logo/nerya_logo_bg.png';
import './Header.css';

const Header = () => {
  const { user, logout, isAuthenticated } = useUser();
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
          <li><Link to="/admin">Admin</Link></li>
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
                  {user?.avatar ? (
                    <img src={user.avatar} alt={user.name} />
                  ) : (
                    <div className="avatar-placeholder">
                      {user?.name?.charAt(0).toUpperCase() || 'U'}
                    </div>
                  )}
                </div>
                <span className="user-name">{user?.name}</span>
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


