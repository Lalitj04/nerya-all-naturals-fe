import { useParams, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { useProducts } from '../../context/ProductsContext';
import { useCart } from '../../context/CartContext';
import './ProductDetail.css';

const ProductDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [quantity, setQuantity] = useState(1);
  const { addToCart } = useCart();
  const { getProductById } = useProducts();

  const product = getProductById(id);

  if (!product) {
    return (
      <div className="product-detail-page">
        <div className="product-not-found">
          <h2>Product Not Found</h2>
          <button onClick={() => navigate('/')} className="back-button">
            Go Home
          </button>
        </div>
      </div>
    );
  }

  const handleAddToCart = () => {
    addToCart(product, quantity);
    alert(`${product.name} added to cart!`);
  };

  const stock = product.inventory ?? 0;
  const maxQuantity = Math.min(10, stock);
  const outOfStock = stock <= 0;

  const handleQuantityChange = (delta) => {
    const newQuantity = quantity + delta;
    if (newQuantity >= 1 && newQuantity <= maxQuantity) {
      setQuantity(newQuantity);
    }
  };

  return (
    <div className="product-detail-page">
      {/* Header */}
      <section className="product-detail-header">
        <div className="header-content">
          <button onClick={() => navigate(-1)} className="back-button">
            ← Back
          </button>
        </div>
      </section>

      {/* Product Details */}
      <section className="product-detail-content">
        <div className="product-detail-container">
          {/* Product Images */}
          <div className="product-images">
            <div className="main-image">
              <img src={product.image?.default ?? product.image} alt={product.name} />
            </div>
            <div className="thumbnail-images">
              <img src={product.image?.default ?? product.image} alt={product.name} className="thumbnail active" />
              <img src={product.image?.default ?? product.image} alt={product.name} className="thumbnail" />
              <img src={product.image?.default ?? product.image} alt={product.name} className="thumbnail" />
            </div>
          </div>

          {/* Product Info */}
          <div className="product-info">
            <span className="product-category">{product.category}</span>
            <h1 className="product-title">{product.name}</h1>
            <p className="product-description">{product.description}</p>
            {typeof stock === 'number' && (
              <p className="product-stock">{outOfStock ? 'Out of stock' : `In stock: ${stock}`}</p>
            )}

            {/* Offers */}
            <div className="offers-section">
              <h3 className="offers-title">Special Offers</h3>
              <div className="offer-item">
                <span className="offer-icon">🎁</span>
                <span className="offer-text">Buy 2 Get 1 Free</span>
              </div>
              <div className="offer-item">
                <span className="offer-icon">💰</span>
                <span className="offer-text">Free Shipping on orders above $50</span>
              </div>
              <div className="offer-item">
                <span className="offer-icon">✨</span>
                <span className="offer-text">100% Natural & Organic</span>
              </div>
            </div>

            {/* Price */}
            <div className="price-section">
              <span className="product-price">{product.price}</span>
              <span className="original-price">$39.99</span>
              <span className="discount-badge">25% OFF</span>
            </div>

            {/* Quantity Selector */}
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

            {/* Action Buttons */}
            <div className="action-buttons">
              <button className="add-to-cart-btn" onClick={handleAddToCart} disabled={outOfStock}>
                Add to Cart
              </button>
              <button className="buy-now-btn" onClick={handleAddToCart} disabled={outOfStock}>
                Buy Now
              </button>
            </div>

            {/* Additional Info */}
            <div className="additional-info">
              <div className="info-item">
                <span className="info-label">Delivery:</span>
                <span className="info-value">2-3 Business Days</span>
              </div>
              <div className="info-item">
                <span className="info-label">Return Policy:</span>
                <span className="info-value">30 Days Return</span>
              </div>
              <div className="info-item">
                <span className="info-label">Warranty:</span>
                <span className="info-value">6 Months</span>
              </div>
            </div>
          </div>
        </div>

        {/* Product Details Tabs */}
        <div className="product-tabs">
          <div className="tab-content">
            <h3>Product Details</h3>
            <p>
              This premium product is carefully crafted using only the finest natural ingredients. 
              Each batch is tested for quality and purity to ensure you receive the best possible product.
            </p>
            <p>
              Our commitment to natural and organic ingredients means you can trust this product 
              to be gentle on your skin and free from harmful chemicals.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};

export { ProductDetail };

