import PropTypes from 'prop-types';
import './ErrorMessage.css';

/**
 * Reusable inline error banner for async views. Accepts either a plain string
 * or the normalized `apiError` object ({ message, code, fieldErrors }).
 */
const ErrorMessage = ({ error, onRetry }) => {
  if (!error) return null;

  const message =
    typeof error === 'string'
      ? error
      : error.message || 'Something went wrong. Please try again.';

  const fieldErrors = typeof error === 'object' ? error.fieldErrors : null;

  return (
    <div className="error-message" role="alert">
      <p className="error-message__text">{message}</p>
      {fieldErrors && (
        <ul className="error-message__fields">
          {Object.entries(fieldErrors).map(([field, msg]) => (
            <li key={field}>
              <strong>{field}:</strong> {msg}
            </li>
          ))}
        </ul>
      )}
      {onRetry && (
        <button type="button" className="error-message__retry" onClick={onRetry}>
          Try again
        </button>
      )}
    </div>
  );
};

ErrorMessage.propTypes = {
  error: PropTypes.oneOfType([
    PropTypes.string,
    PropTypes.shape({
      message: PropTypes.string,
      code: PropTypes.string,
      fieldErrors: PropTypes.object,
    }),
  ]),
  onRetry: PropTypes.func,
};

export default ErrorMessage;
