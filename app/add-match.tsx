import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { MatchType, useAppStore } from '@/data/store';

const todayString = () => {
  const now = new Date();
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
};

export default function AddMatchScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const { currentUser, players, challenges, createMatch } = useAppStore();
  const defaultOpponentId = typeof params.opponentId === 'string' ? params.opponentId : '';
  const challengeId = typeof params.challengeId === 'string' ? params.challengeId : null;
  const matchTypeParam = typeof params.matchType === 'string' ? params.matchType : null;

  const challengeMatchType = challengeId
    ? challenges.find((challenge) => challenge.id === challengeId)?.matchType
    : null;
  const defaultMatchType = (challengeMatchType || matchTypeParam || 'ranked') as MatchType;

  const availableOpponents = useMemo(
    () => players.filter((player) => player.id !== currentUser?.id),
    [players, currentUser]
  );

  const [opponentId, setOpponentId] = useState(defaultOpponentId);
  const [score, setScore] = useState('6-4 / 6-3');
  const [date, setDate] = useState(todayString());
  const [winnerId, setWinnerId] = useState(currentUser?.id ?? '');
  const [matchType, setMatchType] = useState<MatchType>(defaultMatchType);
  const [message, setMessage] = useState<string | null>(null);

  if (!currentUser) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.emptyState}>
          <Text style={styles.emptyTitle}>Sign in to record a match.</Text>
        </View>
      </SafeAreaView>
    );
  }

  const opponent = availableOpponents.find((player) => player.id === opponentId);

  const handleSubmit = async () => {
    if (!opponentId) {
      setMessage('Select an opponent.');
      return;
    }
    if (!score.trim()) {
      setMessage('Enter a score.');
      return;
    }
    if (!winnerId) {
      setMessage('Pick the winner.');
      return;
    }

    const result = await createMatch({ opponentId, winnerId, score, date, type: matchType, challengeId });
    if (!result.ok) {
      setMessage(result.message ?? 'Unable to save match.');
      return;
    }

    setMessage('Match added! Waiting for confirmation.');
    router.replace('/(tabs)/profile');
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Record a Match</Text>

      <Text style={styles.label}>Opponent</Text>
      <View style={styles.optionsList}>
        {availableOpponents.map((player) => (
          <Pressable
            key={player.id}
            style={[styles.optionButton, opponentId === player.id && styles.optionSelected]}
            onPress={() => {
              setOpponentId(player.id);
              if (winnerId === '' || winnerId === opponentId) {
                setWinnerId(currentUser.id);
              }
            }}>
            <Text style={styles.optionText}>{player.name}</Text>
            <Text style={styles.optionMeta}>{player.city}</Text>
          </Pressable>
        ))}
      </View>

      <Text style={styles.label}>Score</Text>
      <TextInput
        style={styles.input}
        value={score}
        onChangeText={setScore}
        placeholder="6-4 / 6-3"
      />

      <Text style={styles.label}>Date</Text>
      <TextInput
        style={styles.input}
        value={date}
        onChangeText={setDate}
        placeholder="YYYY-MM-DD"
      />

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

      <Text style={styles.label}>Winner</Text>
      <View style={styles.winnerRow}>
        <Pressable
          style={[styles.winnerButton, winnerId === currentUser.id && styles.winnerSelected]}
          onPress={() => setWinnerId(currentUser.id)}>
          <Text style={styles.winnerText}>{currentUser.name}</Text>
        </Pressable>
        <Pressable
          style={[styles.winnerButton, winnerId === opponentId && styles.winnerSelected]}
          onPress={() => opponentId && setWinnerId(opponentId)}>
          <Text style={styles.winnerText}>{opponent?.name ?? 'Opponent'}</Text>
        </Pressable>
      </View>

      {message && <Text style={styles.message}>{message}</Text>}

      <Pressable style={styles.submitButton} onPress={handleSubmit}>
        <Text style={styles.submitText}>Save Match</Text>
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
    marginBottom: 16,
  },
  label: {
    fontWeight: '600',
    color: '#2D1B00',
    marginTop: 12,
    marginBottom: 6,
  },
  optionsList: {
    gap: 10,
  },
  optionButton: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 12,
    borderWidth: 1,
    borderColor: '#E5D7C7',
  },
  optionSelected: {
    borderColor: '#1B7F5A',
    backgroundColor: '#E6F4ED',
  },
  optionText: {
    fontWeight: '700',
    color: '#2D1B00',
  },
  optionMeta: {
    color: '#7A6B5D',
    marginTop: 4,
    fontSize: 12,
  },
  input: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 12,
    borderWidth: 1,
    borderColor: '#E5D7C7',
  },
  typeRow: {
    flexDirection: 'row',
    gap: 10,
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
  winnerRow: {
    flexDirection: 'row',
    gap: 10,
  },
  winnerButton: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5D7C7',
    alignItems: 'center',
  },
  winnerSelected: {
    borderColor: '#1B7F5A',
    backgroundColor: '#E6F4ED',
  },
  winnerText: {
    fontWeight: '600',
    color: '#2D1B00',
  },
  message: {
    color: '#1B7F5A',
    marginTop: 12,
  },
  submitButton: {
    marginTop: 20,
    backgroundColor: '#1B7F5A',
    paddingVertical: 14,
    borderRadius: 16,
    alignItems: 'center',
  },
  submitText: {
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
