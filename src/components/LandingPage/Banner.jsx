import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import PropTypes from 'prop-types';
import * as mediaService from '../../services/mediaService';
import './Banner.css';

// A single promotional banner slide with optional overlaid copy + CTA link.
const BannerSlide = ({ banner }) => {
  const content = (
    <div className="banner-slide">
      <img
        className="banner-img"
        src={banner.publicUrl}
        alt={banner.altText || banner.title || 'Banner'}
      />
      {(banner.title || banner.subtitle || banner.linkText) && (
        <div className="banner-overlay-copy">
          {banner.title && <h3 className="banner-copy-title">{banner.title}</h3>}
          {banner.subtitle && <p className="banner-copy-subtitle">{banner.subtitle}</p>}
          {banner.linkText && banner.linkUrl && (
            <span className="banner-cta">{banner.linkText}</span>
          )}
        </div>
      )}
    </div>
  );

  if (!banner.linkUrl) return content;
  if (/^https?:\/\//i.test(banner.linkUrl)) {
    return (
      <a className="banner-link" href={banner.linkUrl} target="_blank" rel="noreferrer">
        {content}
      </a>
    );
  }
  return (
    <Link className="banner-link" to={banner.linkUrl}>
      {content}
    </Link>
  );
};

BannerSlide.propTypes = {
  banner: PropTypes.shape({
    publicUrl: PropTypes.string,
    altText: PropTypes.string,
    title: PropTypes.string,
    subtitle: PropTypes.string,
    linkUrl: PropTypes.string,
    linkText: PropTypes.string,
  }).isRequired,
};

const Banner = () => {
  const [banners, setBanners] = useState([]);

  useEffect(() => {
    let active = true;
    mediaService
      .getMediaByCategory('BANNER')
      .then((data) => {
        const list = Array.isArray(data) ? data : data.content || [];
        if (active) setBanners(list);
      })
      .catch(() => {
        /* banners are optional — render nothing on error */
      });
    return () => {
      active = false;
    };
  }, []);

  if (banners.length === 0) return null;

  return (
    <section className="banner-section" aria-label="Promotions">
      {banners.map((banner) => (
        <BannerSlide key={banner.id} banner={banner} />
      ))}
    </section>
  );
};

export { Banner };
