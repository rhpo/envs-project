/**
 * Email Service - DÉSACTIVÉ
 * Les fonctions retournent maintenant success:true sans envoyer d'emails
 */

/**
 * Send welcome email to new user (DÉSACTIVÉ)
 */
exports.sendWelcomeEmail = async (to, name) => {
  console.log(`[EMAIL DÉSACTIVÉ] Welcome email to ${to} (${name})`);
  return { success: true };
};

/**
 * Send booking confirmation email (DÉSACTIVÉ)
 */
exports.sendBookingConfirmation = async (to, booking) => {
  console.log(`[EMAIL DÉSACTIVÉ] Booking confirmation to ${to} for ${booking.destination?.name}`);
  return { success: true };
};

/**
 * Send booking cancellation email (DÉSACTIVÉ)
 */
exports.sendBookingCancellation = async (to, booking) => {
  console.log(`[EMAIL DÉSACTIVÉ] Booking cancellation to ${to} for ${booking.destination?.name}`);
  return { success: true };
};

/**
 * Send admin notification (DÉSACTIVÉ)
 */
exports.sendAdminNotification = async (to, _message) => {
  console.log(`[EMAIL DÉSACTIVÉ] Admin notification to ${to}`);
  return { success: true };
};

/**
 * Send contact reply (DÉSACTIVÉ)
 */
exports.sendContactReply = async (to, _message) => {
  console.log(`[EMAIL DÉSACTIVÉ] Contact reply to ${to}`);
  return { success: true };
};
