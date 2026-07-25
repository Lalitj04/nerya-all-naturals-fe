import {
  createContext,
  useContext,
  useState,
  useCallback,
} from 'react';
import PropTypes from 'prop-types';
import * as productsService from '../services/productsService';

/**
 * Catalog products backed by the real API (T16).
 * - `fetchProducts(params)` hits `GET /api/products` (q/categoryId/minPrice/
 *   maxPrice/inStock/page/size/sort) and stores the `PagedResponse` envelope.
 * - `getProductById(id)` hits `GET /api/products/{id}`.
 * - Admin CRUD wrappers call the `/api/products/admin` endpoints.
 * No more mock data or `localStorage` persistence.
 */
const ProductsContext = createContext();

export const useProducts = () => {
  const ctx = useContext(ProductsContext);
  if (!ctx) throw new Error('useProducts must be used within ProductsProvider');
  return ctx;
};

const emptyPage = {
  content: [],
  page: 0,
  size: 20,
  totalElements: 0,
  totalPages: 0,
  last: true,
};

export const ProductsProvider = ({ children }) => {
  const [page, setPage] = useState(emptyPage);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchProducts = useCallback(async (params = {}) => {
    setLoading(true);
    setError(null);
    try {
      const data = await productsService.getProducts(params);
      // The backend returns a PagedResponse envelope; tolerate a bare array too.
      const normalized = Array.isArray(data)
        ? { ...emptyPage, content: data, totalElements: data.length }
        : data;
      setPage(normalized);
      return normalized;
    } catch (err) {
      const apiError = err.apiError || { message: 'Failed to load products' };
      setError(apiError);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const getProductById = useCallback(
    (id) => productsService.getProduct(id),
    []
  );

  // --- Admin CRUD (used by the Admin panel until its Phase 7 rewrite) ---
  const addProduct = useCallback((payload) => productsService.createProduct(payload), []);

  const updateProduct = useCallback(
    (id, payload) => productsService.updateProduct(id, payload),
    []
  );

  const deleteProduct = useCallback((id) => productsService.deleteProduct(id), []);

  const getAllProductsAdmin = useCallback(
    (params) => productsService.getAllProductsAdmin(params),
    []
  );

  const value = {
    products: page.content,
    pageInfo: page,
    loading,
    error,
    fetchProducts,
    getProductById,
    addProduct,
    updateProduct,
    deleteProduct,
    getAllProductsAdmin,
  };

  return (
    <ProductsContext.Provider value={value}>{children}</ProductsContext.Provider>
  );
};

ProductsProvider.propTypes = {
  children: PropTypes.node.isRequired,
};
