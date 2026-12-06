import axios from 'axios';

const baseURL = import.meta.env.VITE_API_URL || 'http://localhost:4000';

const api = axios.create({
  baseURL,
  timeout: 10000,
  headers: { 'Content-Type': 'application/json' },
});

const TOKEN_KEY = 'tiempoapp.token';
const USUARIO_KEY = 'tiempoapp.usuario';
const EVENTO_NO_AUTORIZADO = 'tiempoapp:no-autorizado';

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(USUARIO_KEY);
      window.dispatchEvent(new Event(EVENTO_NO_AUTORIZADO));
    }
    return Promise.reject(error);
  }
);

export { TOKEN_KEY, USUARIO_KEY, EVENTO_NO_AUTORIZADO };
export default api;
