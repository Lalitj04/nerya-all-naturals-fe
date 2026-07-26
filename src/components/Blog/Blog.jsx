import { useState, useRef, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import * as blogService from '../../services/blogService';
import { Spinner, ErrorMessage } from '../common';
import productImage1 from '../../assets/images/products/product-placeholder-1.svg';
import './Blog.css';

const FALLBACK_IMAGE = productImage1;

const Blog = () => {
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const scrollContainerRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    blogService
      .getBlogs({ page: 0, size: 8, sort: 'publishedAt,desc' })
      .then((data) => {
        if (active) setBlogs(data.content || []);
      })
      .catch((err) => {
        if (active) setError(err.apiError || { message: 'Failed to load blog posts' });
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleScroll = (direction) => {
    const container = scrollContainerRef.current;
    if (!container) return;
    const cardWidth = container.querySelector('.blog-card')?.offsetWidth || 350;
    const scrollAmount = cardWidth + 24;
    container.scrollBy({
      left: direction === 'left' ? -scrollAmount : scrollAmount,
      behavior: 'smooth',
    });
  };

  const handleDotClick = (index) => {
    const container = scrollContainerRef.current;
    if (!container) return;
    const cardWidth = container.querySelector('.blog-card')?.offsetWidth || 350;
    container.scrollTo({ left: (cardWidth + 24) * index, behavior: 'smooth' });
    setCurrentIndex(index);
  };

  const handleScrollUpdate = () => {
    const container = scrollContainerRef.current;
    if (!container) return;
    const cardWidth = container.querySelector('.blog-card')?.offsetWidth || 350;
    setCurrentIndex(Math.round(container.scrollLeft / (cardWidth + 24)));
  };

  return (
    <section className="blog-section">
      <div className="blog-header">
        <h2 className="blog-title">Latest Blog Posts</h2>
        <p className="blog-subtitle">Read our latest articles and tips</p>
        <Link to="/blog" className="blog-view-all">View all posts →</Link>
      </div>

      {loading && <Spinner label="Loading posts…" />}
      {!loading && error && <ErrorMessage error={error} />}
      {!loading && !error && blogs.length === 0 && (
        <p className="blog-empty">No blog posts yet.</p>
      )}

      {!loading && !error && blogs.length > 0 && (
        <>
          <div className="blog-container">
            <button
              className="blog-scroll-button blog-scroll-left"
              onClick={() => handleScroll('left')}
              aria-label="Scroll left"
            >
              ←
            </button>

            <div className="blog-scroll" ref={scrollContainerRef} onScroll={handleScrollUpdate}>
              {blogs.map((blog) => (
                <div key={blog.id} className="blog-card">
                  <div className="blog-image">
                    <img src={blog.coverImageUrl || FALLBACK_IMAGE} alt={blog.title} />
                  </div>
                  <div className="blog-info">
                    <span className="blog-date">
                      {blog.publishedAt
                        ? new Date(blog.publishedAt).toLocaleDateString()
                        : ''}
                    </span>
                    <h3 className="blog-card-title">{blog.title}</h3>
                    <p className="blog-excerpt">{blog.excerpt}</p>
                    <button
                      className="blog-read-more"
                      onClick={() => navigate(`/blog/${blog.slug}`)}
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
            {blogs.map((blog, index) => (
              <button
                key={blog.id}
                className={`blog-dot ${index === currentIndex ? 'active' : ''}`}
                onClick={() => handleDotClick(index)}
                aria-label={`Go to blog ${index + 1}`}
              />
            ))}
          </div>
        </>
      )}
    </section>
  );
};

export { Blog };
