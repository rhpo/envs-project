import { useState } from 'react';
import PropTypes from 'prop-types';
import StarRating from './StarRating';
import { showSuccess, showError } from '../utils/toast';

/**
 * Modal pour créer ou modifier un avis
 */
const ReviewModal = ({ isOpen, onClose, onSubmit, destination, existingReview = null }) => {
  const [formData, setFormData] = useState({
    rating: existingReview?.rating || 0,
    title: existingReview?.title || '',
    comment: existingReview?.comment || '',
    pros: existingReview?.pros || '',
    cons: existingReview?.cons || '',
    tripType: existingReview?.tripType || 'solo',
    travelDate: existingReview?.travelDate?.split('T')[0] || ''
  });

  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  const tripTypes = [
    { value: 'solo', label: '🚶 Solo' },
    { value: 'couple', label: '💑 En couple' },
    { value: 'family', label: '👨‍👩‍👧‍👦 En famille' },
    { value: 'friends', label: '👥 Entre amis' },
    { value: 'business', label: '💼 Affaires' }
  ];

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    // Effacer l'erreur quand l'utilisateur modifie le champ
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const handleRatingChange = (value) => {
    setFormData(prev => ({
      ...prev,
      rating: value
    }));
    if (errors.rating) {
      setErrors(prev => ({ ...prev, rating: '' }));
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (formData.rating === 0) {
      newErrors.rating = 'Veuillez attribuer une note';
    }

    if (!formData.title.trim()) {
      newErrors.title = 'Le titre est requis';
    } else if (formData.title.length > 100) {
      newErrors.title = 'Le titre ne peut pas dépasser 100 caractères';
    }

    if (!formData.comment.trim()) {
      newErrors.comment = 'Le commentaire est requis';
    } else if (formData.comment.length < 10) {
      newErrors.comment = 'Le commentaire doit contenir au moins 10 caractères';
    } else if (formData.comment.length > 1000) {
      newErrors.comment = 'Le commentaire ne peut pas dépasser 1000 caractères';
    }

    if (formData.pros.length > 500) {
      newErrors.pros = 'Les points positifs ne peuvent pas dépasser 500 caractères';
    }

    if (formData.cons.length > 500) {
      newErrors.cons = 'Les points négatifs ne peuvent pas dépasser 500 caractères';
    }

    if (!formData.travelDate) {
      newErrors.travelDate = 'La date du voyage est requise';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      showError('Veuillez corriger les erreurs du formulaire');
      return;
    }

    setLoading(true);

    try {
      const reviewData = {
        ...formData,
        destination: destination._id
      };

      await onSubmit(reviewData);
      showSuccess(existingReview ? 'Avis mis à jour avec succès!' : 'Avis créé avec succès!');
      onClose();
    } catch (error) {
      showError(error.message || 'Une erreur est survenue');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto" aria-labelledby="modal-title" role="dialog" aria-modal="true">
      <div className="flex items-center justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
        {/* Background overlay */}
        <div
          className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity"
          aria-hidden="true"
          onClick={onClose}
        ></div>

        {/* Center modal */}
        <span className="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">&#8203;</span>

        <div className="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-2xl sm:w-full">
          <form onSubmit={handleSubmit}>
            <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
              {/* Header */}
              <div className="mb-4">
                <h3 className="text-2xl font-bold text-gray-900" id="modal-title">
                  {existingReview ? 'Modifier votre avis' : 'Laisser un avis'}
                </h3>
                <p className="mt-1 text-sm text-gray-600">
                  Partagez votre expérience à {destination.name}
                </p>
              </div>

              {/* Rating */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Note générale *
                </label>
                <StarRating
                  rating={formData.rating}
                  interactive={true}
                  onChange={handleRatingChange}
                  size="lg"
                />
                {errors.rating && <p className="mt-1 text-sm text-red-600">{errors.rating}</p>}
              </div>

              {/* Trip Type */}
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Type de voyage *
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {tripTypes.map(type => (
                    <button
                      key={type.value}
                      type="button"
                      onClick={() => setFormData(prev => ({ ...prev, tripType: type.value }))}
                      className={`
                        px-4 py-2 rounded-lg border-2 text-sm font-medium transition-colors
                        ${formData.tripType === type.value
                          ? 'border-blue-500 bg-blue-50 text-blue-700'
                          : 'border-gray-200 bg-white text-gray-700 hover:border-gray-300'
                        }
                      `}
                    >
                      {type.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Travel Date */}
              <div className="mb-4">
                <label htmlFor="travelDate" className="block text-sm font-medium text-gray-700 mb-2">
                  Date du voyage *
                </label>
                <input
                  type="date"
                  id="travelDate"
                  name="travelDate"
                  value={formData.travelDate}
                  onChange={handleChange}
                  max={new Date().toISOString().split('T')[0]}
                  className={`
                    w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent
                    ${errors.travelDate ? 'border-red-300' : 'border-gray-300'}
                  `}
                />
                {errors.travelDate && <p className="mt-1 text-sm text-red-600">{errors.travelDate}</p>}
              </div>

              {/* Title */}
              <div className="mb-4">
                <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-2">
                  Titre de votre avis * <span className="text-gray-400 text-xs">({formData.title.length}/100)</span>
                </label>
                <input
                  type="text"
                  id="title"
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  placeholder="Ex: Une expérience inoubliable!"
                  maxLength={100}
                  className={`
                    w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent
                    ${errors.title ? 'border-red-300' : 'border-gray-300'}
                  `}
                />
                {errors.title && <p className="mt-1 text-sm text-red-600">{errors.title}</p>}
              </div>

              {/* Comment */}
              <div className="mb-4">
                <label htmlFor="comment" className="block text-sm font-medium text-gray-700 mb-2">
                  Votre avis * <span className="text-gray-400 text-xs">({formData.comment.length}/1000)</span>
                </label>
                <textarea
                  id="comment"
                  name="comment"
                  value={formData.comment}
                  onChange={handleChange}
                  rows={5}
                  placeholder="Partagez votre expérience, ce que vous avez aimé, vos conseils..."
                  maxLength={1000}
                  className={`
                    w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent
                    ${errors.comment ? 'border-red-300' : 'border-gray-300'}
                  `}
                />
                {errors.comment && <p className="mt-1 text-sm text-red-600">{errors.comment}</p>}
              </div>

              {/* Pros */}
              <div className="mb-4">
                <label htmlFor="pros" className="block text-sm font-medium text-gray-700 mb-2">
                  Points positifs <span className="text-gray-400 text-xs">({formData.pros.length}/500)</span>
                </label>
                <textarea
                  id="pros"
                  name="pros"
                  value={formData.pros}
                  onChange={handleChange}
                  rows={3}
                  placeholder="Ce que vous avez particulièrement apprécié..."
                  maxLength={500}
                  className={`
                    w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent
                    ${errors.pros ? 'border-red-300' : 'border-gray-300'}
                  `}
                />
                {errors.pros && <p className="mt-1 text-sm text-red-600">{errors.pros}</p>}
              </div>

              {/* Cons */}
              <div className="mb-4">
                <label htmlFor="cons" className="block text-sm font-medium text-gray-700 mb-2">
                  Points à améliorer <span className="text-gray-400 text-xs">({formData.cons.length}/500)</span>
                </label>
                <textarea
                  id="cons"
                  name="cons"
                  value={formData.cons}
                  onChange={handleChange}
                  rows={3}
                  placeholder="Ce qui pourrait être amélioré..."
                  maxLength={500}
                  className={`
                    w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent
                    ${errors.cons ? 'border-red-300' : 'border-gray-300'}
                  `}
                />
                {errors.cons && <p className="mt-1 text-sm text-red-600">{errors.cons}</p>}
              </div>
            </div>

            {/* Footer */}
            <div className="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse gap-3">
              <button
                type="submit"
                disabled={loading}
                className="w-full sm:w-auto inline-flex justify-center rounded-lg border border-transparent shadow-sm px-6 py-2 bg-blue-600 text-base font-medium text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                {loading ? (
                  <>
                    <svg className="animate-spin -ml-1 mr-2 h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Envoi en cours...
                  </>
                ) : (
                  existingReview ? 'Mettre à jour' : 'Publier l\'avis'
                )}
              </button>
              <button
                type="button"
                onClick={onClose}
                disabled={loading}
                className="mt-3 sm:mt-0 w-full sm:w-auto inline-flex justify-center rounded-lg border border-gray-300 shadow-sm px-6 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                Annuler
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

ReviewModal.propTypes = {
  isOpen: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  onSubmit: PropTypes.func.isRequired,
  destination: PropTypes.object.isRequired,
  existingReview: PropTypes.object
};

export default ReviewModal;
