import axios from 'axios';
// Mettre REACT_APP_USE_MOCK=false dans .env pour utiliser l'API Laravel
export const USE_MOCK = process.env.REACT_APP_USE_MOCK !== 'false';
const api = axios.create({
     baseURL: process.env.REACT_APP_API_URL || 'http://127.0.0.1:8000/api', 
     headers: {
         Accept: 'application/json' } });
api.interceptors.request.use((c) => { const t = localStorage.getItem('token'); if (t) c.headers.Authorization = `Bearer ${t}`; return c; });
export const wait = (v) => new Promise((r) => setTimeout(() => r(v), 250));
export const days = (a, b) => Math.max(0, Math.round((new Date(b) - new Date(a)) / 864e5));
export default api;
