import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { API_CONFIG } from '../utils/constants';
import { showError } from '../utils/toast';

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('stats');
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalBookings: 0,
    totalMessages: 0,
    revenue: 0
  });
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    // Vérifier si l'utilisateur est admin
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    if (!user.isAdmin) {
      showError('Accès refusé - Admin uniquement');
      navigate('/dashboard');
      return;
    }
    setIsAdmin(true);
    loadStats();
  }, [navigate]);

  const loadStats = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_CONFIG.BASE_URL}/api/admin/stats`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (!response.ok) throw new Error('Erreur de chargement des statistiques');

      const data = await response.json();
      setStats(data.data);
    } catch (error) {
      showError('Impossible de charger les statistiques');
    } finally {
      setLoading(false);
    }
  };

  if (!isAdmin || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-cream">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-oasis mx-auto"></div>
          <p className="mt-4 text-text">Vérification des accès...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <Navbar />

      <div className="flex-grow container mx-auto px-4 py-8">
        <div className="bg-white rounded-xl shadow-md p-6">
          <h1 className="text-3xl font-bold text-text mb-6">
            🔧 Admin Dashboard
          </h1>

          {/* Tabs */}
          <div className="border-b border-gray-200 mb-6">
            <nav className="flex space-x-8">
              <button
                onClick={() => setActiveTab('stats')}
                className={`pb-4 px-1 border-b-2 font-medium text-sm ${activeTab === 'stats'
                    ? 'border-oasis text-royalblue'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
              >
                📊 Statistiques
              </button>
              <button
                onClick={() => setActiveTab('messages')}
                className={`pb-4 px-1 border-b-2 font-medium text-sm ${activeTab === 'messages'
                    ? 'border-oasis text-royalblue'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
              >
                💬 Messages Contact
              </button>
              <button
                onClick={() => setActiveTab('bookings')}
                className={`pb-4 px-1 border-b-2 font-medium text-sm ${activeTab === 'bookings'
                    ? 'border-oasis text-royalblue'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
              >
                📅 Réservations
              </button>
              <button
                onClick={() => setActiveTab('users')}
                className={`pb-4 px-1 border-b-2 font-medium text-sm ${activeTab === 'users'
                    ? 'border-oasis text-royalblue'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
              >
                👥 Utilisateurs
              </button>
            </nav>
          </div>

          {/* Stats Tab */}
          {activeTab === 'stats' && (
            <div className="grid md:grid-cols-4 gap-6">
              <div className="bg-gradient-to-br from-blue-50 to-blue-100 p-6 rounded-lg">
                <div className="text-3xl font-bold text-blue-600 mb-2">
                  {stats.totalUsers}
                </div>
                <div className="text-gray-700 font-medium">Utilisateurs</div>
              </div>
              <div className="bg-gradient-to-br from-green-50 to-green-100 p-6 rounded-lg">
                <div className="text-3xl font-bold text-green-600 mb-2">
                  {stats.totalBookings}
                </div>
                <div className="text-gray-700 font-medium">Réservations</div>
              </div>
              <div className="bg-gradient-to-br from-purple-50 to-purple-100 p-6 rounded-lg">
                <div className="text-3xl font-bold text-purple-600 mb-2">
                  {stats.totalMessages}
                </div>
                <div className="text-gray-700 font-medium">Messages</div>
              </div>
              <div className="bg-gradient-to-br from-yellow-50 to-yellow-100 p-6 rounded-lg">
                <div className="text-3xl font-bold text-yellow-600 mb-2">
                  {stats.revenue.toLocaleString()} DZD
                </div>
                <div className="text-gray-700 font-medium">Revenus</div>
              </div>
            </div>
          )}

          {/* Messages Tab */}
          {activeTab === 'messages' && (
            <div className="text-center py-12 text-gray-500">
              <p className="text-xl mb-2">💬 Gestion des messages</p>
              <p className="text-sm">À implémenter: Liste des messages contact</p>
            </div>
          )}

          {/* Bookings Tab */}
          {activeTab === 'bookings' && (
            <div className="text-center py-12 text-gray-500">
              <p className="text-xl mb-2">📅 Gestion des réservations</p>
              <p className="text-sm">À implémenter: Liste des réservations</p>
            </div>
          )}

          {/* Users Tab */}
          {activeTab === 'users' && (
            <div className="text-center py-12 text-gray-500">
              <p className="text-xl mb-2">👥 Gestion des utilisateurs</p>
              <p className="text-sm">À implémenter: Liste des utilisateurs</p>
            </div>
          )}
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default AdminDashboard;
