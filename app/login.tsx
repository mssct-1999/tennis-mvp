import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useAppStore } from '@/data/store';

export default function LoginScreen() {
  const router = useRouter();
  const { signIn } = useAppStore();
  const [username, setUsername] = useState('');
  const [message, setMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!username.trim()) {
      setMessage('Enter your username.');
      return;
    }
    setLoading(true);
    const ok = await signIn(username.trim());
    setLoading(false);
    if (!ok) {
      setMessage('User not found. Try signing up.');
      return;
    }
    router.replace('/(tabs)/index');
  };

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.container}>
      <Text style={styles.title}>Welcome back</Text>
      <Text style={styles.subtitle}>Log in to track matches and rankings.</Text>

      <Text style={styles.label}>Username</Text>
      <TextInput
        style={styles.input}
        value={username}
        onChangeText={setUsername}
        placeholder="alexm"
        autoCapitalize="none"
      />

      {message && <Text style={styles.message}>{message}</Text>}

      <Pressable style={[styles.button, loading && styles.buttonDisabled]} onPress={handleLogin} disabled={loading}>
        <Text style={styles.buttonText}>{loading ? 'Signing in...' : 'Login'}</Text>
      </Pressable>
    </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: '#F5F2ED',
  },
  container: {
    flex: 1,
    padding: 24,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: '#2D1B00',
    marginBottom: 6,
  },
  subtitle: {
    color: '#7A6B5D',
    marginBottom: 20,
  },
  label: {
    fontWeight: '600',
    color: '#2D1B00',
    marginBottom: 6,
  },
  input: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 12,
    borderWidth: 1,
    borderColor: '#E5D7C7',
  },
  message: {
    color: '#B84532',
    marginTop: 10,
  },
  button: {
    marginTop: 20,
    backgroundColor: '#1B7F5A',
    paddingVertical: 14,
    borderRadius: 16,
    alignItems: 'center',
  },
  buttonDisabled: {
    opacity: 0.7,
  },
  buttonText: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
});
