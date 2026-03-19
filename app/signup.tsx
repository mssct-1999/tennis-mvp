import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import * as Location from 'expo-location';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { PlayerLevel, useAppStore } from '@/data/store';

const levels: PlayerLevel[] = ['Beginner', 'Intermediate', 'Advanced'];

export default function SignupScreen() {
  const router = useRouter();
  const { signUp } = useAppStore();
  const [name, setName] = useState('');
  const [username, setUsername] = useState('');
  const [city, setCity] = useState('');
  const [nationality, setNationality] = useState('');
  const [level, setLevel] = useState<PlayerLevel>('Beginner');
  const [message, setMessage] = useState<string | null>(null);
  const [locationMessage, setLocationMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [lat, setLat] = useState<number | null>(null);
  const [lng, setLng] = useState<number | null>(null);

  const handleSignup = async () => {
    if (!name.trim() || !username.trim() || !city.trim() || !nationality.trim()) {
      setMessage('Fill in all fields.');
      return;
    }

    setLoading(true);
    await signUp({
      name: name.trim(),
      username: username.trim(),
      city: city.trim(),
      nationality: nationality.trim(),
      level,
      lat,
      lng,
    });
    setLoading(false);
    router.replace('/(tabs)/index');
  };

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.container}>
      <Text style={styles.title}>Create your profile</Text>
      <Text style={styles.subtitle}>Join the local tennis ladder.</Text>

      <Text style={styles.label}>Name</Text>
      <TextInput
        style={styles.input}
        value={name}
        onChangeText={setName}
        placeholder="Jamie Court"
      />

      <Text style={styles.label}>Username</Text>
      <TextInput
        style={styles.input}
        value={username}
        onChangeText={setUsername}
        placeholder="jamie"
        autoCapitalize="none"
      />

      <Text style={styles.label}>City</Text>
      <TextInput
        style={styles.input}
        value={city}
        onChangeText={setCity}
        placeholder="Paris"
      />

      <Text style={styles.label}>Nationality</Text>
      <TextInput
        style={styles.input}
        value={nationality}
        onChangeText={setNationality}
        placeholder="France"
      />

      <Pressable
        style={styles.locationButton}
        onPress={async () => {
          setLocationMessage(null);
          const { status } = await Location.requestForegroundPermissionsAsync();
          if (status !== 'granted') {
            setLocationMessage('Location permission denied.');
            return;
          }
          const current = await Location.getCurrentPositionAsync({});
          setLat(current.coords.latitude);
          setLng(current.coords.longitude);
          setLocationMessage('Location captured for distance matching.');
        }}>
        <Text style={styles.locationButtonText}>Use Current Location</Text>
      </Pressable>
      {locationMessage && <Text style={styles.message}>{locationMessage}</Text>}

      <Text style={styles.label}>Estimated level</Text>
      <View style={styles.levelRow}>
        {levels.map((item) => (
          <Pressable
            key={item}
            style={[styles.levelButton, level === item && styles.levelSelected]}
            onPress={() => setLevel(item)}>
            <Text style={[styles.levelText, level === item && styles.levelTextSelected]}>{item}</Text>
          </Pressable>
        ))}
      </View>

      {message && <Text style={styles.message}>{message}</Text>}

      <Pressable style={[styles.button, loading && styles.buttonDisabled]} onPress={handleSignup} disabled={loading}>
        <Text style={styles.buttonText}>{loading ? 'Creating...' : 'Sign Up'}</Text>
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
    marginTop: 12,
  },
  input: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 12,
    borderWidth: 1,
    borderColor: '#E5D7C7',
  },
  levelRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 8,
  },
  levelButton: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    paddingVertical: 10,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E5D7C7',
  },
  levelSelected: {
    backgroundColor: '#1B7F5A',
    borderColor: '#1B7F5A',
  },
  levelText: {
    fontWeight: '600',
    color: '#2D1B00',
    fontSize: 12,
  },
  levelTextSelected: {
    color: '#FFFFFF',
  },
  message: {
    color: '#B84532',
    marginTop: 10,
  },
  button: {
    marginTop: 24,
    backgroundColor: '#1B7F5A',
    paddingVertical: 14,
    borderRadius: 16,
    alignItems: 'center',
  },
  buttonDisabled: {
    opacity: 0.7,
  },
  locationButton: {
    marginTop: 12,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    paddingVertical: 10,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E5D7C7',
  },
  locationButtonText: {
    fontWeight: '600',
    color: '#2D1B00',
  },
  buttonText: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
});
