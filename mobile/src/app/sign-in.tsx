import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, Button, Platform, SafeAreaView, StyleSheet, Text, TextInput, View } from 'react-native';

import { useAuth } from '@/auth/auth-provider';

export default function SignInScreen() {
  const { signInWithApple, signInWithEmail, signInAnonymously, signInWithGoogle, signUpWithEmail, sendMagicLink } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isWorking, setIsWorking] = useState(false);

  const run = async (operation: () => Promise<void>, success?: string) => {
    setIsWorking(true);
    try {
      await operation();
      if (success) Alert.alert('Check your email', success);
      else router.replace('/');
    } catch (error) {
      Alert.alert('Sign-in unavailable', error instanceof Error ? error.message : 'Please try again.');
    } finally {
      setIsWorking(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>A few words for your day.</Text>
        <Text style={styles.subtitle}>Sign in to keep your library close, or start as a guest.</Text>
        <TextInput autoCapitalize="none" autoComplete="email" keyboardType="email-address" onChangeText={setEmail} placeholder="Email" style={styles.input} value={email} />
        <TextInput autoCapitalize="none" autoComplete="password" onChangeText={setPassword} placeholder="Password" secureTextEntry style={styles.input} value={password} />
        <Button disabled={isWorking || !email || !password} title="Sign in" onPress={() => run(() => signInWithEmail(email, password))} />
        <Button disabled={isWorking || !email || !password} title="Create account" onPress={() => run(() => signUpWithEmail(email, password), 'Confirm your email to finish creating your account.')} />
        <Button disabled={isWorking || !email} title="Email me a magic link" onPress={() => run(() => sendMagicLink(email), 'Use the link on this device to sign in to Moto.')} />
        <View style={styles.divider} />
        <Button disabled={isWorking} title="Continue with Google" onPress={() => run(signInWithGoogle)} />
        {Platform.OS === 'ios' && <Button disabled={isWorking} title="Continue with Apple" onPress={() => run(signInWithApple)} />}
        <Button disabled={isWorking} title="Continue as guest" onPress={() => run(signInAnonymously)} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fffaf5' },
  content: { flex: 1, justifyContent: 'center', padding: 24, gap: 12 },
  title: { color: '#2f2924', fontSize: 32, fontWeight: '700', lineHeight: 40 },
  subtitle: { color: '#625a52', fontSize: 16, lineHeight: 24, marginBottom: 12 },
  input: { backgroundColor: '#fff', borderColor: '#d8cdc1', borderRadius: 10, borderWidth: 1, fontSize: 16, padding: 14 },
  divider: { borderTopColor: '#dfd5ca', borderTopWidth: StyleSheet.hairlineWidth, marginVertical: 8 },
});
