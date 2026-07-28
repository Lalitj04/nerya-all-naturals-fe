import { useParams, useNavigate } from 'react-router-dom';
import { useState, useEffect, useCallback } from 'react';
import { useProducts } from '../../context/ProductsContext';
import { useCategories } from '../../context/CategoriesContext';
import { Spinner, ErrorMessage } from '../common';
import './ProductListing.css';

const PAGE_SIZE = 12;

const formatPrice = (value) =>
  typeof value === 'number'
    ? `₹${value.toFixed(2)}`
    : value ?? '';

const ProductListing = () => {
  const { categoryId } = useParams();
  const navigate = useNavigate();
  const { products, pageInfo, loading, error, fetchProducts } = useProducts();
  const { getCategoryName } = useCategories();

  // Filter form state (draft) vs. applied filters.
  const [q, setQ] = useState('');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [inStockOnly, setInStockOnly] = useState(false);
  const [page, setPage] = useState(0);

  const numericCategoryId = categoryId ? Number(categoryId) : undefined;

  const load = useCallback(
    (pageNum) => {
      const params = { page: pageNum, size: PAGE_SIZE };
      if (numericCategoryId) params.categoryId = numericCategoryId;
      if (q.trim()) params.q = q.trim();
      if (minPrice !== '') params.minPrice = Number(minPrice);
      if (maxPrice !== '') params.maxPrice = Number(maxPrice);
      if (inStockOnly) params.inStock = true;
      fetchProducts(params).catch(() => {});
    },
    [numericCategoryId, q, minPrice, maxPrice, inStockOnly, fetchProducts]
  );

  // Reset to first page and fetch whenever the category changes.
  useEffect(() => {
    setPage(0);
    const params = { page: 0, size: PAGE_SIZE };
    if (numericCategoryId) params.categoryId = numericCategoryId;
    fetchProducts(params).catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [numericCategoryId]);

  const handleApplyFilters = (e) => {
    e.preventDefault();
    setPage(0);
    load(0);
  };

  const handleResetFilters = () => {
    setQ('');
    setMinPrice('');
    setMaxPrice('');
    setInStockOnly(false);
    setPage(0);
    const params = { page: 0, size: PAGE_SIZE };
    if (numericCategoryId) params.categoryId = numericCategoryId;
    fetchProducts(params).catch(() => {});
  };

  const goToPage = (pageNum) => {
    setPage(pageNum);
    load(pageNum);
  };

  const categoryTitle = numericCategoryId
    ? getCategoryName(numericCategoryId)
    : 'All Products';

  const handleProductClick = (productId) => navigate(`/product/${productId}`);

  return (
    <div className="product-listing-page">
      <section className="product-listing-header">
        <div className="header-content">
          <button onClick={() => navigate('/')} className="back-button">
            ← Back to Home
          </button>
          <h1 className="listing-title">{categoryTitle}</h1>
          <p className="listing-subtitle">
            {pageInfo.totalElements} product
            {pageInfo.totalElements === 1 ? '' : 's'} available
          </p>
        </div>
      </section>

      <section className="product-listing-content">
        <form className="product-filters" onSubmit={handleApplyFilters}>
          <input
            type="search"
            className="filter-input"
            placeholder="Search products…"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
          <input
            type="number"
            className="filter-input filter-input--price"
            placeholder="Min ₹"
            min={0}
            value={minPrice}
            onChange={(e) => setMinPrice(e.target.value)}
          />
          <input
            type="number"
            className="filter-input filter-input--price"
            placeholder="Max ₹"
            min={0}
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
          />
          <label className="filter-checkbox">
            <input
              type="checkbox"
              checked={inStockOnly}
              onChange={(e) => setInStockOnly(e.target.checked)}
            />
            In stock only
          </label>
          <button type="submit" className="filter-apply">
            Apply
          </button>
          <button
            type="button"
            className="filter-reset"
            onClick={handleResetFilters}
          >
            Reset
          </button>
        </form>

        {loading && <Spinner label="Loading products…" />}

        {!loading && error && (
          <ErrorMessage error={error} onRetry={() => load(page)} />
        )}

        {!loading && !error && products.length === 0 && (
          <div className="product-not-found">
            <h2>No products found</h2>
            <p>Try adjusting your filters.</p>
          </div>
        )}

        {!loading && !error && products.length > 0 && (
          <>
            <div className="products-grid">
              {products.map((product) => (
                <div
                  key={product.id}
                  className="product-item"
                  onClick={() => handleProductClick(product.id)}
                >
                  <div className="product-item-image">
                    <img
                      src={product.primaryImageUrl || product.images?.[0]?.publicUrl}
                      alt={product.name}
                    />
                    {product.inStock === false && (
                      <span className="product-item-badge">Out of stock</span>
                    )}
                  </div>
                  <div className="product-item-info">
                    <h3 className="product-item-name">{product.name}</h3>
                    <p className="product-item-description">
                      {product.shortDescription}
                    </p>
                    <p className="product-item-price">
                      {formatPrice(product.sellingPrice)}
                      {product.price > product.sellingPrice && (
                        <span className="product-item-mrp">
                          {formatPrice(product.price)}
                        </span>
                      )}
                    </p>
                    <button
                      className="product-add-to-cart"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleProductClick(product.id);
                      }}
                    >
                      View Details
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {pageInfo.totalPages > 1 && (
              <div className="pagination">
                <button
                  type="button"
                  className="pagination-btn"
                  disabled={page <= 0}
                  onClick={() => goToPage(page - 1)}
                >
                  ← Prev
                </button>
                <span className="pagination-info">
                  Page {page + 1} of {pageInfo.totalPages}
                </span>
                <button
                  type="button"
                  className="pagination-btn"
                  disabled={pageInfo.last}
                  onClick={() => goToPage(page + 1)}
                >
                  Next →
                </button>
              </div>
            )}
          </>
        )}
      </section>
    </div>
  );
};

export { ProductListing };
