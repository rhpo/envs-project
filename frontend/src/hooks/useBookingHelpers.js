import { useCallback } from 'react';

/**
 * Hook personnalisé pour filtrer les activités par catégorie
 * Utilisé dans plusieurs composants pour éviter la duplication de logique
 */
export const useActivityFilter = () => {
  const filterActivities = useCallback((activities, category) => {
    if (!category || category === 'all') {
      return activities;
    }
    return activities.filter(activity => activity.category === category);
  }, []);

  return { filterActivities };
};

/**
 * Hook personnalisé pour formater les dates de voyage
 */
export const useDateFormatter = () => {
  const formatDate = useCallback((dateString) => {
    const options = { day: '2-digit', month: 'short', year: 'numeric' };
    return new Date(dateString).toLocaleDateString('fr-FR', options);
  }, []);

  const formatDateRange = useCallback((startDate, endDate) => {
    const start = new Date(startDate);
    const end = new Date(endDate);
    
    const startDay = start.getDate();
    const endDay = end.getDate();
    const month = start.toLocaleDateString('fr-FR', { month: 'short' });
    const year = start.getFullYear();

    return `${startDay}-${endDay} ${month} ${year}`;
  }, []);

  return { formatDate, formatDateRange };
};

/**
 * Hook personnalisé pour calculer le prix total d'une réservation
 */
export const usePriceCalculator = () => {
  const calculateTotal = useCallback((bookingData) => {
    let total = 0;

    if (bookingData.transport) {
      total += bookingData.transport.price || 0;
    }

    if (bookingData.hotel) {
      const nights = bookingData.hotel.nights || 1;
      total += (bookingData.hotel.pricePerNight || 0) * nights;
    }

    if (bookingData.activities && Array.isArray(bookingData.activities)) {
      total += bookingData.activities.reduce((sum, activity) => {
        return sum + (activity.price || 0);
      }, 0);
    }

    return total;
  }, []);

  const formatPrice = useCallback((price) => {
    return new Intl.NumberFormat('fr-DZ', {
      style: 'currency',
      currency: 'DZD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(price);
  }, []);

  return { calculateTotal, formatPrice };
};
