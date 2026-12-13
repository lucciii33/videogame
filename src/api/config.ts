import {Platform} from 'react-native';

/**
 * Host del backend, resuelto en tiempo de compilación.
 *
 * `__DEV__` es true en Metro (simulador o dispositivo con el bundler) y false
 * en cualquier build Release. Metro elimina la rama muerta al empaquetar, así
 * que nada de lo de desarrollo viaja dentro del .ipa que sube a TestFlight.
 *
 * OJO: esto NO es un secreto. Todo lo que se compila queda legible dentro del
 * binario; nunca pongas aquí claves privadas ni credenciales de servidor.
 */

// Desarrollo. Simulador de iOS: localhost resuelve contra el Mac. Emulador de
// Android: 10.0.2.2 es el alias del host. En un dispositivo físico conectado a
// Metro, cambia esto por la IP LAN de tu máquina (ahora: 192.168.1.174).
const DEV_HOST =
  Platform.OS === 'android' ? 'http://10.0.2.2:5000' : 'http://localhost:5000';

// Producción (TestFlight / App Store). Debe ser HTTPS: Info.plist tiene
// NSAllowsArbitraryLoads = false, así que iOS bloquea cualquier http:// plano.
const PROD_HOST = 'https://gamebackend-6oqo.onrender.com';

export const API_HOST = __DEV__ ? DEV_HOST : PROD_HOST;

export const API_BASE_URL = `${API_HOST}/api`;

// Política de privacidad. Cuelga del host, no de /api: es una página HTML
// pública, la misma URL que se declara en App Store Connect. El texto vive solo
// en el backend; la app únicamente enlaza a él.
export const PRIVACY_URL = `${API_HOST}/privacy`;
