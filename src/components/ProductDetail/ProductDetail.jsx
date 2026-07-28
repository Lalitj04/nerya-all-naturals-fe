import { useParams, useNavigate } from 'react-router-dom';
import { useState, useEffect, useCallback } from 'react';
import PropTypes from 'prop-types';
import { useProducts } from '../../context/ProductsContext';
import { useCart } from '../../context/CartContext';
import { useUser } from '../../context/UserContext';
import * as reviewsService from '../../services/reviewsService';
import { Spinner, ErrorMessage } from '../common';
import './ProductDetail.css';

const formatPrice = (value) =>
  typeof value === 'number' ? `₹${value.toFixed(2)}` : value ?? '';

const Stars = ({ rating = 0 }) => {
  const rounded = Math.round(rating);
  return (
    <span className="stars" aria-label={`${rating} out of 5`}>
      {'★'.repeat(rounded)}
      {'☆'.repeat(5 - rounded)}
    </span>
  );
};

const REVIEWS_PAGE_SIZE = 5;

const ProductDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { getProductById } = useProducts();
  const { addToCart } = useCart();
  const { isAuthenticated, isAdmin } = useUser();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [activeImage, setActiveImage] = useState(0);
  const [cartMessage, setCartMessage] = useState(null);
  const [cartError, setCartError] = useState(null);
  const [addingToCart, setAddingToCart] = useState(false);

  // Reviews state
  const [reviews, setReviews] = useState([]);
  const [reviewsPage, setReviewsPage] = useState({ totalPages: 0, last: true });
  const [reviewsPageNum, setReviewsPageNum] = useState(0);
  const [reviewsLoading, setReviewsLoading] = useState(false);
  const [reviewForm, setReviewForm] = useState({ rating: 5, title: '', comment: '' });
  const [reviewSubmitting, setReviewSubmitting] = useState(false);
  const [reviewError, setReviewError] = useState(null);
  const [isEditing, setIsEditing] = useState(false);

  const loadProduct = useCallback(() => {
    setLoading(true);
    setError(null);
    getProductById(id)
      .then((data) => {
        setProduct(data);
        setActiveImage(0);
      })
      .catch((err) => setError(err.apiError || { message: 'Product not found' }))
      .finally(() => setLoading(false));
  }, [id, getProductById]);

  const loadReviews = useCallback(
    (pageNum) => {
      setReviewsLoading(true);
      reviewsService
        .getReviews(id, { page: pageNum, size: REVIEWS_PAGE_SIZE, sort: 'createdAt,desc' })
        .then((data) => {
          setReviews(data.content || []);
          setReviewsPage(data);
        })
        .catch(() => setReviews([]))
        .finally(() => setReviewsLoading(false));
    },
    [id]
  );

  useEffect(() => {
    loadProduct();
  }, [loadProduct]);

  useEffect(() => {
    loadReviews(reviewsPageNum);
  }, [loadReviews, reviewsPageNum]);

  if (loading) {
    return (
      <div className="product-detail-page">
        <Spinner fullPage label="Loading product…" />
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="product-detail-page">
        <div className="product-not-found">
          <ErrorMessage error={error || 'Product not found'} />
          <button onClick={() => navigate('/')} className="back-button">
            Go Home
          </button>
        </div>
      </div>
    );
  }

  const images =
    product.images && product.images.length > 0
      ? product.images
      : product.primaryImageUrl
        ? [{ id: 'primary', publicUrl: product.primaryImageUrl, altText: product.name }]
        : [];

  const stock = product.quantity ?? 0;
  // Trust the server-computed `inStock` flag as authoritative. `quantity` on the
  // ProductResponse can lag inventory (stock lives in the inventory table), so
  // only fall back to it when the API doesn't send `inStock` at all.
  const outOfStock =
    product.inStock === false || (product.inStock == null && stock <= 0);
  // Use quantity as a soft cap when known; otherwise let the server enforce the
  // real limit via a 409 INSUFFICIENT_STOCK on add-to-cart.
  const maxQuantity = stock > 0 ? Math.max(1, Math.min(10, stock)) : 10;
  const hasDiscount = product.price > product.sellingPrice;

  const handleQuantityChange = (delta) => {
    const next = quantity + delta;
    if (next >= 1 && next <= maxQuantity) setQuantity(next);
  };

  const handleAddToCart = async () => {
    setAddingToCart(true);
    setCartError(null);
    setCartMessage(null);
    try {
      await addToCart(product, quantity);
      setCartMessage(`${product.name} added to cart!`);
    } catch (err) {
      const apiError = err.apiError || err;
      setCartError(
        apiError?.code === 'INSUFFICIENT_STOCK'
          ? apiError.message || 'Not enough stock available for this quantity.'
          : apiError?.message || 'Could not add to cart. Please try again.'
      );
    } finally {
      setAddingToCart(false);
    }
  };

  const submitReview = async (e) => {
    e.preventDefault();
    setReviewSubmitting(true);
    setReviewError(null);
    const payload = {
      rating: Number(reviewForm.rating),
      title: reviewForm.title.trim(),
      comment: reviewForm.comment.trim(),
    };
    try {
      if (isEditing) {
        await reviewsService.updateReview(id, payload);
      } else {
        await reviewsService.createReview(id, payload);
      }
      setReviewForm({ rating: 5, title: '', comment: '' });
      setIsEditing(false);
      setReviewsPageNum(0);
      loadReviews(0);
      loadProduct(); // refresh averageRating/totalReviews
    } catch (err) {
      const apiErr = err.apiError || { message: 'Failed to submit review' };
      // 409 => already reviewed: switch into edit mode.
      if (apiErr.status === 409) {
        setIsEditing(true);
        apiErr.message = 'You already reviewed this product. Editing your review.';
      }
      setReviewError(apiErr);
    } finally {
      setReviewSubmitting(false);
    }
  };

  const moderateReview = async (reviewId) => {
    if (!window.confirm('Delete this review (moderation)?')) return;
    setReviewError(null);
    try {
      await reviewsService.deleteReviewAdmin(reviewId);
      loadReviews(reviewsPageNum);
      loadProduct();
    } catch (err) {
      setReviewError(err.apiError || { message: 'Failed to delete review' });
    }
  };

  const deleteMyReview = async () => {
    if (!window.confirm('Delete your review?')) return;
    try {
      await reviewsService.deleteReview(id);
      setReviewForm({ rating: 5, title: '', comment: '' });
      setIsEditing(false);
      setReviewsPageNum(0);
      loadReviews(0);
      loadProduct();
    } catch (err) {
      setReviewError(err.apiError || { message: 'Failed to delete review' });
    }
  };

  return (
    <div className="product-detail-page">
      <section className="product-detail-header">
        <div className="header-content">
          <button onClick={() => navigate(-1)} className="back-button">
            ← Back
          </button>
        </div>
      </section>

      <section className="product-detail-content">
        <div className="product-detail-container">
          {/* Images */}
          <div className="product-images">
            <div className="main-image">
              {images[activeImage] ? (
                <img
                  src={images[activeImage].publicUrl}
                  alt={images[activeImage].altText || product.name}
                />
              ) : (
                <div className="image-placeholder">No image</div>
              )}
            </div>
            {images.length > 1 && (
              <div className="thumbnail-images">
                {images.map((img, idx) => (
                  <img
                    key={img.id ?? idx}
                    src={img.publicUrl}
                    alt={img.altText || product.name}
                    className={`thumbnail ${idx === activeImage ? 'active' : ''}`}
                    onClick={() => setActiveImage(idx)}
                  />
                ))}
              </div>
            )}
          </div>

          {/* Info */}
          <div className="product-info">
            <span className="product-category">{product.categoryName}</span>
            <h1 className="product-title">{product.name}</h1>
            {product.brand && <p className="product-brand">by {product.brand}</p>}

            {product.totalReviews > 0 && (
              <div className="product-rating">
                <Stars rating={product.averageRating} />
                <span className="rating-count">
                  {product.averageRating?.toFixed(1)} ({product.totalReviews} review
                  {product.totalReviews === 1 ? '' : 's'})
                </span>
              </div>
            )}

            {product.shortDescription && (
              <p className="product-description">{product.shortDescription}</p>
            )}

            <p className="product-stock">
              {outOfStock ? 'Out of stock' : `In stock: ${stock}`}
            </p>

            {/* Price */}
            <div className="price-section">
              <span className="product-price">{formatPrice(product.sellingPrice)}</span>
              {hasDiscount && (
                <>
                  <span className="original-price">{formatPrice(product.price)}</span>
                  {product.discountPercentage > 0 && (
                    <span className="discount-badge">
                      {product.discountPercentage}% OFF
                    </span>
                  )}
                </>
              )}
            </div>

            {product.weight && (
              <p className="product-weight">Weight/Size: {product.weight}</p>
            )}

            {product.tags && product.tags.length > 0 && (
              <div className="product-tags">
                {product.tags.map((tag) => (
                  <span key={tag} className="product-tag">
                    {tag}
                  </span>
                ))}
              </div>
            )}

            {/* Quantity */}
            <div className="quantity-section">
              <label>Quantity:</label>
              <div className="quantity-controls">
                <button
                  className="quantity-btn"
                  onClick={() => handleQuantityChange(-1)}
                  disabled={quantity <= 1}
                >
                  -
                </button>
                <span className="quantity-value">{quantity}</span>
                <button
                  className="quantity-btn"
                  onClick={() => handleQuantityChange(1)}
                  disabled={quantity >= maxQuantity}
                >
                  +
                </button>
              </div>
            </div>

            <div className="action-buttons">
              <button
                className="add-to-cart-btn"
                onClick={handleAddToCart}
                disabled={outOfStock || addingToCart}
              >
                {addingToCart ? 'Adding…' : 'Add to Cart'}
              </button>
              <button
                className="buy-now-btn"
                onClick={handleAddToCart}
                disabled={outOfStock || addingToCart}
              >
                Buy Now
              </button>
            </div>
            {cartError && <ErrorMessage error={cartError} />}
            {cartMessage && (
              <p className="cart-success-message" role="status">{cartMessage}</p>
            )}
          </div>
        </div>

        {/* Description tab */}
        {product.longDescription && (
          <div className="product-tabs">
            <div className="tab-content">
              <h3>Product Details</h3>
              <p>{product.longDescription}</p>
            </div>
          </div>
        )}

        {/* Reviews (T20) */}
        <div className="product-reviews">
          <h3>Customer Reviews</h3>

          {isAuthenticated ? (
            <form className="review-form" onSubmit={submitReview}>
              <h4>{isEditing ? 'Edit your review' : 'Write a review'}</h4>
              {reviewError && <ErrorMessage error={reviewError} />}
              <label className="review-field">
                Rating:
                <select
                  value={reviewForm.rating}
                  onChange={(e) =>
                    setReviewForm((f) => ({ ...f, rating: e.target.value }))
                  }
                >
                  {[5, 4, 3, 2, 1].map((r) => (
                    <option key={r} value={r}>
                      {r} star{r === 1 ? '' : 's'}
                    </option>
                  ))}
                </select>
              </label>
              <input
                className="review-field"
                type="text"
                placeholder="Title (optional)"
                maxLength={1000}
                value={reviewForm.title}
                onChange={(e) =>
                  setReviewForm((f) => ({ ...f, title: e.target.value }))
                }
              />
              <textarea
                className="review-field"
                placeholder="Share your thoughts…"
                rows={3}
                value={reviewForm.comment}
                onChange={(e) =>
                  setReviewForm((f) => ({ ...f, comment: e.target.value }))
                }
              />
              <div className="review-form-actions">
                <button
                  type="submit"
                  className="add-to-cart-btn"
                  disabled={reviewSubmitting}
                >
                  {reviewSubmitting
                    ? 'Submitting…'
                    : isEditing
                      ? 'Update review'
                      : 'Submit review'}
                </button>
                {isEditing && (
                  <button
                    type="button"
                    className="buy-now-btn"
                    onClick={deleteMyReview}
                  >
                    Delete my review
                  </button>
                )}
              </div>
            </form>
          ) : (
            <p className="review-login-hint">
              <button className="link-button" onClick={() => navigate('/login')}>
                Log in
              </button>{' '}
              to write a review.
            </p>
          )}

          {reviewsLoading ? (
            <Spinner label="Loading reviews…" />
          ) : reviews.length === 0 ? (
            <p className="no-reviews">No reviews yet. Be the first!</p>
          ) : (
            <>
              <ul className="review-list">
                {reviews.map((review) => (
                  <li key={review.id} className="review-item">
                    <div className="review-item-head">
                      <strong>{review.customerName}</strong>
                      <Stars rating={review.rating} />
                      {review.verifiedPurchase && (
                        <span className="verified-badge">Verified purchase</span>
                      )}
                      {isAdmin && (
                        <button
                          type="button"
                          className="review-moderate-btn"
                          onClick={() => moderateReview(review.id)}
                        >
                          Delete
                        </button>
                      )}
                    </div>
                    {review.title && <p className="review-title">{review.title}</p>}
                    {review.comment && (
                      <p className="review-comment">{review.comment}</p>
                    )}
                  </li>
                ))}
              </ul>

              {reviewsPage.totalPages > 1 && (
                <div className="pagination">
                  <button
                    type="button"
                    className="pagination-btn"
                    disabled={reviewsPageNum <= 0}
                    onClick={() => setReviewsPageNum((p) => p - 1)}
                  >
                    ← Prev
                  </button>
                  <span className="pagination-info">
                    Page {reviewsPageNum + 1} of {reviewsPage.totalPages}
                  </span>
                  <button
                    type="button"
                    className="pagination-btn"
                    disabled={reviewsPage.last}
                    onClick={() => setReviewsPageNum((p) => p + 1)}
                  >
                    Next →
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </section>
    </div>
  );
};

Stars.propTypes = {
  rating: PropTypes.number,
};

export { ProductDetail };
