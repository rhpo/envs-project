import { useState } from 'react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import DestinationSelection from '../components/booking/DestinationSelection';
import TripSetup from '../components/booking/TripSetup';
import TransportBooking from '../components/booking/TransportBooking';
import HotelBooking from '../components/booking/HotelBooking';
import ActivitiesPlanning from '../components/booking/ActivitiesPlanning';
import ReviewPayment from '../components/booking/ReviewPayment';
import { useSEO, SEO_PAGES } from '../hooks/useSEO';

const Booking = () => {
  useSEO(SEO_PAGES.booking);
  const [step, setStep] = useState(1);
  const [bookingData, setBookingData] = useState({
    trip: null,
    destination: null,
    transport: null,
    hotel: null,
    activities: []
  });

  const steps = [
    { number: 1, title: 'Départ & dates' },
    { number: 2, title: 'Destination' },
    { number: 3, title: 'Transport' },
    { number: 4, title: 'Hébergement' },
    { number: 5, title: 'Activités' }
  ];

  const handleNext = (data) => {
    setBookingData({ ...bookingData, ...data });
    if (step === 5) {
      // Move to review/payment step
      setStep(6);
    } else {
      setStep(step + 1);
    }
  };

  const handlePrev = () => {
    if (step > 1) {
      setStep(step - 1);
    }
  };

  const handleEdit = (stepNum) => {
    setStep(stepNum);
  };

  // Fonction pour rendre le contenu de l'étape actuelle
  const renderStep = () => {
    switch (step) {
      case 1:
        return <TripSetup onNext={handleNext} initialTrip={bookingData.trip} />;
      case 2:
        return <DestinationSelection onNext={handleNext} trip={bookingData.trip} />;
      case 3:
        return <TransportBooking destination={bookingData.destination} trip={bookingData.trip} onNext={handleNext} onPrev={handlePrev} />;
      case 4:
        return <HotelBooking destination={bookingData.destination} trip={bookingData.trip} onNext={handleNext} onPrev={handlePrev} />;
      case 5:
        return <ActivitiesPlanning destination={bookingData.destination} onNext={handleNext} onPrev={handlePrev} />;
      case 6:
        return <ReviewPayment bookingData={bookingData} onEdit={handleEdit} />;
      default:
        return <TripSetup onNext={handleNext} initialTrip={bookingData.trip} />;
    }
  };

  return (
    <div className="bg-cream min-h-screen">
      <Navbar />

      <div className="container mx-auto px-4 py-12">
        {/* Progress Indicator */}
        {step <= 5 && (
          <div className="mb-12">
            <div className="flex justify-between items-center max-w-4xl mx-auto">
              {steps.map((s, idx) => (
                <div key={s.number} className="flex items-center flex-1">
                  <div className="flex flex-col items-center">
                    <div className={`w-12 h-12 rounded-full flex items-center justify-center font-bold text-white ${step >= s.number ? 'bg-royalblue' : 'bg-secondary'
                      }`}>
                      {s.number}
                    </div>
                    <div className={`mt-2 text-sm font-bold ${step >= s.number ? 'text-royalblue' : 'text-secondary'}`}>
                      {s.title}
                    </div>
                  </div>
                  {idx < steps.length - 1 && (
                    <div className={`flex-1 h-1 mx-4 ${step > s.number ? 'bg-royalblue' : 'bg-secondary'}`}></div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Step Content */}
        <div className="max-w-6xl mx-auto">
          {renderStep()}
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default Booking;
