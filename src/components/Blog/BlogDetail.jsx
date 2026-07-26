import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import * as blogService from '../../services/blogService';
import { Spinner, ErrorMessage } from '../common';
import './BlogDetail.css';

const BlogDetail = () => {
  const { slug } = useParams();
  const navigate = useNavigate();

  const [blog, setBlog] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = useCallback(() => {
    setLoading(true);
    setError(null);
    blogService
      .getBlog(slug)
      .then(setBlog)
      .catch((err) => setError(err.apiError || { message: 'Post not found' }))
      .finally(() => setLoading(false));
  }, [slug]);

  useEffect(() => {
    load();
  }, [load]);

  if (loading) return <Spinner fullPage label="Loading post…" />;

  if (error || !blog) {
    return (
      <div className="blog-detail-page">
        <div className="blog-not-found">
          <ErrorMessage error={error || { message: 'Blog post not found' }} onRetry={load} />
          <button onClick={() => navigate('/blog')} className="back-button">
            Back to Blog
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="blog-detail-page">
      <section
        className="blog-detail-banner"
        style={blog.coverImageUrl ? { backgroundImage: `url(${blog.coverImageUrl})` } : undefined}
      >
        <div className="banner-overlay">
          <button onClick={() => navigate('/blog')} className="back-button">
            ← Back to Blog
          </button>
          <h1 className="banner-title">{blog.title}</h1>
          <p className="banner-date">
            {blog.publishedAt ? new Date(blog.publishedAt).toLocaleDateString() : ''}
            {blog.authorName ? ` · ${blog.authorName}` : ''}
          </p>
        </div>
      </section>

      <section className="blog-detail-content">
        <div className="content-container">
          {blog.excerpt && <p className="blog-detail-excerpt">{blog.excerpt}</p>}
          <div
            className="blog-detail-text"
            dangerouslySetInnerHTML={{ __html: blog.content || '' }}
          />
        </div>
      </section>
    </div>
  );
};

export { BlogDetail };
