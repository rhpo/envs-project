import { useState, useEffect } from 'react';
import PropTypes from 'prop-types';
import { getActivitiesByDestination, filterActivities } from '../../services/dataService';
import { formatDualPrice } from '../../utils/constants';

const ActivitiesPlanning = ({ destination, onNext, onPrev }) => {
  const [selectedActivities, setSelectedActivities] = useState([]);
  const [filterCategory, setFilterCategory] = useState('');
  const [sortBy, setSortBy] = useState('');
  const [activities, setActivities] = useState([]);
  const [filteredActivities, setFilteredActivities] = useState([]);

  // Load activities for selected destination
  useEffect(() => {
    if (destination?.id) {
      const loadActivities = () => {
        const destActivities = getActivitiesByDestination(destination.id);
        setActivities(destActivities);
        setFilteredActivities(destActivities);
      };
      loadActivities();
    }
  }, [destination]);

  // Apply filters when category filter changes
  useEffect(() => {
    const applyFilters = () => {
      let filtered = filterActivities({ category: filterCategory || null, sourceActivities: activities });

      // Apply sorting
      if (sortBy === 'price-asc') {
        filtered = [...filtered].sort((a, b) => a.price - b.price);
      } else if (sortBy === 'price-desc') {
        filtered = [...filtered].sort((a, b) => b.price - a.price);
      } else if (sortBy === 'name') {
        filtered = [...filtered].sort((a, b) => a.name.localeCompare(b.name));
      } else if (sortBy === 'duration') {
        filtered = [...filtered].sort((a, b) => {
          const getDurationHours = (duration) => {
            const match = duration.match(/(\d+)/);
            return match ? parseInt(match[0]) : 0;
          };
          return getDurationHours(a.duration) - getDurationHours(b.duration);
        });
      }

      setFilteredActivities(filtered);
    };
    applyFilters();
  }, [filterCategory, sortBy, activities]);

  const toggleActivity = (activity) => {
    if (selectedActivities.find(a => a.id === activity.id)) {
      setSelectedActivities(selectedActivities.filter(a => a.id !== activity.id));
    } else {
      setSelectedActivities([...selectedActivities, activity]);
    }
  };

  const getTotalCost = () => {
    return selectedActivities.reduce((sum, activity) => sum + activity.price, 0);
  };

  const handleContinue = () => {
    onNext({ activities: selectedActivities });
  };

  const getCategoryColor = (category) => {
    const colors = {
      "Aventure": "bg-coral",
      "Culture": "bg-mediterranean",
      "Nature": "bg-royalblue",
      "Gastronomie": "bg-amber",
      "Détente": "bg-mint"
    };
    return colors[category] || "bg-secondary";
  };

  return (
    <div>
      <h2 className="text-3xl font-bold text-royalblue mb-2">Planifiez Vos Activités</h2>
      <p className="text-secondary mb-6">Destination: <span className="font-bold text-text">{destination?.name}</span></p>

      {/* Category Filter and Sorting */}
      <div className="bg-card p-6 rounded-xl shadow-lg mb-6">
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-4">
          <div className="md:col-span-3">
            <label className="block text-sm font-bold text-text mb-2">Catégorie</label>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => setFilterCategory('')}
                className={`px-4 py-2 rounded-xl transition ${filterCategory === '' ? 'bg-royalblue text-white' : 'bg-section text-text'}`}
              >
                Toutes
              </button>
              {["Aventure", "Culture", "Nature", "Gastronomie", "Détente"].map(cat => (
                <button
                  key={cat}
                  onClick={() => setFilterCategory(cat)}
                  className={`px-4 py-2 rounded-xl transition ${filterCategory === cat ? 'bg-royalblue text-white' : 'bg-section text-text'}`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>
          <div className="md:col-span-2">
            <label className="block text-sm font-bold text-text mb-2">Trier par</label>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="w-full p-3 border border-section rounded-xl"
            >
              <option value="">Par défaut</option>
              <option value="price-asc">Prix (croissant)</option>
              <option value="price-desc">Prix (décroissant)</option>
              <option value="name">Nom (A-Z)</option>
              <option value="duration">Durée</option>
            </select>
          </div>
        </div>
        <div className="text-sm text-secondary">
          {filteredActivities.length} activité{filteredActivities.length !== 1 ? 's' : ''} disponible{filteredActivities.length !== 1 ? 's' : ''}
        </div>
      </div>

      {/* Activities Grid */}
      <div className="grid md:grid-cols-2 gap-6 mb-8">
        {filteredActivities.map(activity => {
          const isSelected = selectedActivities.find(a => a.id === activity.id);
          return (
            <div
              key={activity.id}
              onClick={() => toggleActivity(activity)}
              className={`bg-card p-6 rounded-xl shadow-lg cursor-pointer transition ${isSelected ? 'ring-4 ring-oasis' : 'hover:shadow-2xl'
                }`}
            >
              <div className="flex justify-between items-start mb-3">
                <div className={`px-3 py-1 ${getCategoryColor(activity.category)} text-white text-xs rounded-full`}>
                  {activity.category}
                </div>
                <div className="text-right">
                  {(() => {
                    const { primary, secondary } = formatDualPrice({ amount: activity.price, currency: activity.currency });
                    return (
                      <>
                        <div className="text-2xl font-bold text-royalblue">{primary}</div>
                        <div className="text-xs text-secondary">{secondary}</div>
                      </>
                    );
                  })()}
                </div>
              </div>
              <h3 className="text-xl font-bold text-text mb-2">{activity.name}</h3>
              <p className="text-secondary text-sm mb-3">{activity.description}</p>
              <div className="grid grid-cols-2 gap-2 text-sm mb-3">
                <div>
                  <span className="text-secondary">Durée:</span>
                  <p className="font-bold text-text">{activity.duration}</p>
                </div>
                {activity.difficulty && (
                  <div>
                    <span className="text-secondary">Difficulté:</span>
                    <p className="font-bold text-text">{activity.difficulty}</p>
                  </div>
                )}
                <div>
                  <span className="text-secondary">Groupe:</span>
                  <p className="font-bold text-text">Max {activity.groupSize} pers.</p>
                </div>
                <div>
                  <span className="text-secondary">Langues:</span>
                  <p className="font-bold text-text">{activity.languages.join(', ')}</p>
                </div>
              </div>
              <div className="text-xs text-secondary mb-2">
                <strong>Inclus:</strong> {activity.included.join(', ')}
              </div>
              {isSelected && (
                <div className="mt-3 bg-royalblue text-white p-2 rounded text-center font-bold">
                  ✓ Ajouté à votre voyage
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Selected Activities Summary */}
      {selectedActivities.length > 0 && (
        <div className="bg-card p-6 rounded-xl shadow-lg mb-8">
          <h3 className="text-xl font-bold text-royalblue mb-4">Activités sélectionnées ({selectedActivities.length})</h3>
          <div className="space-y-2 mb-4">
            {selectedActivities.map(activity => (
              <div key={activity.id} className="flex justify-between items-center p-3 bg-section rounded-lg">
                <span className="font-bold text-text">{activity.name}</span>
                {(() => {
                  const { primary, secondary } = formatDualPrice({ amount: activity.price, currency: activity.currency });
                  return (
                    <div className="text-right">
                      <span className="text-royalblue font-bold">{primary}</span>
                      <p className="text-xs text-secondary">{secondary}</p>
                    </div>
                  );
                })()}
              </div>
            ))}
          </div>
          <div className="flex justify-between items-center pt-4 border-t">
            <span className="text-xl font-bold text-text">Total Activités:</span>
            <div className="text-right">
              {(() => {
                // All activities here are mock DZD by default
                const { primary, secondary } = formatDualPrice({ amount: getTotalCost(), currency: 'DZD' });
                return (
                  <>
                    <span className="text-3xl font-bold text-royalblue">{primary}</span>
                    <p className="text-sm text-secondary mt-1">{secondary}</p>
                  </>
                );
              })()}
            </div>
          </div>
        </div>
      )}

      {/* Navigation */}
      <div className="flex justify-between">
        <button
          onClick={onPrev}
          className="bg-secondary text-white px-8 py-3 rounded-xl hover:bg-text transition shadow-lg"
        >
          ← Retour
        </button>
        <button
          onClick={handleContinue}
          className="bg-royalblue text-white px-8 py-3 rounded-xl hover:bg-mediterranean transition shadow-lg font-bold"
        >
          {selectedActivities.length > 0 ? 'Continuer →' : 'Passer →'}
        </button>
      </div>

      {/* Sticky action bar */}
      <div className="fixed bottom-4 left-1/2 -translate-x-1/2 transform z-40 w-[calc(100%-2rem)] md:w-auto">
        <div className="max-w-3xl mx-auto bg-card/95 backdrop-blur rounded-full shadow-2xl px-4 py-3 flex items-center justify-between gap-3 border border-section">
          <div className="flex items-center gap-2 overflow-hidden">
            <button
              onClick={onPrev}
              className="px-4 py-2 rounded-full bg-section text-text hover:bg-secondary/10"
            >
              ← Retour
            </button>
            <div className="text-sm truncate">
              {selectedActivities.length > 0 ? (
                (() => {
                  const { primary, secondary } = formatDualPrice({ amount: getTotalCost(), currency: 'DZD' });
                  return (
                    <span className="text-text">
                      <span className="font-bold">{selectedActivities.length}</span> activité(s) sélectionnée(s) • {primary}
                      <span className="text-xs text-secondary ml-1">({secondary})</span>
                    </span>
                  );
                })()
              ) : (
                <span className="text-secondary">Sélectionnez des activités (optionnel)</span>
              )}
            </div>
          </div>
          <button
            onClick={handleContinue}
            className={`px-6 py-2 rounded-full font-bold shadow bg-royalblue text-white hover:bg-mediterranean`}
          >
            {selectedActivities.length > 0 ? 'Continuer →' : 'Passer →'}
          </button>
        </div>
      </div>
    </div>
  );
};

ActivitiesPlanning.propTypes = {
  destination: PropTypes.shape({
    id: PropTypes.number,
    name: PropTypes.string
  }),
  onNext: PropTypes.func.isRequired,
  onPrev: PropTypes.func.isRequired
};

export default ActivitiesPlanning;
