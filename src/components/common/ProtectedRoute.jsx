import PropTypes from 'prop-types';
import { Navigate } from 'react-router-dom';
import { useUser } from '../../context/UserContext';
import Spinner from './Spinner';

export const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, loading } = useUser();

  if (loading) return <Spinner fullPage label="Checking session…" />;
  if (!isAuthenticated) return <Navigate to="/login" replace />;

  return children;
};

ProtectedRoute.propTypes = {
  children: PropTypes.node.isRequired,
};

export const AdminRoute = ({ children }) => {
  const { isAuthenticated, isAdmin, loading } = useUser();

  if (loading) return <Spinner fullPage label="Checking session…" />;
  if (!isAuthenticated || !isAdmin) return <Navigate to="/" replace />;

  return children;
};

AdminRoute.propTypes = {
  children: PropTypes.node.isRequired,
};
