import { useParams, useNavigate } from 'react-router-dom';
import PropTypes from 'prop-types';
import './BlogDetail.css';

const BlogDetail = ({ blogs = [] }) => {
  const { id } = useParams();
  const navigate = useNavigate();
  
  // In a real app, you'd fetch the blog by ID from an API
  // For now, we'll use the id as index
  const blog = blogs[parseInt(id)];

  if (!blog) {
    return (
      <div className="blog-detail-page">
        <div className="blog-not-found">
          <h2>Blog Post Not Found</h2>
          <button onClick={() => navigate('/')} className="back-button">
            Go Home
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="blog-detail-page">
      {/* Banner Section */}
      <section 
        className="blog-detail-banner"
        style={{ backgroundImage: `url(${blog.image})` }}
      >
        <div className="banner-overlay">
          <button onClick={() => navigate('/')} className="back-button">
            ← Back to Home
          </button>
          <h1 className="banner-title">{blog.title}</h1>
          <p className="banner-date">{blog.date}</p>
        </div>
      </section>

      {/* Content Section */}
      <section className="blog-detail-content">
        <div className="content-container">
          <div className="blog-detail-text">
            <p>
              Welcome to our comprehensive guide on {blog.title.toLowerCase()}. In this article, 
              we'll explore the key aspects and important information you need to know.
            </p>
            <p>
              Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor 
              incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud 
              exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute 
              irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat 
              nulla pariatur.
            </p>
            <p>
              Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt 
              mollit anim id est laborum. Sed ut perspiciatis unde omnis iste natus error sit 
              voluptatem accusantium doloremque laudantium, totam rem aperiam, eaque ipsa quae 
              ab illo inventore veritatis et quasi architecto beatae vitae dicta sunt explicabo.
            </p>
            <p>
              Nemo enim ipsam voluptatem quia voluptas sit aspernatur aut odit aut fugit, sed 
              quia consequuntur magni dolores eos qui ratione voluptatem sequi nesciunt. Neque 
              porro quisquam est, qui dolorem ipsum quia dolor sit amet, consectetur, adipisci 
              velit, sed quia non numquam eius modi tempora incidunt ut labore et dolore 
              magnam aliquam quaerat voluptatem.
            </p>
            <p>
              At vero eos et accusamus et iusto odio dignissimos ducimus qui blanditiis praesentium 
              voluptatum deleniti atque corrupti quos dolores et quas molestias excepturi sint 
              occaecati cupiditate non provident, similique sunt in culpa qui officia deserunt 
              mollitia animi, id est laborum et dolorum fuga.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};

BlogDetail.propTypes = {
  blogs: PropTypes.array
};

export { BlogDetail };

