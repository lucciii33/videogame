import client from './client';

export interface AuthUser {
  _id: string;
  firstName: string;
  lastName: string;
  email: string;
  token: string;
}

export interface AuthPayload {
  email: string;
  password: string;
  firstName?: string;
  lastName?: string;
}

function errorMessage(e: any) {
  return e?.response?.data?.message || e?.message || 'No se pudo conectar';
}

export const authService = {
  login: async ({email, password}: AuthPayload): Promise<AuthUser> => {
    try {
      const res = await client.post('/game-auth/login', {email, password});
      return res.data;
    } catch (e: any) {
      throw new Error(errorMessage(e));
    }
  },

  register: async ({
    email,
    password,
    firstName,
    lastName,
  }: AuthPayload): Promise<AuthUser> => {
    try {
      const res = await client.post('/game-auth/register', {
        email,
        password,
        firstName,
        lastName: lastName || firstName || 'Detective',
        terms: true,
      });
      return res.data;
    } catch (e: any) {
      throw new Error(errorMessage(e));
    }
  },

  /**
   * Borra la cuenta y todas sus partidas. Irreversible. El backend reconfirma
   * la contraseña porque el token vive 30 días guardado en el dispositivo.
   */
  deleteAccount: async (password: string): Promise<void> => {
    try {
      // axios manda el cuerpo de un DELETE en `data`, no como segundo argumento.
      await client.delete('/game-auth/me', {data: {password}});
    } catch (e: any) {
      throw new Error(errorMessage(e));
    }
  },
};
