import PropTypes from 'prop-types';

/**
 * Loading Spinner Component
 * Used as a fallback for lazy-loaded routes
 */
const LoadingSpinner = ({ message = 'Chargement...', fullScreen = true }) => {
  const containerClasses = fullScreen
    ? 'min-h-screen flex items-center justify-center bg-cream'
    : 'flex items-center justify-center p-8';

  return (
    <div className={containerClasses}>
      <div className="text-center">
        <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-oasis mx-auto"></div>
        <p className="mt-4 text-text font-medium">{message}</p>
      </div>
    </div>
  );
};

LoadingSpinner.propTypes = {
  message: PropTypes.string,
  fullScreen: PropTypes.bool
};

export default LoadingSpinner;
