import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { getFeaturedDestinations } from '../services/dataService';
import { useSEO, SEO_PAGES } from '../hooks/useSEO';

const LandingPage = () => {
  useSEO(SEO_PAGES.home);
  const [featuredDestinations, setFeaturedDestinations] = useState([]);

  // Load featured destinations on mount
  useEffect(() => {
    const loadFeaturedDestinations = () => {
      const featured = getFeaturedDestinations();
      setFeaturedDestinations(featured);
    };
    loadFeaturedDestinations();
  }, []);

  const testimonials = [
    { id: 1, name: "Rahim Arab", photo: "amine.jpg", text: "A great service overall, thankyou!", rating: 5 },
    { id: 3, name: "El-Miloudi Mohamed Rayane", photo: "karim.jpg", text: "Service impeccable, prix locaux, guides experts. Merci RahimTravel!", rating: 5 }
  ];

  return (
    <div className="bg-cream min-h-screen">
      <Navbar />

      <section className="relative h-screen flex items-center justify-center text-white " style={{
        backgroundImage: 'url(https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8Mnx8dHJhdmVsJTIwd2FsbHBhcGVyfGVufDB8fDB8fHww&fm=jpg&q=60&w=3000)'
      }}>
        <div className="absolute inset-0 bg-black opacity-30"></div>
        <div className="relative z-10 text-center px-4">
          <h1 className="text-6xl md:text-7xl font-bold mb-4">RahimTravel</h1>
          <h2 className="text-3xl md:text-4xl mb-6">Take your trips to another level</h2>
          <p className="text-xl mb-8 max-w-2xl mx-auto">Find your next destination.</p>
          <div className="flex flex-col md:flex-col gap-4 justify-center items-center mb-8">
            <input type="text" placeholder="Destination" className="px-4 py-3 rounded-xl text-text w-100" />
            <input type="date" className="px-4 py-3 rounded-xl w-64 text-text w-100" />
            <Link to="/booking" className="bg-royalblue text-white px-8 py-3 rounded-xl hover:bg-red transition shadow-lg font-bold w-100">Lookup!</Link>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20 px-4 bg-card">
        <div className="container mx-auto max-w-5xl">
          <h2 className="text-4xl font-bold text-royalblue text-center mb-12">Our Best Feedbacks!</h2>
          <div className="grid md:grid-cols-3 gap-8">
            {testimonials.map(testimonial => (
              <div key={testimonial.id} className="p-6 rounded-xl shadow">
                <div className="flex items-center mb-4">
                  <div className="w-12 h-12 bg-royalblue rounded-full mr-4"></div>
                  <div>
                    <div className="font-bold text-text">{testimonial.name}</div>
                    <div className="text-amber">{'⭐'.repeat(testimonial.rating)}</div>
                  </div>
                </div>
                <p className="text-secondary italic">&ldquo;{testimonial.text}&rdquo;</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Popular Destinations */}
      <section className="py-20 px-4 bg-section" style={{
        backgroundImage: 'url(https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8Mnx8dHJhdmVsJTIwd2FsbHBhcGVyfGVufDB8fDB8fHww&fm=jpg&q=60&w=3000)'
      }}>
        <div className="container mx-auto">
          <h2 className="text-4xl font-bold text-royalblue text-center mb-12">Where you can go:</h2>
          <div className="grid md:grid-cols-3 gap-8">
            {featuredDestinations.map(dest => (
              <div key={dest.id} className="card rounded-xl shadow-lg overflow-hidden hover:shadow-2xl transition">

                <div className="p-6">
                  <h3 className="text-2xl font-bold text-text mb-2">{dest.name}</h3>
                  <p className="text-secondary mb-4">{dest.description}</p>
                  <Link to={`/destinations/${dest.id}`} className="text-royalblue hover:text-mediterranean font-bold">DISCOVER →</Link>
                </div>
              </div>
            ))}
          </div>
          <div className="text-center mt-12">
            <Link to="/destinations" className="bg-royalblue text-white px-8 py-3 rounded-xl hover:bg-mediterranean transition shadow-lg inline-block">Check ALL Destinations</Link>
          </div>
        </div>
      </section>



      <Footer />
    </div>
  );
};

export default LandingPage;
