import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Button, SafeAreaView, StyleSheet, Text, View } from 'react-native';

import { getApiIdentity } from '@/api/client';
import { useAuth } from '@/auth/auth-provider';

export default function HomeScreen() {
  const { signOut, user } = useAuth();
  const [apiStatus, setApiStatus] = useState('Verifying your API session…');

  useEffect(() => {
    getApiIdentity()
      .then((identity) => setApiStatus(`API session verified for ${identity.email ?? 'guest account'}.`))
      .catch(() => setApiStatus('Signed in locally. API session verification is unavailable.'));
  }, []);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>Welcome to Moto</Text>
        <Text style={styles.copy}>
          {user?.is_anonymous ? 'You are using a guest account.' : `Signed in as ${user?.email ?? 'your account'}.`}
        </Text>
        <Text style={styles.copy}>{apiStatus}</Text>
        <Button title="Sign out" onPress={() => signOut().then(() => router.replace('/sign-in'))} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fffaf5' },
  content: { flex: 1, justifyContent: 'center', padding: 24, gap: 16 },
  title: { fontSize: 32, fontWeight: '700', color: '#2f2924' },
  copy: { fontSize: 16, lineHeight: 24, color: '#625a52' },
});
