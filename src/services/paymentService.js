import api, { USE_MOCK, wait } from './api';
// Paiement en ligne.
// Démo : paiement simulé. En production, utilisez la passerelle (CMI au Maroc, Stripe, PayPal...) :
// Laravel crée le paiement et renvoie soit { paid, reference }, soit { redirect_url } vers la page sécurisée de la banque.
// Ne JAMAIS envoyer le numéro de carte à votre propre backend.
export const paymentService = {
  pay: (amount, info) => (USE_MOCK ? wait({ paid: true, reference: `PAY-${Date.now()}` }) : api.post('/payments', { amount, ...info }).then((r) => r.data)),
};
