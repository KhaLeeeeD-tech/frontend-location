import api, { USE_MOCK, wait } from './api';
import { db } from './mock';
export const categoryService = { list: () => (USE_MOCK ? wait(db.categories) : api.get('/categories').then((r) => r.data)) };
