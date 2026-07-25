import { Component } from 'react';
import PropTypes from 'prop-types';

/**
 * Global error boundary (per .cursorrules "Handle errors gracefully with error
 * boundaries"). Wrap the app (or async subtrees) with this to catch render-time
 * exceptions and show a recoverable fallback instead of a blank screen.
 */
class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null });
  };

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback(this.state.error, this.handleReset);
      }
      return (
        <div className="error-boundary" role="alert" style={{ padding: '2rem', textAlign: 'center' }}>
          <h2>Something went wrong.</h2>
          <p>An unexpected error occurred. Please try again.</p>
          <button type="button" onClick={this.handleReset}>
            Reload this section
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

ErrorBoundary.propTypes = {
  children: PropTypes.node,
  fallback: PropTypes.func,
};

export default ErrorBoundary;
