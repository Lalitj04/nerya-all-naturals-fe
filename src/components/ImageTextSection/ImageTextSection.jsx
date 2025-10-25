import PropTypes from 'prop-types';
import './ImageTextSection.css';

const ImageTextSection = ({ 
  imageUrl, 
  heading, 
  paragraph, 
  alignment = 'left',
  buttonText = 'Explore',
  onButtonClick 
}) => {
  return (
    <section className={`image-text-section ${alignment === 'right' ? 'image-right' : 'image-left'}`}>
      <div className="image-text-container">
        <div className="image-text-image">
          <img src={imageUrl} alt={heading} className="image-text-img" />
        </div>
        <div className="image-text-content">
          <h2 className="image-text-heading">{heading}</h2>
          <p className="image-text-paragraph">{paragraph}</p>
          <button 
            className="image-text-button" 
            onClick={onButtonClick}
            aria-label={`Explore ${heading}`}
          >
            {buttonText}
          </button>
        </div>
      </div>
    </section>
  );
};

ImageTextSection.propTypes = {
  imageUrl: PropTypes.string.isRequired,
  heading: PropTypes.string.isRequired,
  paragraph: PropTypes.string.isRequired,
  alignment: PropTypes.oneOf(['left', 'right']),
  buttonText: PropTypes.string,
  onButtonClick: PropTypes.func
};

export { ImageTextSection };

