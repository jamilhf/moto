import * as AppleAuthentication from 'expo-apple-authentication';
import * as Crypto from 'expo-crypto';
import * as Linking from 'expo-linking';
import * as WebBrowser from 'expo-web-browser';
import type { Session, User } from '@supabase/supabase-js';
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

import { supabase } from './supabase';

WebBrowser.maybeCompleteAuthSession();

type AuthContextValue = {
  isLoading: boolean;
  session: Session | null;
  user: User | null;
  signInWithEmail: (email: string, password: string) => Promise<void>;
  signUpWithEmail: (email: string, password: string) => Promise<void>;
  signInAnonymously: () => Promise<void>;
  signInWithGoogle: () => Promise<void>;
  signInWithApple: () => Promise<void>;
  sendMagicLink: (email: string) => Promise<void>;
  completeOAuthRedirect: (url: string) => Promise<void>;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

function redirectUrl() {
  return Linking.createURL('auth/callback');
}

function throwIfError(error: Error | null) {
  if (error) throw error;
}

async function createAppleNonce() {
  const rawNonce = Array.from(Crypto.getRandomValues(new Uint8Array(16)) as Uint8Array)
    .map((byte) => byte.toString(16).padStart(2, '0'))
    .join('');
  const hashedNonce = await Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, rawNonce);
  return { hashedNonce, rawNonce };
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    supabase.auth.getSession().then(({ data, error }) => {
      if (mounted) {
        throwIfError(error);
        setSession(data.session);
        setIsLoading(false);
      }
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      setIsLoading(false);
    });

    return () => {
      mounted = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  const completeOAuthRedirect = useCallback(async (url: string) => {
    const { error } = await supabase.auth.exchangeCodeForSession(url);
    throwIfError(error);
  }, []);

  const openOAuth = useCallback(
    async (provider: 'google' | 'apple') => {
      const callback = redirectUrl();
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider,
        options: { redirectTo: callback, skipBrowserRedirect: true },
      });
      throwIfError(error);
      if (!data.url) throw new Error('The authentication provider did not return a sign-in URL.');

      const result = await WebBrowser.openAuthSessionAsync(data.url, callback);
      if (result.type === 'success') await completeOAuthRedirect(result.url);
      if (result.type === 'dismiss' || result.type === 'cancel') throw new Error('Sign-in was cancelled.');
    },
    [completeOAuthRedirect],
  );

  const value = useMemo<AuthContextValue>(
    () => ({
      isLoading,
      session,
      user: session?.user ?? null,
      signInWithEmail: async (email, password) => {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        throwIfError(error);
      },
      signUpWithEmail: async (email, password) => {
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: { emailRedirectTo: redirectUrl() },
        });
        throwIfError(error);
      },
      signInAnonymously: async () => {
        const { error } = await supabase.auth.signInAnonymously();
        throwIfError(error);
      },
      signInWithGoogle: () => openOAuth('google'),
      signInWithApple: async () => {
        if (await AppleAuthentication.isAvailableAsync()) {
          const { hashedNonce, rawNonce } = await createAppleNonce();
          const credential = await AppleAuthentication.signInAsync({
            nonce: hashedNonce,
            requestedScopes: [
              AppleAuthentication.AppleAuthenticationScope.FULL_NAME,
              AppleAuthentication.AppleAuthenticationScope.EMAIL,
            ],
          });
          if (!credential.identityToken) throw new Error('Apple did not return an identity token.');
          const { error } = await supabase.auth.signInWithIdToken({
            provider: 'apple',
            token: credential.identityToken,
            nonce: rawNonce,
          });
          throwIfError(error);
          return;
        }
        await openOAuth('apple');
      },
      sendMagicLink: async (email) => {
        const { error } = await supabase.auth.signInWithOtp({
          email,
          options: { emailRedirectTo: redirectUrl() },
        });
        throwIfError(error);
      },
      completeOAuthRedirect,
      signOut: async () => {
        const { error } = await supabase.auth.signOut();
        throwIfError(error);
      },
    }),
    [completeOAuthRedirect, isLoading, openOAuth, session],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside AuthProvider.');
  return context;
}
