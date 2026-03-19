import { Link, useRouter } from 'expo-router';
import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { GlassCard } from '@/components/glass-card';
import { useAppStore } from '@/data/store';

export default function HomeScreen() {
  const router = useRouter();
  const { currentUser, getLeaderboard } = useAppStore();
  const leaderboard = getLeaderboard();
  const topThree = leaderboard.slice(0, 3);
  const rank = currentUser
    ? leaderboard.findIndex((player) => player.id === currentUser.id) + 1
    : 0;

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.container}>
        <GlassCard style={styles.hero}>
          <Text style={styles.heroLabel}>Welcome back</Text>
          <Text style={styles.heroName}>{currentUser?.name ?? 'Player'}</Text>
          <View style={styles.heroStats}>
            <GlassCard style={styles.statCard}>
              <Text style={styles.statValue}>{currentUser?.elo ?? 1000}</Text>
              <Text style={styles.statLabel}>ELO Rating</Text>
            </GlassCard>
            <GlassCard style={styles.statCard}>
              <Text style={styles.statValue}>{rank || '-'}</Text>
              <Text style={styles.statLabel}>Global Rank</Text>
            </GlassCard>
            <GlassCard style={styles.statCard}>
              <Text style={styles.statValue}>
                {currentUser ? `${currentUser.wins}-${currentUser.losses}` : '0-0'}
              </Text>
              <Text style={styles.statLabel}>Record</Text>
            </GlassCard>
          </View>
        </GlassCard>

        <View style={styles.actions}>
          <Link href="/add-match" asChild>
            <Pressable style={[styles.actionButton, styles.primaryButton]}>
              <Text style={styles.primaryButtonText}>Add Match</Text>
            </Pressable>
          </Link>
          <Link href="/challenge-player" asChild>
            <Pressable style={[styles.actionButton, styles.secondaryButton]}>
              <Text style={styles.secondaryButtonText}>Challenge Player</Text>
            </Pressable>
          </Link>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Top Players</Text>
          {topThree.map((player, index) => (
            <Pressable key={player.id} onPress={() => router.push(`/player/${player.id}`)}>
              <GlassCard style={styles.leaderRow}>
                <Text style={styles.leaderRank}>#{index + 1}</Text>
                <View style={styles.leaderInfo}>
                  <Text style={styles.leaderName}>{player.name}</Text>
                  <Text style={styles.leaderMeta}>
                    {player.city} ? {player.level}
                  </Text>
                </View>
                <Text style={styles.leaderElo}>{player.elo}</Text>
              </GlassCard>
            </Pressable>
          ))}
        </View>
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
  hero: {
    borderRadius: 24,
    padding: 20,
    backgroundColor: 'rgba(18, 51, 44, 0.75)',
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  heroLabel: {
    color: '#B4E6D0',
    fontSize: 14,
    textTransform: 'uppercase',
    letterSpacing: 1.5,
    marginBottom: 6,
  },
  heroName: {
    color: '#FFFFFF',
    fontSize: 28,
    fontWeight: '700',
  },
  heroStats: {
    marginTop: 18,
    flexDirection: 'row',
    gap: 12,
  },
  statCard: {
    flex: 1,
    padding: 12,
    borderRadius: 16,
    backgroundColor: 'rgba(27, 78, 66, 0.55)',
  },
  statValue: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '700',
  },
  statLabel: {
    color: '#B4E6D0',
    fontSize: 12,
    marginTop: 4,
  },
  actions: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 16,
  },
  actionButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 16,
    alignItems: 'center',
  },
  primaryButton: {
    backgroundColor: '#F49F0A',
  },
  secondaryButton: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#D4C7BA',
  },
  primaryButtonText: {
    color: '#2D1B00',
    fontWeight: '700',
  },
  secondaryButtonText: {
    color: '#2D1B00',
    fontWeight: '600',
  },
  section: {
    marginTop: 28,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 12,
    color: '#2D1B00',
  },
  leaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 16,
    marginBottom: 10,
    backgroundColor: 'rgba(255, 255, 255, 0.7)',
  },
  leaderRank: {
    fontWeight: '700',
    color: '#1B4E42',
    width: 36,
  },
  leaderInfo: {
    flex: 1,
  },
  leaderName: {
    fontWeight: '700',
    color: '#2D1B00',
  },
  leaderMeta: {
    color: '#7A6B5D',
    fontSize: 12,
    marginTop: 2,
  },
  leaderElo: {
    fontWeight: '700',
    color: '#1B4E42',
  },
});
