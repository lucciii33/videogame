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
};
