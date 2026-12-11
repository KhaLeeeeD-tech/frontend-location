import api, { USE_MOCK, wait } from './api';
import { db } from './mock';
// Options supplémentaires + zones/frais de livraison
export const optionService = { all: () => (USE_MOCK ? wait({ options: db.options, zones: db.zones }) : api.get('/options').then((r) => r.data)) };
