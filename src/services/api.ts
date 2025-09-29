/// <reference types="vite/client" />

import axios from 'axios';

// Configuración de la instancia de Axios para conectar con el backend
const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api/', // URL base configurable via variable de entorno
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor para agregar token de autenticación si existe
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token'); // Asumiendo que el token se guarda en localStorage
    // No agregar token para la ruta de login para evitar conflictos al cambiar de usuario
    if (token && !config.url?.includes('/auth/token/')) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Interceptor para manejar errores de respuesta
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && !error.config.url?.includes('/auth/token/')) {
      // Token expirado, redirigir a login (solo si no es una petición de login)
      localStorage.removeItem('token');
      localStorage.removeItem('refreshToken');
      localStorage.removeItem('user');
      localStorage.removeItem('demoRole');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default api;