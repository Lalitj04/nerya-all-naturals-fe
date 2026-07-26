import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import * as blogService from '../../services/blogService';
import { Spinner, ErrorMessage } from '../common';
import productImage1 from '../../assets/images/products/product-placeholder-1.svg';
import './Blog.css';

const FALLBACK_IMAGE = productImage1;
const PAGE_SIZE = 9;

const BlogList = () => {
  const [posts, setPosts] = useState([]);
  const [pageInfo, setPageInfo] = useState({ page: 0, totalPages: 0, last: true });
  const [page, setPage] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = useCallback(() => {
    setLoading(true);
    setError(null);
    blogService
      .getBlogs({ page, size: PAGE_SIZE, sort: 'publishedAt,desc' })
      .then((data) => {
        setPosts(data.content || []);
        setPageInfo({ page: data.page, totalPages: data.totalPages, last: data.last });
      })
      .catch((err) => setError(err.apiError || { message: 'Failed to load posts' }))
      .finally(() => setLoading(false));
  }, [page]);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <div className="blog-list-page">
      <div className="blog-header">
        <h1 className="blog-title">Our Blog</h1>
        <p className="blog-subtitle">Tips, guides and stories from Nerya</p>
      </div>

      {loading && <Spinner fullPage label="Loading posts…" />}
      {!loading && error && <ErrorMessage error={error} onRetry={load} />}
      {!loading && !error && posts.length === 0 && (
        <p className="blog-empty">No blog posts yet.</p>
      )}

      {!loading && !error && posts.length > 0 && (
        <div className="blog-grid">
          {posts.map((blog) => (
            <Link key={blog.id} to={`/blog/${blog.slug}`} className="blog-card">
              <div className="blog-image">
                <img src={blog.coverImageUrl || FALLBACK_IMAGE} alt={blog.title} />
              </div>
              <div className="blog-info">
                <span className="blog-date">
                  {blog.publishedAt ? new Date(blog.publishedAt).toLocaleDateString() : ''}
                </span>
                <h3 className="blog-card-title">{blog.title}</h3>
                <p className="blog-excerpt">{blog.excerpt}</p>
              </div>
            </Link>
          ))}
        </div>
      )}

      {!loading && !error && pageInfo.totalPages > 1 && (
        <div className="pagination">
          <button
            className="btn-secondary"
            disabled={page === 0}
            onClick={() => setPage((p) => Math.max(0, p - 1))}
          >
            Previous
          </button>
          <span>Page {pageInfo.page + 1} of {pageInfo.totalPages}</span>
          <button
            className="btn-secondary"
            disabled={pageInfo.last}
            onClick={() => setPage((p) => p + 1)}
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
};

export { BlogList };
