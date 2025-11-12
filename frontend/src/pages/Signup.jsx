import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { useSEO, SEO_PAGES } from '../hooks/useSEO';
import { WILAYAS, REGEX_PATTERNS, VALIDATION_MESSAGES, API_CONFIG } from '../utils/constants';
import { showSuccess, showError } from '../utils/toast';

const Signup = () => {
  useSEO(SEO_PAGES.signup);
  const navigate = useNavigate();
  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    birthDate: '',
    phone: '',
    wilaya: '',
    city: '',
    password: '',
    confirmPassword: ''
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const handleChange = e => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
    if (errors[name]) setErrors({ ...errors, [name]: '' });
  };

  const validateForm = () => {
    const newErrors = {};
    if (!form.firstName.trim()) newErrors.firstName = VALIDATION_MESSAGES.REQUIRED_FIELD;
    if (!form.lastName.trim()) newErrors.lastName = VALIDATION_MESSAGES.REQUIRED_FIELD;

    if (!form.email.trim()) newErrors.email = VALIDATION_MESSAGES.REQUIRED_FIELD;
    else if (!REGEX_PATTERNS.EMAIL.test(form.email)) newErrors.email = VALIDATION_MESSAGES.INVALID_EMAIL;

    if (!form.birthDate) newErrors.birthDate = VALIDATION_MESSAGES.REQUIRED_FIELD;
    else {
      const birthYear = new Date(form.birthDate).getFullYear();
      const currentYear = new Date().getFullYear();
      const age = currentYear - birthYear;
      if (age < 13) newErrors.birthDate = "Vous devez avoir au moins 13 ans.";
      if (age > 120) newErrors.birthDate = "Date de naissance invalide.";
    }

    if (!form.phone.trim()) newErrors.phone = VALIDATION_MESSAGES.REQUIRED_FIELD;
    else if (!REGEX_PATTERNS.PHONE.test(form.phone.replace(/\s/g, '')))
      newErrors.phone = VALIDATION_MESSAGES.INVALID_PHONE;

    if (!form.wilaya) newErrors.wilaya = VALIDATION_MESSAGES.REQUIRED_FIELD;
    if (!form.city.trim()) newErrors.city = VALIDATION_MESSAGES.REQUIRED_FIELD;

    if (!form.password) newErrors.password = VALIDATION_MESSAGES.REQUIRED_FIELD;
    else if (form.password.length < 8) newErrors.password = VALIDATION_MESSAGES.PASSWORD_TOO_SHORT;

    if (!form.confirmPassword) newErrors.confirmPassword = VALIDATION_MESSAGES.REQUIRED_FIELD;
    else if (form.password !== form.confirmPassword)
      newErrors.confirmPassword = VALIDATION_MESSAGES.PASSWORDS_DONT_MATCH;

    return newErrors;
  };

  const handleSubmit = async e => {
    e.preventDefault();
    setErrors({});
    const validationErrors = validateForm();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`${API_CONFIG.BASE_URL}/api/auth/signup`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, confirmPassword: undefined })
      });
      const data = await response.json();

      if (!response.ok) {
        const msg = data.message || 'Erreur lors de l’inscription.';
        if (msg.includes('email')) {
          setErrors({ email: 'Cet email est déjà utilisé.' });
          showError('Cet email est déjà utilisé.');
        } else {
          showError(msg);
          setErrors({ general: msg });
        }
        return;
      }

      showSuccess('Inscription réussie ! Redirection...');
      setTimeout(() => navigate('/login', { state: { message: 'Inscription réussie !' } }), 1500);
    } catch {
      showError('Erreur de connexion au serveur.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col min-h-screen bg-cream">
      <Navbar />
      <main className="flex-grow flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-2xl bg-white rounded-2xl shadow-xl overflow-hidden">
          <div className="bg-royalblue text-white py-8 px-6 text-center">
            <h1 className="text-3xl font-bold mb-1">Créer un compte</h1>
            <p className="text-cream/90 text-sm">Rejoignez RahimTravel et explorez sans limites</p>
          </div>

          <form onSubmit={handleSubmit} className="p-8 space-y-6">
            <div className="grid md:grid-cols-2 gap-4">
              <Input name="firstName" label="Prénom *" value={form.firstName} onChange={handleChange} error={errors.firstName} placeholder="Ahmed" disabled={loading} />
              <Input name="lastName" label="Nom *" value={form.lastName} onChange={handleChange} error={errors.lastName} placeholder="Benali" disabled={loading} />
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <Input name="email" label="Email *" type="email" value={form.email} onChange={handleChange} error={errors.email} placeholder="ahmed@email.com" disabled={loading} />
              <Input name="birthDate" label="Date de naissance *" type="date" value={form.birthDate} onChange={handleChange} error={errors.birthDate} max={new Date().toISOString().split('T')[0]} disabled={loading} />
            </div>

            <Input name="phone" label="Téléphone *" type="tel" value={form.phone} onChange={handleChange} error={errors.phone} placeholder="+213 550 12 34 56" disabled={loading} note="Format: +213 5XX XX XX XX" />

            <div className="grid md:grid-cols-2 gap-4">
              <Select name="wilaya" label="Wilaya *" value={form.wilaya} onChange={handleChange} error={errors.wilaya} options={WILAYAS} disabled={loading} />
              <Input name="city" label="Ville *" value={form.city} onChange={handleChange} error={errors.city} placeholder="Alger, El Biar..." disabled={loading} />
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <Input name="password" label="Mot de passe *" type="password" value={form.password} onChange={handleChange} error={errors.password} placeholder="••••••••" note="8 caractères minimum" disabled={loading} />
              <Input name="confirmPassword" label="Confirmer le mot de passe *" type="password" value={form.confirmPassword} onChange={handleChange} error={errors.confirmPassword} placeholder="••••••••" disabled={loading} />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl font-bold text-lg text-white bg-royalblue hover:bg-mediterranean transition shadow-lg disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {loading ? (
                <span className="flex justify-center items-center">
                  <svg className="animate-spin h-5 w-5 mr-3" viewBox="0 0 24 24">
                    <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" className="opacity-25" fill="none"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0A12 12 0 000 12h4z" />
                  </svg>
                  Création du compte...
                </span>
              ) : 'Créer mon compte'}
            </button>

            <p className="text-center text-sm text-secondary">
              Déjà inscrit ?{' '}
              <Link to="/login" className="text-royalblue hover:text-mediterranean font-semibold">
                Se connecter
              </Link>
            </p>

            <p className="text-center text-xs text-secondary mt-6">
              En créant un compte, vous acceptez nos{' '}
              <a href="#" className="text-royalblue hover:text-mediterranean">Conditions d’utilisation</a> et notre{' '}
              <a href="#" className="text-royalblue hover:text-mediterranean">Politique de confidentialité</a>.
            </p>
          </form>
        </div>
      </main>
      <Footer />
    </div>
  );
};

const Input = ({ name, label, error, note, ...props }) => (
  <div>
    <label htmlFor={name} className="block text-sm font-semibold text-text mb-2">{label}</label>
    <input
      id={name}
      name={name}
      {...props}
      className={`w-full p-3 rounded-xl border ${error ? 'border-coral' : 'border-gray-300'} focus:ring-2 focus:ring-oasis focus:outline-none transition`}
    />
    {error && <p className="text-coral text-xs mt-1">{error}</p>}
    {note && <p className="text-xs text-secondary mt-1">{note}</p>}
  </div>
);

const Select = ({ name, label, options, error, ...props }) => (
  <div>
    <label htmlFor={name} className="block text-sm font-semibold text-text mb-2">{label}</label>
    <select
      id={name}
      name={name}
      {...props}
      className={`w-full p-3 rounded-xl border ${error ? 'border-coral' : 'border-gray-300'} focus:ring-2 focus:ring-oasis focus:outline-none transition`}
    >
      <option value="">Sélectionnez une wilaya</option>
      {options.map(opt => (
        <option key={opt} value={opt}>{opt}</option>
      ))}
    </select>
    {error && <p className="text-coral text-xs mt-1">{error}</p>}
  </div>
);

export default Signup;
