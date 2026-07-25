import { useParams, useNavigate } from 'react-router-dom';
import PropTypes from 'prop-types';
import { useProducts } from '../../context/ProductsContext';
import './ProductListing.css';

const ProductListing = () => {
  const { category } = useParams();
  const navigate = useNavigate();
  const { getProductsByCategory, getCategoryTitle } = useProducts();

  const handleProductClick = (productId) => {
    navigate(`/product/${productId}`);
  };

  const categoryProducts = getProductsByCategory(category);
  const categoryTitle = getCategoryTitle(category);

  if (!categoryProducts || categoryProducts.length === 0) {
    return (
      <div className="product-listing-page">
        <div className="product-not-found">
          <h2>No products found for this category</h2>
          <button onClick={() => navigate('/')} className="back-button">
            Go Home
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="product-listing-page">
      {/* Header Section */}
      <section className="product-listing-header">
        <div className="header-content">
          <button onClick={() => navigate('/')} className="back-button">
            ← Back to Home
          </button>
          <h1 className="listing-title">{categoryTitle}</h1>
          <p className="listing-subtitle">{categoryProducts.length} products available</p>
        </div>
      </section>

      {/* Products Grid */}
      <section className="product-listing-content">
        <div className="products-grid">
          {categoryProducts.map((product) => (
            <div 
              key={product.id} 
              className="product-item"
              onClick={() => handleProductClick(product.id)}
            >
              <div className="product-item-image">
                <img src={product.image?.default ?? product.image} alt={product.name} />
              </div>
              <div className="product-item-info">
                <h3 className="product-item-name">{product.name}</h3>
                <p className="product-item-description">{product.description}</p>
                <p className="product-item-price">{product.price}</p>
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
      </section>
    </div>
  );
};

ProductListing.propTypes = {};

export { ProductListing };

