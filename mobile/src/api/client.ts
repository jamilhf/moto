import { supabase } from '@/auth/supabase';

const apiUrl = process.env.EXPO_PUBLIC_API_URL?.replace(/\/$/, '');

if (!apiUrl) {
  throw new Error('Missing EXPO_PUBLIC_API_URL. Copy .env.example to .env and configure the API URL.');
}

async function accessToken() {
  const { data, error } = await supabase.auth.getSession();
  if (error) throw error;
  if (!data.session?.access_token) throw new Error('You must be signed in to call the Moto API.');
  return data.session.access_token;
}

async function authenticatedFetch(path: string, retry = true): Promise<Response> {
  const response = await fetch(`${apiUrl}${path}`, {
    headers: { Authorization: `Bearer ${await accessToken()}` },
  });

  if (response.status === 401 && retry) {
    const { error } = await supabase.auth.refreshSession();
    if (error) throw error;
    return authenticatedFetch(path, false);
  }

  return response;
}

export type ApiIdentity = {
  id: string;
  email: string | null;
  is_anonymous: boolean;
  role: 'authenticated';
};

export async function getApiIdentity(): Promise<ApiIdentity> {
  const response = await authenticatedFetch('/v1/me');
  if (!response.ok) throw new Error(`API identity check failed (${response.status}).`);
  return response.json() as Promise<ApiIdentity>;
}
