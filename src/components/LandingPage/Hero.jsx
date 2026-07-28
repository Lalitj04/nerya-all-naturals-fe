import { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import PropTypes from 'prop-types';
import * as mediaService from '../../services/mediaService';
import heroImage from '../../assets/images/hero/hero-placeholder.svg';
import productImage1 from '../../assets/images/products/product-placeholder-1.svg';
import productImage2 from '../../assets/images/products/product-placeholder-2.svg';
import productImage3 from '../../assets/images/products/product-placeholder-3.svg';

// Shown until HERO media is fetched, and as a fallback when none is configured.
const FALLBACK_SLIDES = [
  {
    title: 'Pure Nature, Pure Beauty',
    subtitle:
      "Discover handcrafted skincare made from nature's finest ingredients. No harsh chemicals, just pure, gentle care for your skin.",
    publicUrl: heroImage,
    linkUrl: '/products/all',
    linkText: 'Shop Now',
  },
  {
    title: 'Organic Skincare Collection',
    subtitle:
      "Nourish your skin with our premium organic products. Made with love and nature's best ingredients.",
    publicUrl: productImage1,
  },
  {
    title: 'Natural Hair Care',
    subtitle:
      'Transform your hair care routine with natural products that care for your hair and the environment.',
    publicUrl: productImage2,
  },
  {
    title: 'Wellness & Body Care',
    subtitle:
      'Indulge in holistic wellness with our body care essentials designed to pamper and rejuvenate.',
    publicUrl: productImage3,
  },
];

// Render a slide's CTA as an internal <Link>, external <a>, or a plain button.
const HeroCta = ({ linkUrl, linkText }) => {
  const label = linkText || 'Shop Now';
  if (!linkUrl) {
    return (
      <button className="cta-button" aria-label="Shop our natural products collection">
        {label}
      </button>
    );
  }
  if (/^https?:\/\//i.test(linkUrl)) {
    return (
      <a className="cta-button" href={linkUrl} target="_blank" rel="noreferrer">
        {label}
      </a>
    );
  }
  return (
    <Link className="cta-button" to={linkUrl}>
      {label}
    </Link>
  );
};

HeroCta.propTypes = {
  linkUrl: PropTypes.string,
  linkText: PropTypes.string,
};

const Hero = () => {
  const [slides, setSlides] = useState(FALLBACK_SLIDES);
  const [currentIndex, setCurrentIndex] = useState(0);
  const scrollContainerRef = useRef(null);

  useEffect(() => {
    let active = true;
    mediaService
      .getMediaByCategory('HERO')
      .then((data) => {
        const list = Array.isArray(data) ? data : data.content || [];
        if (active && list.length > 0) setSlides(list);
      })
      .catch(() => {
        /* keep fallback slides on error */
      });
    return () => {
      active = false;
    };
  }, []);

  const handleScroll = (direction) => {
    const container = scrollContainerRef.current;
    if (!container) return;
    const slideWidth = container.offsetWidth;
    container.scrollTo({
      left:
        direction === 'left'
          ? container.scrollLeft - slideWidth
          : container.scrollLeft + slideWidth,
      behavior: 'smooth',
    });
  };

  const handleDotClick = (index) => {
    const container = scrollContainerRef.current;
    if (!container) return;
    container.scrollTo({ left: container.offsetWidth * index, behavior: 'smooth' });
    setCurrentIndex(index);
  };

  const handleScrollUpdate = () => {
    const container = scrollContainerRef.current;
    if (!container) return;
    setCurrentIndex(Math.round(container.scrollLeft / container.offsetWidth));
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

      <div className="hero-scroll-container" ref={scrollContainerRef} onScroll={handleScrollUpdate}>
        {slides.map((slide, index) => (
          <div key={slide.id ?? index} className="hero-slide">
            <div className="hero-content">
              {slide.title && <h1 className="hero-title">{slide.title}</h1>}
              {slide.subtitle && <p className="hero-subtitle">{slide.subtitle}</p>}
              <HeroCta linkUrl={slide.linkUrl} linkText={slide.linkText} />
            </div>
            <div className="hero-image">
              <img
                src={slide.publicUrl}
                alt={slide.altText || slide.title || 'Hero slide'}
                className="hero-img"
              />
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
        {slides.map((slide, index) => (
          <button
            key={slide.id ?? index}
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
