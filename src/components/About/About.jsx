import PropTypes from 'prop-types';
import './About.css';

const About = ({ bannerImage }) => {
  return (
    <div className="about-page">
      {/* Banner Section */}
      <section 
        className="about-banner"
        style={bannerImage ? { backgroundImage: `url(${bannerImage})` } : {}}
      >
        <div className="banner-overlay">
          <h1 className="banner-title">About Nerya All Naturals</h1>
          <p className="banner-subtitle">Pure nature, pure beauty</p>
        </div>
      </section>

      {/* Content Section */}
      <section className="about-content">
        <div className="content-container">
          <h2 className="content-title">Our Story</h2>
          <div className="content-text">
            <p>
              Welcome to Nerya All Naturals, where we believe in the power of nature to transform your skincare routine. 
              Our journey began with a simple mission: to create high-quality, natural products that are gentle on your 
              skin and kind to the environment.
            </p>
            <p>
              Every product we create is carefully crafted using organic ingredients sourced from local farms and 
              sustainable suppliers. We believe in transparency, which is why we list every ingredient on our labels. 
              No harsh chemicals, no hidden additives—just pure, effective natural care.
            </p>
            <p>
              Our commitment extends beyond just products. We're dedicated to sustainability, using eco-friendly 
              packaging and supporting communities that grow our ingredients. When you choose Nerya All Naturals, 
              you're choosing a healthier you and a healthier planet.
            </p>
            <p>
              Join us on this journey towards natural beauty and wellness. Experience the difference that nature makes.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};

About.propTypes = {
  bannerImage: PropTypes.string
};

export { About };

