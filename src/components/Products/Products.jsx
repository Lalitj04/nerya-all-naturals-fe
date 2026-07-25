import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import PropTypes from 'prop-types';
import { Spinner, ErrorMessage } from '../common';
import './Products.css';

const Products = ({ products = [], loading = false, error = null }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const scrollContainerRef = useRef(null);
  const navigate = useNavigate();

  const handleScroll = (direction) => {
    const container = scrollContainerRef.current;
    if (!container) return;

    const cardWidth = container.querySelector('.product-card')?.offsetWidth || 300;
    const gap = 24; // 1.5rem gap
    const scrollAmount = cardWidth + gap;

    if (direction === 'left') {
      container.scrollBy({ left: -scrollAmount, behavior: 'smooth' });
    } else {
      container.scrollBy({ left: scrollAmount, behavior: 'smooth' });
    }
  };

  const handleDotClick = (index) => {
    const container = scrollContainerRef.current;
    if (!container) return;

    const cardWidth = container.querySelector('.product-card')?.offsetWidth || 300;
    const gap = 24;
    const scrollAmount = (cardWidth + gap) * index;

    container.scrollTo({ left: scrollAmount, behavior: 'smooth' });
    setCurrentIndex(index);
  };

  const handleScrollUpdate = () => {
    const container = scrollContainerRef.current;
    if (!container) return;

    const cardWidth = container.querySelector('.product-card')?.offsetWidth || 300;
    const gap = 24;
    const currentScroll = container.scrollLeft;
    const index = Math.round(currentScroll / (cardWidth + gap));
    
    setCurrentIndex(index);
  };

  return (
    <section className="products-section" id="products">
      <div className="products-header">
        <h2 className="products-title">Shop by Category</h2>
        <p className="products-subtitle">Explore our natural product categories</p>
      </div>

      {loading && <Spinner label="Loading categories…" />}
      {!loading && error && <ErrorMessage error={error} />}

      {!loading && !error && (
      <>
      <div className="products-container">
        <button 
          className="scroll-button scroll-left" 
          onClick={() => handleScroll('left')}
          aria-label="Scroll left"
        >
          ←
        </button>

        <div 
          className="products-scroll" 
          ref={scrollContainerRef}
          onScroll={handleScrollUpdate}
        >
          {products.map((product) => (
            <div
              key={product.id}
              className="product-card"
              onClick={() => navigate(`/products/${product.id}`)}
            >
              <div className="product-image">
                <img src={product.image} alt={product.name} />
              </div>
              <div className="product-info">
                <h3 className="product-name">{product.name}</h3>
                <p className="product-description">{product.description}</p>
                <button
                  className="product-explore-button"
                  onClick={(e) => {
                    e.stopPropagation();
                    navigate(`/products/${product.id}`);
                  }}
                >
                  Explore
                </button>
              </div>
            </div>
          ))}
        </div>

        <button 
          className="scroll-button scroll-right" 
          onClick={() => handleScroll('right')}
          aria-label="Scroll right"
        >
          →
        </button>
      </div>

      <div className="scroll-dots">
        {products.map((product, index) => (
          <button
            key={product.id}
            className={`dot ${index === currentIndex ? 'active' : ''}`}
            onClick={() => handleDotClick(index)}
            aria-label={`Go to category ${index + 1}`}
          />
        ))}
      </div>
      </>
      )}
    </section>
  );
};

Products.propTypes = {
  products: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.oneOfType([PropTypes.number, PropTypes.string]).isRequired,
      name: PropTypes.string.isRequired,
      description: PropTypes.string,
      image: PropTypes.string,
    })
  ),
  loading: PropTypes.bool,
  error: PropTypes.oneOfType([PropTypes.string, PropTypes.object]),
};

export { Products };

