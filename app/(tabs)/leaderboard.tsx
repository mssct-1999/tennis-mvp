import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';

import { GlassCard } from '@/components/glass-card';
import { useAppStore } from '@/data/store';

export default function LeaderboardScreen() {
  const router = useRouter();
  const { currentUser, getLeaderboard } = useAppStore();
  const [mode, setMode] = useState<'global' | 'local'>('local');

  const leaderboard = useMemo(() => {
    if (!currentUser) return getLeaderboard();
    return mode === 'local' ? getLeaderboard(currentUser.city) : getLeaderboard();
  }, [currentUser, getLeaderboard, mode]);

  const rank = currentUser
    ? leaderboard.findIndex((player) => player.id === currentUser.id) + 1
    : 0;

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>Leaderboard</Text>
          <View style={styles.toggleRow}>
            <Pressable
              style={[styles.toggleButton, mode === 'local' && styles.toggleActive]}
              onPress={() => setMode('local')}>
              <Text style={[styles.toggleText, mode === 'local' && styles.toggleTextActive]}>Local</Text>
            </Pressable>
            <Pressable
              style={[styles.toggleButton, mode === 'global' && styles.toggleActive]}
              onPress={() => setMode('global')}>
              <Text style={[styles.toggleText, mode === 'global' && styles.toggleTextActive]}>Global</Text>
            </Pressable>
          </View>
        </View>

        <GlassCard style={styles.rankCard}>
          <Text style={styles.rankLabel}>Your position</Text>
          <Text style={styles.rankValue}>{rank || '-'}</Text>
          <Text style={styles.rankMeta}>{mode === 'local' ? currentUser?.city : 'Worldwide'}</Text>
        </GlassCard>

        {leaderboard.map((player, index) => (
          <Pressable key={player.id} onPress={() => router.push(`/player/${player.id}`)}>
            <GlassCard style={styles.playerRow}>
              <Text style={styles.playerRank}>#{index + 1}</Text>
              <View style={styles.playerInfo}>
                <Text style={styles.playerName}>{player.name}</Text>
                <Text style={styles.playerMeta}>
                  {player.city} ? {player.level}
                </Text>
              </View>
              <Text style={styles.playerElo}>{player.elo}</Text>
            </GlassCard>
          </Pressable>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: '#E8EEF2',
  },
  container: {
    padding: 20,
    paddingBottom: 40,
  },
  header: {
    marginBottom: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: '#2D1B00',
    marginBottom: 12,
  },
  toggleRow: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255, 255, 255, 0.8)',
    borderRadius: 999,
    padding: 4,
  },
  toggleButton: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 999,
    alignItems: 'center',
  },
  toggleActive: {
    backgroundColor: '#1B7F5A',
  },
  toggleText: {
    fontWeight: '600',
    color: '#7A6B5D',
  },
  toggleTextActive: {
    color: '#FFFFFF',
  },
  rankCard: {
    borderRadius: 20,
    padding: 18,
    marginBottom: 20,
    backgroundColor: 'rgba(18, 51, 44, 0.75)',
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  rankLabel: {
    color: '#B4E6D0',
    textTransform: 'uppercase',
    fontSize: 12,
    letterSpacing: 1.2,
  },
  rankValue: {
    color: '#FFFFFF',
    fontSize: 32,
    fontWeight: '700',
    marginTop: 6,
  },
  rankMeta: {
    color: '#B4E6D0',
    marginTop: 4,
  },
  playerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 16,
    marginBottom: 10,
    backgroundColor: 'rgba(255, 255, 255, 0.7)',
  },
  playerRank: {
    fontWeight: '700',
    color: '#1B4E42',
    width: 36,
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
    fontSize: 12,
    marginTop: 2,
  },
  playerElo: {
    fontWeight: '700',
    color: '#1B4E42',
  },
});
