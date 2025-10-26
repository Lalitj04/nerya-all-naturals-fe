import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import PropTypes from 'prop-types';
import './Blog.css';

const Blog = ({ blogs = [] }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const scrollContainerRef = useRef(null);
  const navigate = useNavigate();

  const handleScroll = (direction) => {
    const container = scrollContainerRef.current;
    if (!container) return;

    const cardWidth = container.querySelector('.blog-card')?.offsetWidth || 350;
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

    const cardWidth = container.querySelector('.blog-card')?.offsetWidth || 350;
    const gap = 24;
    const scrollAmount = (cardWidth + gap) * index;

    container.scrollTo({ left: scrollAmount, behavior: 'smooth' });
    setCurrentIndex(index);
  };

  const handleScrollUpdate = () => {
    const container = scrollContainerRef.current;
    if (!container) return;

    const cardWidth = container.querySelector('.blog-card')?.offsetWidth || 350;
    const gap = 24;
    const currentScroll = container.scrollLeft;
    const index = Math.round(currentScroll / (cardWidth + gap));
    
    setCurrentIndex(index);
  };

  return (
    <section className="blog-section">
      <div className="blog-header">
        <h2 className="blog-title">Latest Blog Posts</h2>
        <p className="blog-subtitle">Read our latest articles and tips</p>
      </div>

      <div className="blog-container">
        <button 
          className="blog-scroll-button blog-scroll-left" 
          onClick={() => handleScroll('left')}
          aria-label="Scroll left"
        >
          ←
        </button>

        <div 
          className="blog-scroll" 
          ref={scrollContainerRef}
          onScroll={handleScrollUpdate}
        >
          {blogs.map((blog, index) => (
            <div 
              key={index} 
              className="blog-card"
            >
              <div className="blog-image">
                <img src={blog.image} alt={blog.title} />
              </div>
              <div className="blog-info">
                <span className="blog-date">{blog.date}</span>
                <h3 className="blog-card-title">{blog.title}</h3>
                <p className="blog-excerpt">{blog.excerpt}</p>
                <button 
                  className="blog-read-more"
                  onClick={(e) => {
                    e.stopPropagation();
                    navigate(`/blog/${index}`);
                  }}
                >
                  Read More
                </button>
              </div>
            </div>
          ))}
        </div>

        <button 
          className="blog-scroll-button blog-scroll-right" 
          onClick={() => handleScroll('right')}
          aria-label="Scroll right"
        >
          →
        </button>
      </div>

      <div className="blog-scroll-dots">
        {blogs.map((_, index) => (
          <button
            key={index}
            className={`blog-dot ${index === currentIndex ? 'active' : ''}`}
            onClick={() => handleDotClick(index)}
            aria-label={`Go to blog ${index + 1}`}
          />
        ))}
      </div>
    </section>
  );
};

Blog.propTypes = {
  blogs: PropTypes.arrayOf(
    PropTypes.shape({
      title: PropTypes.string.isRequired,
      excerpt: PropTypes.string.isRequired,
      date: PropTypes.string.isRequired,
      image: PropTypes.string.isRequired
    })
  )
};

export { Blog };

