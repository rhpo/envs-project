import { useState, useEffect } from 'react';
import PropTypes from 'prop-types';
import StarRating from './StarRating';
import ReviewCard from './ReviewCard';
import ReviewModal from './ReviewModal';
import { getDestinationReviews, createReview, updateReview, deleteReview, markReviewHelpful, unmarkReviewHelpful } from '../services/reviewService';
import { showSuccess, showError, showInfo } from '../utils/toast';

/**
 * Section d'avis pour une destination
 */
const ReviewsSection = ({ destination, currentUser }) => {
  const [reviews, setReviews] = useState([]);
  const [stats, setStats] = useState({
    averageRating: 0,
    totalReviews: 0,
    ratingDistribution: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 }
  });
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, limit: 10 });
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingReview, setEditingReview] = useState(null);
  const [sortBy, setSortBy] = useState('-createdAt');

  const sortOptions = [
    { value: '-createdAt', label: 'Plus récents' },
    { value: 'createdAt', label: 'Plus anciens' },
    { value: '-rating', label: 'Meilleures notes' },
    { value: 'rating', label: 'Notes les plus basses' },
    { value: '-helpfulCount', label: 'Plus utiles' }
  ];

  const fetchReviews = async (page = 1) => {
    try {
      setLoading(true);
      const data = await getDestinationReviews(destination._id, {
        page,
        limit: pagination.limit,
        sort: sortBy
      });

      setReviews(data.data);
      setStats(data.stats);
      setPagination(data.pagination);
    } catch (error) {
      showError(error.message || 'Erreur lors du chargement des avis');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReviews();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [destination._id, sortBy]);

  const handleCreateReview = async (reviewData) => {
    const token = localStorage.getItem('token');
    if (!token) {
      showError('Vous devez être connecté pour laisser un avis');
      return;
    }

    await createReview(reviewData, token);
    setIsModalOpen(false);
    fetchReviews();
  };

  const handleUpdateReview = async (reviewData) => {
    const token = localStorage.getItem('token');
    if (!token) {
      showError('Vous devez être connecté');
      return;
    }

    await updateReview(editingReview._id, reviewData, token);
    setIsModalOpen(false);
    setEditingReview(null);
    fetchReviews();
  };

  const handleDeleteReview = async (reviewId) => {
    if (!window.confirm('Êtes-vous sûr de vouloir supprimer cet avis ?')) {
      return;
    }

    const token = localStorage.getItem('token');
    if (!token) {
      showError('Vous devez être connecté');
      return;
    }

    try {
      await deleteReview(reviewId, token);
      showSuccess('Avis supprimé avec succès');
      fetchReviews();
    } catch (error) {
      showError(error.message || 'Erreur lors de la suppression');
    }
  };

  const handleMarkHelpful = async (reviewId, isAlreadyMarked) => {
    const token = localStorage.getItem('token');
    if (!token) {
      showError('Vous devez être connecté');
      return;
    }

    try {
      if (isAlreadyMarked) {
        await unmarkReviewHelpful(reviewId, token);
      } else {
        await markReviewHelpful(reviewId, token);
      }
      fetchReviews();
    } catch (error) {
      showError(error.message || 'Erreur');
    }
  };

  const handleEditClick = (review) => {
    setEditingReview(review);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingReview(null);
  };

  const handleOpenCreateModal = () => {
    if (!currentUser) {
      showInfo('Vous devez être connecté pour laisser un avis');
      return;
    }
    setEditingReview(null);
    setIsModalOpen(true);
  };

  const getPercentage = (count) => {
    if (stats.totalReviews === 0) return 0;
    return Math.round((count / stats.totalReviews) * 100);
  };

  return (
    <div className="bg-gray-50 py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-gray-900 mb-6">Avis des voyageurs</h2>

          <div className="grid md:grid-cols-3 gap-6 mb-8">
            {/* Overall Rating */}
            <div className="bg-white rounded-lg shadow p-6 text-center">
              <div className="text-5xl font-bold text-gray-900 mb-2">
                {stats.averageRating.toFixed(1)}
              </div>
              <StarRating rating={stats.averageRating} size="lg" />
              <p className="mt-2 text-sm text-gray-600">
                Basé sur {stats.totalReviews} avis
              </p>
              <button
                onClick={handleOpenCreateModal}
                className="mt-4 w-full bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors font-medium"
              >
                Laisser un avis
              </button>
            </div>

            {/* Rating Distribution */}
            <div className="md:col-span-2 bg-white rounded-lg shadow p-6">
              <h3 className="font-semibold text-gray-900 mb-4">Répartition des notes</h3>
              <div className="space-y-2">
                {[5, 4, 3, 2, 1].map(star => (
                  <div key={star} className="flex items-center">
                    <span className="w-12 text-sm font-medium text-gray-700">{star} ★</span>
                    <div className="flex-1 mx-3 bg-gray-200 rounded-full h-3">
                      <div
                        className="bg-yellow-400 h-3 rounded-full transition-all duration-500"
                        style={{ width: `${getPercentage(stats.ratingDistribution[star])}%` }}
                      ></div>
                    </div>
                    <span className="w-16 text-sm text-gray-600 text-right">
                      {stats.ratingDistribution[star]} ({getPercentage(stats.ratingDistribution[star])}%)
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Sort and Filter */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
            <h3 className="text-xl font-semibold text-gray-900">
              {stats.totalReviews} avis
            </h3>
            <div className="flex items-center gap-2">
              <label htmlFor="sort" className="text-sm font-medium text-gray-700">
                Trier par:
              </label>
              <select
                id="sort"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                {sortOptions.map(option => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Reviews List */}
        {loading ? (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-blue-600 border-t-transparent"></div>
            <p className="mt-4 text-gray-600">Chargement des avis...</p>
          </div>
        ) : reviews.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-lg shadow">
            <svg className="mx-auto h-16 w-16 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
            </svg>
            <h3 className="mt-4 text-lg font-medium text-gray-900">Aucun avis pour le moment</h3>
            <p className="mt-2 text-gray-600">Soyez le premier à partager votre expérience !</p>
            <button
              onClick={handleOpenCreateModal}
              className="mt-6 bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors font-medium"
            >
              Laisser un avis
            </button>
          </div>
        ) : (
          <div className="space-y-6">
            {reviews.map(review => (
              <ReviewCard
                key={review._id}
                review={review}
                currentUser={currentUser}
                onMarkHelpful={handleMarkHelpful}
                onDelete={handleDeleteReview}
                onEdit={handleEditClick}
              />
            ))}

            {/* Pagination */}
            {pagination.pages > 1 && (
              <div className="flex justify-center items-center gap-2 mt-8">
                <button
                  onClick={() => fetchReviews(pagination.page - 1)}
                  disabled={pagination.page === 1}
                  className="px-4 py-2 rounded-lg border border-gray-300 bg-white text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  Précédent
                </button>

                <div className="flex gap-2">
                  {[...Array(pagination.pages)].map((_, i) => (
                    <button
                      key={i + 1}
                      onClick={() => fetchReviews(i + 1)}
                      className={`
                        px-4 py-2 rounded-lg font-medium transition-colors
                        ${pagination.page === i + 1
                          ? 'bg-blue-600 text-white'
                          : 'border border-gray-300 bg-white text-gray-700 hover:bg-gray-50'
                        }
                      `}
                    >
                      {i + 1}
                    </button>
                  ))}
                </div>

                <button
                  onClick={() => fetchReviews(pagination.page + 1)}
                  disabled={pagination.page === pagination.pages}
                  className="px-4 py-2 rounded-lg border border-gray-300 bg-white text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  Suivant
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Review Modal */}
      <ReviewModal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        onSubmit={editingReview ? handleUpdateReview : handleCreateReview}
        destination={destination}
        existingReview={editingReview}
      />
    </div>
  );
};

ReviewsSection.propTypes = {
  destination: PropTypes.object.isRequired,
  currentUser: PropTypes.object
};

export default ReviewsSection;
