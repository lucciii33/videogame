import axios from 'axios';
import {API_BASE_URL} from './config';

const client = axios.create({
  baseURL: API_BASE_URL,
  headers: {'Content-Type': 'application/json'},
  timeout: 60000,
});

export function setAuthToken(token: string | null) {
  if (token) {
    client.defaults.headers.common.Authorization = `Bearer ${token}`;
  } else {
    delete client.defaults.headers.common.Authorization;
  }
}

// Si el token guardado ya no vale (expirado, o firmado con otro JWT_SECRET),
// el backend responde 401. Sin esto la app queda atrapada: reintenta con el
// mismo token muerto en cada pantalla y nunca vuelve al login.
let onUnauthorized: (() => void) | null = null;

export function setUnauthorizedHandler(handler: (() => void) | null) {
  onUnauthorized = handler;
}

client.interceptors.response.use(
  res => res,
  error => {
    if (error?.response?.status === 401) {
      onUnauthorized?.();
    }
    return Promise.reject(error);
  },
);

export default client;
