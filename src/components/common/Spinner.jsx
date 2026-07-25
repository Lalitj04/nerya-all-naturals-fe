import PropTypes from 'prop-types';
import './Spinner.css';

const Spinner = ({ size = 40, label = 'Loading…', fullPage = false }) => (
  <div
    className={fullPage ? 'spinner-wrap spinner-wrap--full' : 'spinner-wrap'}
    role="status"
    aria-live="polite"
  >
    <span
      className="spinner"
      style={{ width: size, height: size, borderWidth: Math.max(2, size / 12) }}
    />
    {label && <span className="spinner-label">{label}</span>}
  </div>
);

Spinner.propTypes = {
  size: PropTypes.number,
  label: PropTypes.string,
  fullPage: PropTypes.bool,
};

export default Spinner;
