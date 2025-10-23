import heroImage from '../../assets/images/hero/hero-placeholder.svg';

const Hero = () => {
  return (
    <section className="hero" id="home">
      <div className="hero-content">
        <h1 className="hero-title">Pure Nature, Pure Beauty</h1>
        <p className="hero-subtitle">
          Discover handcrafted skincare made from nature's finest ingredients. 
          No harsh chemicals, just pure, gentle care for your skin.
        </p>
        <button className="cta-button" aria-label="Shop our natural products collection">
          Shop Now
        </button>
      </div>
      <div className="hero-image">
        <img src={heroImage} alt="Natural skincare products display" className="hero-img" />
      </div>
    </section>
  );
};

export { Hero };


