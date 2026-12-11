// Données temporaires pour l'aperçu sans API Laravel
const u = (id) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=1200&q=75`;
const L = (s) => `/images/${s}.jpg`; // à placer dans public/images/
const eqL = ['GPS', 'Bluetooth', 'Sièges cuir', 'Climatisation', 'Caméra de recul', 'Apple CarPlay'];
const eqN = ['Climatisation', 'Bluetooth', 'Radar de recul', 'Vitres électriques'];
const mk = (id, brand, model, category, price, seats, fuel, transmission, image, desc) => ({ id, brand, model, category, price, seats, fuel, transmission, image, status: 'Disponible', description: `${desc} Véhicule entretenu par nos équipes, assurance incluse.`, equipment: category === 'Luxe' ? eqL : eqN });
const vehicles = [
  mk(1, 'Mercedes', 'Classe G', 'Luxe', 3600, 5, 'Essence', 'Automatique', u('photo-1618843479313-40f8afb4b4d8'), 'Le tout-terrain de luxe par excellence.'),
  mk(2, 'Porsche', '911 Carrera', 'Luxe', 4200, 2, 'Essence', 'Automatique', u('photo-1503376780353-7e6692767b70'), 'Icône sportive, sensations pures.'),
  mk(3, 'BMW', 'Série 5', 'Luxe', 1900, 5, 'Diesel', 'Automatique', u('photo-1555215695-3004980ad54e'), 'Berline exécutive, confort exceptionnel.'),
  mk(4, 'Audi', 'Q7', 'Luxe', 2100, 7, 'Diesel', 'Automatique', u('photo-1606664515524-ed2f786a0bd6'), 'SUV sept places, technologie de pointe.'),
  mk(5, 'Tesla', 'Model S', 'Luxe', 2200, 5, 'Électrique', 'Automatique', u('photo-1560958089-b8a1929cea89'), 'Accélérations fulgurantes, zéro émission.'),
  mk(6, 'Ferrari', 'Roma', 'Luxe', 7000, 2, 'Essence', 'Automatique', u('photo-1583121274602-3e2820c69888'), 'Élégance italienne et V8 biturbo.'),
  mk(7, 'Range Rover', 'Sport', 'Luxe', 2800, 5, 'Diesel', 'Automatique', L('range-rover-sport'), 'SUV raffiné, aussi à l’aise en ville qu’en piste.'),
  mk(8, 'Mercedes', 'Classe S', 'Luxe', 3300, 5, 'Diesel', 'Automatique', L('mercedes-classe-s'), 'La limousine de référence pour vos événements.'),
  mk(9, 'Dacia', 'Logan', 'Normale', 300, 5, 'Diesel', 'Manuelle', L('dacia-logan'), 'Spacieuse et très économe.'),
  mk(10, 'Dacia', 'Sandero', 'Normale', 280, 5, 'Essence', 'Manuelle', L('dacia-sandero'), 'Citadine pratique et fiable.'),
  mk(11, 'Dacia', 'Duster', 'Normale', 450, 5, 'Diesel', 'Manuelle', L('dacia-duster'), 'SUV robuste pour toutes les routes.'),
  mk(12, 'Renault', 'Clio 5', 'Normale', 350, 5, 'Diesel', 'Manuelle', L('renault-clio'), 'Confortable et facile à conduire.'),
  mk(13, 'Peugeot', '208', 'Normale', 380, 5, 'Essence', 'Automatique', L('peugeot-208'), 'Look moderne, boîte automatique.'),
  mk(14, 'Volkswagen', 'Golf 8', 'Normale', 520, 5, 'Diesel', 'Automatique', L('golf-8'), 'La compacte premium par excellence.'),
  mk(15, 'Hyundai', 'i20', 'Normale', 330, 5, 'Essence', 'Manuelle', L('hyundai-i20'), 'Compacte moderne et bien équipée.'),
  mk(16, 'Toyota', 'Yaris', 'Normale', 340, 5, 'Hybride', 'Automatique', L('toyota-yaris'), 'Hybride sobre, idéale en ville.'),
];
vehicles[5].status = 'Loué';
vehicles[13].status = 'Maintenance';
const st = ['Terminée', 'Confirmée', 'Terminée', 'En attente', 'Terminée', 'Annulée'];
const m2 = (n) => String(n).padStart(2, '0');
const reservations = Array.from({ length: 14 }, (_, i) => {
  const v = vehicles[(i * 3) % 16], m = 7 + (i % 6), day = 1 + ((i * 3) % 20), n = 2 + (i % 5);
  const opts = i % 3 === 0 ? ['GPS'] : [];
  const delivery = i % 2 === 0;
  return { id: 200 + i, userId: 1 + (i % 2), customer: i % 2 ? 'Youssef Amrani' : 'Sara Benali', email: i % 2 ? 'youssef@mail.com' : 'client@driveluxe.com', phone: '+212 600 000 00' + (1 + (i % 2)), cin: 'JB' + (123450 + i), permis: 'P-' + (445500 + i), vehicleId: v.id,
    start: `2026-${m2(m)}-${m2(day)}`, end: `2026-${m2(m)}-${m2(day + n)}`, options: opts, mode: delivery ? 'livraison' : 'agence', zone: delivery ? 'Agadir centre' : '', address: delivery ? 'Hotel Atlas, Agadir' : '', deliveryFee: delivery ? 100 : 0, payment: i % 2 ? 'agence' : 'en ligne',
    total: v.price * n + opts.length * 50 * n + (delivery ? 100 : 0), status: st[i % 6] };
});
export const db = {
  categories: ['Luxe', 'Normale'],
  vehicles,
  reservations,
  options: [{ id: 'gps', name: 'GPS', price: 50 }, { id: 'baby', name: 'Siège bébé', price: 40 }, { id: 'driver', name: 'Conducteur additionnel', price: 60 }],
  zones: [{ name: 'Agadir centre', fee: 100 }, { name: 'Aéroport Al Massira', fee: 150 }, { name: 'Inezgane / Aït Melloul', fee: 120 }, { name: 'Taghazout', fee: 200 }, { name: 'Autre ville (devis)', fee: 400 }],
  users: [
    { id: 1, name: 'Sara Benali', email: 'client@driveluxe.com', phone: '+212 600 000 001', cin: 'JB123450', permis: 'P-445500', role: 'client', blocked: false },
    { id: 2, name: 'Youssef Amrani', email: 'youssef@mail.com', phone: '+212 600 000 002', cin: 'JB123451', permis: 'P-445501', role: 'client', blocked: false },
    { id: 3, name: 'Admin', email: 'admin@driveluxe.com', phone: '+212 600 000 003', role: 'admin' },
  ],
};
