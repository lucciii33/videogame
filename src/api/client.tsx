import axios from 'axios';
import {Platform} from 'react-native';

// iOS sim: localhost works. Android emulator: 10.0.2.2 maps to host.
// Real device: cambia esto a la IP LAN de tu máquina (ej: http://192.168.1.42:5050)
const HOST =
  Platform.OS === 'android' ? 'http://10.0.2.2:5000' : 'http://localhost:5000';

const client = axios.create({
  baseURL: `${HOST}/api`,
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
