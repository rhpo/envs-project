import { jsPDF } from 'jspdf';

/**
 * Génère un PDF de confirmation de réservation
 * @param {Object} booking - Objet réservation complet
 * @param {Object} user - Objet utilisateur
 * @returns {void} - Télécharge le PDF automatiquement
 */
export const generateBookingPDF = (booking, user) => {
  // Créer un nouveau document PDF (A4)
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4'
  });

  // Dimensions de la page
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 20;
  let yPos = margin;

  // Couleurs RahimTravel
  const primaryColor = [37, 99, 235]; // Blue-600
  const secondaryColor = [107, 114, 128]; // Gray-500
  const accentColor = [16, 185, 129]; // Green-500

  // ============================================
  // HEADER avec logo et titre
  // ============================================
  doc.setFillColor(...primaryColor);
  doc.rect(0, 0, pageWidth, 40, 'F');

  // Logo RahimTravel (texte stylisé)
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(28);
  doc.setFont('helvetica', 'bold');
  doc.text('RahimTravel', margin, yPos + 10);

  // Sous-titre
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text('Voyagez différemment en Algérie', margin, yPos + 17);

  // Référence de réservation en haut à droite
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.text(`Réf: ${booking.bookingRef}`, pageWidth - margin, yPos + 10, { align: 'right' });

  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  const bookingDate = new Date(booking.createdAt).toLocaleDateString('fr-FR', {
    day: '2-digit',
    month: 'long',
    year: 'numeric'
  });
  doc.text(`Date: ${bookingDate}`, pageWidth - margin, yPos + 17, { align: 'right' });

  yPos = 50;

  // ============================================
  // TITRE PRINCIPAL
  // ============================================
  doc.setTextColor(...primaryColor);
  doc.setFontSize(18);
  doc.setFont('helvetica', 'bold');
  doc.text('CONFIRMATION DE RÉSERVATION', pageWidth / 2, yPos, { align: 'center' });

  yPos += 15;

  // ============================================
  // INFORMATIONS CLIENT
  // ============================================
  doc.setFillColor(245, 245, 245);
  doc.roundedRect(margin, yPos, pageWidth - 2 * margin, 25, 3, 3, 'F');

  yPos += 7;
  doc.setTextColor(...secondaryColor);
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.text('Informations du voyageur', margin + 5, yPos);

  yPos += 7;
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(0, 0, 0);
  doc.text(`Nom: ${user.name}`, margin + 5, yPos);
  doc.text(`Email: ${user.email}`, pageWidth / 2 + 5, yPos);

  yPos += 6;
  doc.text(`Téléphone: ${user.phone || 'Non renseigné'}`, margin + 5, yPos);

  yPos += 12;

  // ============================================
  // DÉTAILS DU VOYAGE
  // ============================================
  doc.setFillColor(...primaryColor);
  doc.rect(margin, yPos, pageWidth - 2 * margin, 8, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.text('DÉTAILS DU VOYAGE', margin + 5, yPos + 5.5);

  yPos += 12;
  doc.setTextColor(0, 0, 0);
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');

  // Destination
  doc.setFont('helvetica', 'bold');
  doc.text('Destination:', margin + 5, yPos);
  doc.setFont('helvetica', 'normal');
  doc.text(booking.destination.name, margin + 40, yPos);
  if (booking.destination.region) {
    doc.setTextColor(...secondaryColor);
    doc.setFontSize(9);
    doc.text(`(${booking.destination.region})`, margin + 40 + doc.getTextWidth(booking.destination.name) + 2, yPos);
    doc.setTextColor(0, 0, 0);
    doc.setFontSize(10);
  }

  yPos += 7;

  // Dates
  const startDate = new Date(booking.trip.startDate).toLocaleDateString('fr-FR', {
    day: '2-digit',
    month: 'long',
    year: 'numeric'
  });
  const endDate = new Date(booking.trip.endDate).toLocaleDateString('fr-FR', {
    day: '2-digit',
    month: 'long',
    year: 'numeric'
  });

  doc.setFont('helvetica', 'bold');
  doc.text('Période:', margin + 5, yPos);
  doc.setFont('helvetica', 'normal');
  doc.text(`Du ${startDate}`, margin + 40, yPos);

  yPos += 6;
  doc.text(`Au ${endDate}`, margin + 40, yPos);

  yPos += 7;

  // Voyageurs
  const travelers = `${booking.trip.adults} adulte(s)${booking.trip.children > 0 ? ` + ${booking.trip.children} enfant(s)` : ''}`;
  doc.setFont('helvetica', 'bold');
  doc.text('Voyageurs:', margin + 5, yPos);
  doc.setFont('helvetica', 'normal');
  doc.text(travelers, margin + 40, yPos);

  yPos += 10;

  // ============================================
  // TRANSPORT
  // ============================================
  if (booking.transport) {
    doc.setFillColor(...accentColor);
    doc.rect(margin, yPos, pageWidth - 2 * margin, 7, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(11);
    doc.setFont('helvetica', 'bold');
    doc.text('TRANSPORT', margin + 5, yPos + 5);

    yPos += 11;
    doc.setTextColor(0, 0, 0);
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');

    const transportTypes = {
      flight: 'Vol',
      train: 'Train',
      bus: 'Bus',
      car: 'Voiture',
      ferry: 'Ferry'
    };

    doc.text(`Type: ${transportTypes[booking.transport.type] || booking.transport.type}`, margin + 5, yPos);
    if (booking.transport.company) {
      doc.text(`Compagnie: ${booking.transport.company}`, pageWidth / 2 + 5, yPos);
    }

    yPos += 6;
    if (booking.transport.route) {
      doc.text(`Itinéraire: ${booking.transport.route}`, margin + 5, yPos);
      yPos += 6;
    }
    if (booking.transport.flightNumber) {
      doc.text(`Vol N°: ${booking.transport.flightNumber}`, margin + 5, yPos);
      yPos += 6;
    }

    doc.setFont('helvetica', 'bold');
    doc.text(`Prix: ${booking.transport.price?.toLocaleString('fr-FR') || 0} ${booking.transport.currency}`, margin + 5, yPos);
    doc.setFont('helvetica', 'normal');

    yPos += 10;
  }

  // ============================================
  // HÉBERGEMENT
  // ============================================
  if (booking.hotel) {
    doc.setFillColor(...accentColor);
    doc.rect(margin, yPos, pageWidth - 2 * margin, 7, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(11);
    doc.setFont('helvetica', 'bold');
    doc.text('HÉBERGEMENT', margin + 5, yPos + 5);

    yPos += 11;
    doc.setTextColor(0, 0, 0);
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');

    doc.setFont('helvetica', 'bold');
    doc.text(booking.hotel.name, margin + 5, yPos);
    doc.setFont('helvetica', 'normal');
    if (booking.hotel.star) {
      doc.setTextColor(...accentColor);
      doc.text(`${'★'.repeat(booking.hotel.star)}`, margin + 5 + doc.getTextWidth(booking.hotel.name) + 2, yPos);
      doc.setTextColor(0, 0, 0);
    }

    yPos += 6;
    if (booking.hotel.address) {
      doc.setFontSize(9);
      doc.setTextColor(...secondaryColor);
      doc.text(booking.hotel.address, margin + 5, yPos);
      doc.setTextColor(0, 0, 0);
      doc.setFontSize(10);
      yPos += 6;
    }

    const checkIn = new Date(booking.hotel.checkIn).toLocaleDateString('fr-FR');
    const checkOut = new Date(booking.hotel.checkOut).toLocaleDateString('fr-FR');
    doc.text(`Check-in: ${checkIn}`, margin + 5, yPos);
    doc.text(`Check-out: ${checkOut}`, pageWidth / 2 + 5, yPos);

    yPos += 6;
    doc.text(`${booking.hotel.nights} nuit(s) - ${booking.hotel.roomType || 'Chambre'}`, margin + 5, yPos);

    yPos += 6;
    doc.setFont('helvetica', 'bold');
    doc.text(`Prix: ${booking.hotel.totalPrice?.toLocaleString('fr-FR') || 0} ${booking.hotel.currency}`, margin + 5, yPos);
    doc.setFont('helvetica', 'normal');

    yPos += 10;
  }

  // ============================================
  // ACTIVITÉS
  // ============================================
  if (booking.activities && booking.activities.length > 0) {
    doc.setFillColor(...accentColor);
    doc.rect(margin, yPos, pageWidth - 2 * margin, 7, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(11);
    doc.setFont('helvetica', 'bold');
    doc.text('ACTIVITÉS INCLUSES', margin + 5, yPos + 5);

    yPos += 11;
    doc.setTextColor(0, 0, 0);
    doc.setFontSize(9);
    doc.setFont('helvetica', 'normal');

    booking.activities.forEach((activity, index) => {
      doc.text(`${index + 1}. ${activity.name}`, margin + 5, yPos);
      if (activity.price) {
        doc.text(`${activity.price.toLocaleString('fr-FR')} ${activity.currency}`, pageWidth - margin - 5, yPos, { align: 'right' });
      }
      yPos += 5;
    });

    yPos += 5;
  }

  // ============================================
  // RÉCAPITULATIF FINANCIER
  // ============================================
  yPos += 5;
  doc.setFillColor(245, 245, 245);
  doc.roundedRect(margin, yPos, pageWidth - 2 * margin, 35, 3, 3, 'F');

  yPos += 7;
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(...primaryColor);
  doc.text('RÉCAPITULATIF FINANCIER', margin + 5, yPos);

  yPos += 8;
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(0, 0, 0);

  doc.text('Transport:', margin + 10, yPos);
  doc.text(`${booking.costs.transport?.toLocaleString('fr-FR') || 0} ${booking.costs.currency}`, pageWidth - margin - 10, yPos, { align: 'right' });

  yPos += 6;
  doc.text('Hébergement:', margin + 10, yPos);
  doc.text(`${booking.costs.hotel?.toLocaleString('fr-FR') || 0} ${booking.costs.currency}`, pageWidth - margin - 10, yPos, { align: 'right' });

  yPos += 6;
  doc.text('Activités:', margin + 10, yPos);
  doc.text(`${booking.costs.activities?.toLocaleString('fr-FR') || 0} ${booking.costs.currency}`, pageWidth - margin - 10, yPos, { align: 'right' });

  if (booking.costs.taxes > 0) {
    yPos += 6;
    doc.text('Taxes & frais:', margin + 10, yPos);
    doc.text(`${booking.costs.taxes?.toLocaleString('fr-FR') || 0} ${booking.costs.currency}`, pageWidth - margin - 10, yPos, { align: 'right' });
  }

  yPos += 8;
  doc.setDrawColor(...primaryColor);
  doc.setLineWidth(0.5);
  doc.line(margin + 10, yPos - 2, pageWidth - margin - 10, yPos - 2);

  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(...primaryColor);
  doc.text('TOTAL:', margin + 10, yPos);
  doc.text(`${booking.costs.total?.toLocaleString('fr-FR') || 0} ${booking.costs.currency}`, pageWidth - margin - 10, yPos, { align: 'right' });

  // ============================================
  // STATUT DE PAIEMENT
  // ============================================
  yPos += 12;
  const paymentStatus = {
    pending: { text: 'En attente', color: [234, 179, 8] },
    completed: { text: 'Payé', color: [16, 185, 129] },
    failed: { text: 'Échoué', color: [239, 68, 68] },
    cancelled: { text: 'Annulé', color: [107, 114, 128] }
  };

  const status = paymentStatus[booking.payment.status] || paymentStatus.pending;
  doc.setFillColor(...status.color);
  doc.roundedRect(margin + 5, yPos - 4, 40, 7, 2, 2, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(9);
  doc.setFont('helvetica', 'bold');
  doc.text(`Statut: ${status.text}`, margin + 7, yPos);

  // ============================================
  // FOOTER
  // ============================================
  yPos = pageHeight - 30;
  doc.setDrawColor(...secondaryColor);
  doc.setLineWidth(0.3);
  doc.line(margin, yPos, pageWidth - margin, yPos);

  yPos += 6;
  doc.setFontSize(8);
  doc.setTextColor(...secondaryColor);
  doc.setFont('helvetica', 'normal');
  doc.text('CONDITIONS GÉNÉRALES', margin, yPos);

  yPos += 5;
  doc.setFontSize(7);
  const conditions = [
    '• Cette confirmation est valable sous réserve de disponibilité des prestataires.',
    '• Veuillez vérifier tous les détails et nous contacter en cas d\'erreur.',
    '• Présentez ce document lors de votre arrivée à l\'hôtel et lors de l\'embarquement.'
  ];

  conditions.forEach(condition => {
    doc.text(condition, margin, yPos);
    yPos += 3.5;
  });

  yPos += 3;
  doc.setFontSize(8);
  doc.setFont('helvetica', 'bold');
  doc.text('Contact: contact@RahimTravel-algerie.com | +213 (0) 555 123 456', pageWidth / 2, yPos, { align: 'center' });

  // ============================================
  // TÉLÉCHARGEMENT
  // ============================================
  const filename = `confirmation-${booking.bookingRef}.pdf`;
  doc.save(filename);
};
