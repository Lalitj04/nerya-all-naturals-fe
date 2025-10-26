import { useState, useRef } from 'react';
import heroImage from '../../assets/images/hero/hero-placeholder.svg';
import productImage1 from '../../assets/images/products/product-placeholder-1.svg';
import productImage2 from '../../assets/images/products/product-placeholder-2.svg';
import productImage3 from '../../assets/images/products/product-placeholder-3.svg';

const Hero = () => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const scrollContainerRef = useRef(null);

  const heroSlides = [
    {
      title: 'Pure Nature, Pure Beauty',
      subtitle: 'Discover handcrafted skincare made from nature\'s finest ingredients. No harsh chemicals, just pure, gentle care for your skin.',
      image: heroImage
    },
    {
      title: 'Organic Skincare Collection',
      subtitle: 'Nourish your skin with our premium organic products. Made with love and nature\'s best ingredients.',
      image: productImage1
    },
    {
      title: 'Natural Hair Care',
      subtitle: 'Transform your hair care routine with natural products that care for your hair and the environment.',
      image: productImage2
    },
    {
      title: 'Wellness & Body Care',
      subtitle: 'Indulge in holistic wellness with our body care essentials designed to pamper and rejuvenate.',
      image: productImage3
    }
  ];

  const handleScroll = (direction) => {
    const container = scrollContainerRef.current;
    if (!container) return;

    const slideWidth = container.offsetWidth;
    const currentScroll = container.scrollLeft;
    const targetScroll = direction === 'left' 
      ? currentScroll - slideWidth 
      : currentScroll + slideWidth;

    container.scrollTo({ left: targetScroll, behavior: 'smooth' });
  };

  const handleDotClick = (index) => {
    const container = scrollContainerRef.current;
    if (!container) return;

    const slideWidth = container.offsetWidth;
    container.scrollTo({ left: slideWidth * index, behavior: 'smooth' });
    setCurrentIndex(index);
  };

  const handleScrollUpdate = () => {
    const container = scrollContainerRef.current;
    if (!container) return;

    const slideWidth = container.offsetWidth;
    const currentScroll = container.scrollLeft;
    const index = Math.round(currentScroll / slideWidth);
    
    setCurrentIndex(index);
  };

  return (
    <section className="hero-scrollable" id="home">
      <button 
        className="hero-scroll-button hero-scroll-left" 
        onClick={() => handleScroll('left')}
        aria-label="Scroll left"
      >
        ←
      </button>

      <div 
        className="hero-scroll-container" 
        ref={scrollContainerRef}
        onScroll={handleScrollUpdate}
      >
        {heroSlides.map((slide, index) => (
          <div key={index} className="hero-slide">
            <div className="hero-content">
              <h1 className="hero-title">{slide.title}</h1>
              <p className="hero-subtitle">{slide.subtitle}</p>
              <button className="cta-button" aria-label="Shop our natural products collection">
                Shop Now
              </button>
            </div>
            <div className="hero-image">
              <img src={slide.image} alt={slide.title} className="hero-img" />
            </div>
          </div>
        ))}
      </div>

      <button 
        className="hero-scroll-button hero-scroll-right" 
        onClick={() => handleScroll('right')}
        aria-label="Scroll right"
      >
        →
      </button>

      <div className="hero-scroll-dots">
        {heroSlides.map((_, index) => (
          <button
            key={index}
            className={`hero-dot ${index === currentIndex ? 'active' : ''}`}
            onClick={() => handleDotClick(index)}
            aria-label={`Go to slide ${index + 1}`}
          />
        ))}
      </div>
    </section>
  );
};

export { Hero };
