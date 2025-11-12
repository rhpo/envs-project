import { useState, memo } from 'react';
import PropTypes from 'prop-types';
import StarRating from './StarRating';
import { formatDistanceToNow } from 'date-fns';
import { fr } from 'date-fns/locale';

/**
 * Carte d'affichage d'un avis utilisateur
 * Optimisé avec React.memo pour éviter les re-renders inutiles
 */
const ReviewCard = ({ review, currentUser, onMarkHelpful, onDelete, onEdit }) => {
  const [showFullComment, setShowFullComment] = useState(false);

  const isOwner = currentUser && currentUser._id === review.user._id;
  const hasMarkedHelpful = currentUser && review.helpful?.includes(currentUser._id);

  const formatDate = (date) => {
    try {
      return formatDistanceToNow(new Date(date), { addSuffix: true, locale: fr });
    } catch {
      return 'Date inconnue';
    }
  };

  const getTripTypeLabel = (type) => {
    const types = {
      solo: '🚶 Solo',
      couple: '💑 En couple',
      family: '👨‍👩‍👧‍👦 En famille',
      friends: '👥 Entre amis',
      business: '💼 Affaires'
    };
    return types[type] || type;
  };

  const commentPreview = review.comment.length > 300
    ? review.comment.substring(0, 300) + '...'
    : review.comment;

  return (
    <div className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow">
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center space-x-3">
          {/* Avatar */}
          <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white font-bold text-lg">
            {review.user?.name?.charAt(0).toUpperCase() || 'U'}
          </div>
          <div>
            <h4 className="font-semibold text-gray-900">{review.user?.name || 'Utilisateur'}</h4>
            <div className="flex items-center space-x-2 text-sm text-gray-500">
              <span>{formatDate(review.createdAt)}</span>
              <span>•</span>
              <span>{getTripTypeLabel(review.tripType)}</span>
              {review.isVerified && (
                <>
                  <span>•</span>
                  <span className="inline-flex items-center text-green-600 font-medium">
                    <svg className="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                    </svg>
                    Vérifié
                  </span>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Actions */}
        {isOwner && (
          <div className="flex space-x-2">
            {onEdit && (
              <button
                onClick={() => onEdit(review)}
                className="text-blue-600 hover:text-blue-800 transition-colors"
                aria-label="Modifier l'avis"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                </svg>
              </button>
            )}
            {onDelete && (
              <button
                onClick={() => onDelete(review._id)}
                className="text-red-600 hover:text-red-800 transition-colors"
                aria-label="Supprimer l'avis"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
              </button>
            )}
          </div>
        )}
      </div>

      {/* Rating */}
      <div className="mb-3">
        <StarRating rating={review.rating} size="sm" />
      </div>

      {/* Title */}
      <h5 className="text-lg font-semibold text-gray-900 mb-2">{review.title}</h5>

      {/* Comment */}
      <p className="text-gray-700 mb-4 whitespace-pre-line">
        {showFullComment ? review.comment : commentPreview}
        {review.comment.length > 300 && (
          <button
            onClick={() => setShowFullComment(!showFullComment)}
            className="text-blue-600 hover:text-blue-800 font-medium ml-2"
          >
            {showFullComment ? 'Voir moins' : 'Voir plus'}
          </button>
        )}
      </p>

      {/* Pros and Cons */}
      {(review.pros || review.cons) && (
        <div className="grid md:grid-cols-2 gap-4 mb-4">
          {review.pros && (
            <div className="bg-green-50 rounded-lg p-3">
              <h6 className="flex items-center text-green-800 font-semibold mb-2">
                <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
                Points positifs
              </h6>
              <p className="text-sm text-gray-700">{review.pros}</p>
            </div>
          )}
          {review.cons && (
            <div className="bg-orange-50 rounded-lg p-3">
              <h6 className="flex items-center text-orange-800 font-semibold mb-2">
                <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                </svg>
                À améliorer
              </h6>
              <p className="text-sm text-gray-700">{review.cons}</p>
            </div>
          )}
        </div>
      )}

      {/* Footer */}
      <div className="flex items-center justify-between pt-4 border-t border-gray-200">
        <div className="text-sm text-gray-500">
          Date du voyage : {new Date(review.travelDate).toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' })}
        </div>

        {/* Helpful button */}
        {onMarkHelpful && currentUser && !isOwner && (
          <button
            onClick={() => onMarkHelpful(review._id, hasMarkedHelpful)}
            className={`
              inline-flex items-center px-3 py-1 rounded-full text-sm font-medium transition-colors
              ${hasMarkedHelpful
                ? 'bg-blue-100 text-blue-800 hover:bg-blue-200'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }
            `}
          >
            <svg className="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 20 20">
              <path d="M2 10.5a1.5 1.5 0 113 0v6a1.5 1.5 0 01-3 0v-6zM6 10.333v5.43a2 2 0 001.106 1.79l.05.025A4 4 0 008.943 18h5.416a2 2 0 001.962-1.608l1.2-6A2 2 0 0015.56 8H12V4a2 2 0 00-2-2 1 1 0 00-1 1v.667a4 4 0 01-.8 2.4L6.8 7.933a4 4 0 00-.8 2.4z" />
            </svg>
            Utile ({review.helpfulCount || 0})
          </button>
        )}
      </div>
    </div>
  );
};

ReviewCard.propTypes = {
  review: PropTypes.object.isRequired,
  currentUser: PropTypes.object,
  onMarkHelpful: PropTypes.func,
  onDelete: PropTypes.func,
  onEdit: PropTypes.func
};

// Memoize component to prevent unnecessary re-renders
// Only re-render if review, currentUser, or callbacks change
export default memo(ReviewCard, (prevProps, nextProps) => {
  return (
    prevProps.review._id === nextProps.review._id &&
    prevProps.review.helpful?.length === nextProps.review.helpful?.length &&
    prevProps.currentUser?._id === nextProps.currentUser?._id &&
    prevProps.onMarkHelpful === nextProps.onMarkHelpful &&
    prevProps.onDelete === nextProps.onDelete &&
    prevProps.onEdit === nextProps.onEdit
  );
});
