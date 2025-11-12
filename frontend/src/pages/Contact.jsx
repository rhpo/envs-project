import { useState } from 'react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { useSEO, SEO_PAGES } from '../hooks/useSEO';
import { VALIDATION_MESSAGES, REGEX_PATTERNS, API_CONFIG } from '../utils/constants';
import { showError, showSuccess } from '../utils/toast';

const Contact = () => {
  useSEO(SEO_PAGES.contact);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    subject: 'Général',
    message: ''
  });
  const [errors, setErrors] = useState({});
  const [attempted, setAttempted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);

  const subjects = [
    'Général',
    'Réservation',
    'Modification/Annulation',
    'Paiement',
    'Réclamation',
    'Suggestion'
  ];

  const validate = () => {
    const newErrors = {};

    if (!formData.name.trim()) {
      newErrors.name = 'Le nom est requis';
    } else if (formData.name.trim().length < 2) {
      newErrors.name = 'Le nom doit contenir au moins 2 caractères';
    }

    if (!formData.email.trim()) {
      newErrors.email = VALIDATION_MESSAGES.EMAIL_REQUIRED;
    } else if (!REGEX_PATTERNS.EMAIL.test(formData.email)) {
      newErrors.email = VALIDATION_MESSAGES.EMAIL_INVALID;
    }

    if (formData.phone.trim() && !REGEX_PATTERNS.PHONE.test(formData.phone)) {
      newErrors.phone = VALIDATION_MESSAGES.PHONE_INVALID;
    }

    if (!formData.message.trim()) {
      newErrors.message = 'Le message est requis';
    } else if (formData.message.trim().length < 10) {
      newErrors.message = 'Le message doit contenir au moins 10 caractères';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (attempted && errors[name]) {
      // Re-validate on change if already attempted
      const newErrors = { ...errors };
      delete newErrors[name];
      setErrors(newErrors);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setAttempted(true);

    if (!validate()) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch(`${API_CONFIG.BASE_URL}/api/contact`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          name: formData.name,
          email: formData.email,
          phone: formData.phone || undefined,
          subject: formData.subject,
          message: formData.message
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Erreur lors de l\'envoi du message');
      }

      // Succès
      setIsSubmitting(false);
      setSubmitSuccess(true);
      setFormData({ name: '', email: '', phone: '', subject: 'Général', message: '' });
      setAttempted(false);
      showSuccess('Message envoyé avec succès !');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (error) {
      setIsSubmitting(false);
      showError(`Erreur: ${error.message}`);
      if (import.meta.env.DEV) {
        // eslint-disable-next-line no-console
        console.error('Erreur envoi contact:', error);
      }
    }
  };

  return (
    <div className="bg-cream min-h-screen">
      <Navbar />

      <div className="container mx-auto px-4 py-12">
        <div className="max-w-5xl mx-auto">
          {/* Header */}
          <div className="text-center mb-12">
            <h1 className="text-5xl font-bold text-royalblue mb-4">Contactez-Nous</h1>
            <p className="text-xl text-secondary">Nous sommes là pour vous aider</p>
          </div>

          {/* Success Message */}
          {submitSuccess && (
            <div className="mb-8 p-6 rounded-xl bg-green-50 border border-green-200">
              <div className="flex items-center text-green-800">
                <span className="text-3xl mr-3">✓</span>
                <div>
                  <h3 className="font-bold text-lg">Message envoyé avec succès !</h3>
                  <p className="text-sm">Nous vous répondrons dans les plus brefs délais.</p>
                </div>
              </div>
            </div>
          )}

          <div className="grid md:grid-cols-3 gap-8">
            {/* Contact Info */}
            <div className="md:col-span-1 space-y-6">
              <div className="bg-card p-6 rounded-xl shadow-lg">
                <h3 className="text-xl font-bold text-royalblue mb-4">Informations de Contact</h3>
                <div className="space-y-4">
                  <div className="flex items-start">
                    <span className="text-2xl mr-3">📞</span>
                    <div>
                      <p className="font-bold text-text">Téléphone</p>
                      <a href="tel:+213550123456" className="text-secondary hover:text-royalblue">
                        +213 550 123 456
                      </a>
                    </div>
                  </div>
                  <div className="flex items-start">
                    <span className="text-2xl mr-3">📧</span>
                    <div>
                      <p className="font-bold text-text">Email</p>
                      <a href="mailto:contact@RahimTravel-algerie.dz" className="text-secondary hover:text-royalblue break-all">
                        contact@RahimTravel-algerie.dz
                      </a>
                    </div>
                  </div>
                  <div className="flex items-start">
                    <span className="text-2xl mr-3">🕒</span>
                    <div>
                      <p className="font-bold text-text">Horaires</p>
                      <p className="text-secondary">Lun-Dim: 8h - 20h</p>
                    </div>
                  </div>
                  <div className="flex items-start">
                    <span className="text-2xl mr-3">📍</span>
                    <div>
                      <p className="font-bold text-text">Adresse</p>
                      <p className="text-secondary">Alger, Algérie</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-card p-6 rounded-xl shadow-lg">
                <h3 className="text-xl font-bold text-royalblue mb-4">Réponse Rapide</h3>
                <ul className="space-y-2 text-sm text-secondary">
                  <li className="flex items-center">
                    <span className="text-royalblue mr-2">✓</span>
                    Réponse sous 24h par email
                  </li>
                  <li className="flex items-center">
                    <span className="text-royalblue mr-2">✓</span>
                    Support téléphonique immédiat
                  </li>
                  <li className="flex items-center">
                    <span className="text-royalblue mr-2">✓</span>
                    Assistance 7j/7
                  </li>
                </ul>
              </div>

              <div className="bg-gradient-to-br from-oasis to-mediterranean p-6 rounded-xl shadow-lg text-white text-center">
                <p className="font-bold mb-2">Questions fréquentes ?</p>
                <a href="/faq" className="text-sm underline hover:no-underline">
                  Consultez notre FAQ
                </a>
              </div>
            </div>

            {/* Contact Form */}
            <div className="md:col-span-2">
              <form onSubmit={handleSubmit} className="bg-card p-8 rounded-xl shadow-lg">
                <h3 className="text-2xl font-bold text-royalblue mb-6">Envoyez-nous un message</h3>

                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-bold text-text mb-2">
                      Nom complet <span className="text-coral">*</span>
                    </label>
                    <input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      className={`w-full p-3 border rounded-xl ${attempted && errors.name ? 'border-coral' : 'border-section'}`}
                      placeholder="Votre nom"
                    />
                    {attempted && errors.name && (
                      <p className="text-coral text-sm mt-1">{errors.name}</p>
                    )}
                  </div>

                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-bold text-text mb-2">
                        Email <span className="text-coral">*</span>
                      </label>
                      <input
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleChange}
                        className={`w-full p-3 border rounded-xl ${attempted && errors.email ? 'border-coral' : 'border-section'}`}
                        placeholder="votre@email.com"
                      />
                      {attempted && errors.email && (
                        <p className="text-coral text-sm mt-1">{errors.email}</p>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-bold text-text mb-2">
                        Téléphone
                      </label>
                      <input
                        type="tel"
                        name="phone"
                        value={formData.phone}
                        onChange={handleChange}
                        className={`w-full p-3 border rounded-xl ${attempted && errors.phone ? 'border-coral' : 'border-section'}`}
                        placeholder="+213 555 123 456"
                      />
                      {attempted && errors.phone && (
                        <p className="text-coral text-sm mt-1">{errors.phone}</p>
                      )}
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-bold text-text mb-2">
                      Sujet <span className="text-coral">*</span>
                    </label>
                    <select
                      name="subject"
                      value={formData.subject}
                      onChange={handleChange}
                      className="w-full p-3 border border-section rounded-xl"
                    >
                      {subjects.map(subject => (
                        <option key={subject} value={subject}>{subject}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-bold text-text mb-2">
                      Message <span className="text-coral">*</span>
                    </label>
                    <textarea
                      name="message"
                      value={formData.message}
                      onChange={handleChange}
                      rows="6"
                      className={`w-full p-3 border rounded-xl ${attempted && errors.message ? 'border-coral' : 'border-section'}`}
                      placeholder="Décrivez votre demande en détail..."
                    />
                    {attempted && errors.message && (
                      <p className="text-coral text-sm mt-1">{errors.message}</p>
                    )}
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className={`w-full py-4 rounded-xl font-bold text-white text-lg shadow-lg transition ${isSubmitting ? 'bg-secondary cursor-not-allowed' : 'bg-royalblue hover:bg-mediterranean'
                      }`}
                  >
                    {isSubmitting ? 'Envoi en cours...' : 'Envoyer le message'}
                  </button>

                  <p className="text-xs text-secondary text-center">
                    En envoyant ce formulaire, vous acceptez notre politique de confidentialité.
                  </p>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default Contact;
