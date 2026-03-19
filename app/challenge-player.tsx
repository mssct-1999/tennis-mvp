import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { MatchType, useAppStore } from '@/data/store';

export default function ChallengePlayerScreen() {
  const { currentUser, players, sendChallenge } = useAppStore();
  const [selectedId, setSelectedId] = useState('');
  const [matchType, setMatchType] = useState<MatchType>('ranked');
  const [message, setMessage] = useState<string | null>(null);

  if (!currentUser) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.emptyState}>
          <Text style={styles.emptyTitle}>Sign in to challenge players.</Text>
        </View>
      </SafeAreaView>
    );
  }

  const availablePlayers = players.filter((player) => player.id !== currentUser.id);

  const handleSend = async () => {
    if (!selectedId) {
      setMessage('Select a player to challenge.');
      return;
    }
    const result = await sendChallenge(selectedId, matchType);
    if (!result.ok) {
      setMessage(result.message ?? 'Unable to send challenge.');
      return;
    }
    setMessage('Challenge sent!');
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Challenge a Player</Text>
      <Text style={styles.subtitle}>Pick someone close to your level and send the invite.</Text>

      <Text style={styles.label}>Match Type</Text>
      <View style={styles.typeRow}>
        <Pressable
          style={[styles.typeButton, matchType === 'ranked' && styles.typeSelected]}
          onPress={() => setMatchType('ranked')}>
          <Text style={[styles.typeText, matchType === 'ranked' && styles.typeTextSelected]}>
            Ranked
          </Text>
        </Pressable>
        <Pressable
          style={[styles.typeButton, matchType === 'friendly' && styles.typeSelected]}
          onPress={() => setMatchType('friendly')}>
          <Text style={[styles.typeText, matchType === 'friendly' && styles.typeTextSelected]}>
            Friendly
          </Text>
        </Pressable>
      </View>

      <View style={styles.list}>
        {availablePlayers.map((player) => (
          <Pressable
            key={player.id}
            style={[styles.playerCard, selectedId === player.id && styles.playerSelected]}
            onPress={() => setSelectedId(player.id)}>
            <View style={styles.playerInfo}>
              <Text style={styles.playerName}>{player.name}</Text>
              <Text style={styles.playerMeta}>
                {player.city} · {player.level}
              </Text>
            </View>
            <Text style={styles.playerElo}>{player.elo}</Text>
          </Pressable>
        ))}
      </View>

      {message && <Text style={styles.message}>{message}</Text>}

      <Pressable style={styles.sendButton} onPress={handleSend}>
        <Text style={styles.sendButtonText}>Send Challenge</Text>
      </Pressable>
    </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: '#F5F2ED',
  },
  container: {
    padding: 20,
    paddingBottom: 40,
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    color: '#2D1B00',
    marginBottom: 6,
  },
  subtitle: {
    color: '#7A6B5D',
    marginBottom: 16,
  },
  label: {
    fontWeight: '600',
    color: '#2D1B00',
    marginBottom: 6,
  },
  typeRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 16,
  },
  typeButton: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5D7C7',
    alignItems: 'center',
  },
  typeSelected: {
    borderColor: '#1B7F5A',
    backgroundColor: '#E6F4ED',
  },
  typeText: {
    fontWeight: '600',
    color: '#2D1B00',
  },
  typeTextSelected: {
    color: '#1B7F5A',
  },
  list: {
    gap: 10,
  },
  playerCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E5D7C7',
  },
  playerSelected: {
    borderColor: '#1B7F5A',
    backgroundColor: '#E6F4ED',
  },
  playerInfo: {
    flex: 1,
  },
  playerName: {
    fontWeight: '700',
    color: '#2D1B00',
  },
  playerMeta: {
    color: '#7A6B5D',
    marginTop: 4,
    fontSize: 12,
  },
  playerElo: {
    fontWeight: '700',
    color: '#1B4E42',
  },
  message: {
    color: '#1B7F5A',
    marginTop: 12,
  },
  sendButton: {
    marginTop: 18,
    backgroundColor: '#1B7F5A',
    paddingVertical: 14,
    borderRadius: 16,
    alignItems: 'center',
  },
  sendButtonText: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '600',
  },
});
