import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
} from 'react';
import PropTypes from 'prop-types';
import * as categoriesService from '../services/categoriesService';

/**
 * Single source of truth for catalog categories (T15).
 * Fetches `GET /api/categories` (all active) once on mount and exposes
 * lookup helpers, so category names/slugs are no longer hardcoded in
 * ProductsContext, data/products.js or Admin.jsx.
 */
const CategoriesContext = createContext();

export const useCategories = () => {
  const ctx = useContext(CategoriesContext);
  if (!ctx) {
    throw new Error('useCategories must be used within CategoriesProvider');
  }
  return ctx;
};

export const CategoriesProvider = ({ children }) => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchCategories = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await categoriesService.getCategories();
      setCategories(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.apiError || { message: 'Failed to load categories' });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  const getParentCategories = useCallback(
    () => categories.filter((c) => c.parentId == null),
    [categories]
  );

  const getCategoryById = useCallback(
    (id) => categories.find((c) => c.id === Number(id)),
    [categories]
  );

  const getCategoryName = useCallback(
    (id) => getCategoryById(id)?.name || 'Products',
    [getCategoryById]
  );

  // Admin CRUD wrappers — refetch so the shared list stays in sync.
  const createCategory = useCallback(
    async (payload) => {
      const created = await categoriesService.createCategory(payload);
      await fetchCategories();
      return created;
    },
    [fetchCategories]
  );

  const updateCategory = useCallback(
    async (id, payload) => {
      const updated = await categoriesService.updateCategory(id, payload);
      await fetchCategories();
      return updated;
    },
    [fetchCategories]
  );

  const deleteCategory = useCallback(
    async (id) => {
      await categoriesService.deleteCategory(id);
      await fetchCategories();
    },
    [fetchCategories]
  );

  const value = {
    categories,
    loading,
    error,
    refresh: fetchCategories,
    getParentCategories,
    getCategoryById,
    getCategoryName,
    createCategory,
    updateCategory,
    deleteCategory,
  };

  return (
    <CategoriesContext.Provider value={value}>
      {children}
    </CategoriesContext.Provider>
  );
};

CategoriesProvider.propTypes = {
  children: PropTypes.node.isRequired,
};
