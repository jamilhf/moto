import * as Linking from 'expo-linking';
import { router } from 'expo-router';
import { useEffect } from 'react';
import { ActivityIndicator, Alert, View } from 'react-native';

import { useAuth } from '@/auth/auth-provider';

export default function AuthCallbackScreen() {
  const { completeOAuthRedirect } = useAuth();

  useEffect(() => {
    Linking.getInitialURL()
      .then((url) => {
        if (!url) throw new Error('No authentication response was received.');
        return completeOAuthRedirect(url);
      })
      .then(() => router.replace('/'))
      .catch((error) => {
        Alert.alert('Unable to complete sign-in', error instanceof Error ? error.message : 'Please try again.');
        router.replace('/sign-in');
      });
  }, [completeOAuthRedirect]);

  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
      <ActivityIndicator />
    </View>
  );
}
