import { useLocalSearchParams, useRouter } from 'expo-router';
import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { GlassCard } from '@/components/glass-card';
import { useAppStore } from '@/data/store';

export default function PlayerDetailScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const { players, getPlayerStats, getCityRank, getMatchesForUser } = useAppStore();

  const playerId = typeof params.id === 'string' ? params.id : '';
  const player = players.find((item) => item.id === playerId);

  if (!player) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.emptyState}>
          <Text style={styles.emptyTitle}>Player not found.</Text>
          <Pressable style={styles.backButton} onPress={() => router.back()}>
            <Text style={styles.backText}>Go Back</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  const stats = getPlayerStats(player.id);
  const cityRank = getCityRank(player.id);
  const matches = getMatchesForUser(player.id).slice(0, 5);

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.container}>
        <Pressable style={styles.backLink} onPress={() => router.back()}>
          <Text style={styles.backText}>Back</Text>
        </Pressable>

        <GlassCard style={styles.heroCard}>
          <Text style={styles.name}>{player.name}</Text>
          <Text style={styles.meta}>@{player.username}</Text>
          <Text style={styles.meta}>
            {player.city} ? {player.nationality} ? {player.level}
          </Text>
          <View style={styles.heroRow}>
            <View style={styles.heroStat}>
              <Text style={styles.heroValue}>{player.elo}</Text>
              <Text style={styles.heroLabel}>ELO</Text>
            </View>
            <View style={styles.heroStat}>
              <Text style={styles.heroValue}>{cityRank ? `#${cityRank}` : '-'}</Text>
              <Text style={styles.heroLabel}>City Rank</Text>
            </View>
          </View>
        </GlassCard>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Stats</Text>
          <View style={styles.statsRow}>
            <GlassCard style={styles.statCard}>
              <Text style={styles.statValue}>{stats.totalMatches}</Text>
              <Text style={styles.statLabel}>Matches</Text>
            </GlassCard>
            <GlassCard style={styles.statCard}>
              <Text style={styles.statValue}>{stats.winRate}%</Text>
              <Text style={styles.statLabel}>Win Rate</Text>
            </GlassCard>
          </View>
          <View style={styles.statsRow}>
            <GlassCard style={styles.statCard}>
              <Text style={styles.statValue}>{stats.rankedWins}-{stats.rankedLosses}</Text>
              <Text style={styles.statLabel}>Ranked</Text>
            </GlassCard>
            <GlassCard style={styles.statCard}>
              <Text style={styles.statValue}>{stats.friendlyWins}-{stats.friendlyLosses}</Text>
              <Text style={styles.statLabel}>Friendly</Text>
            </GlassCard>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Recent Matches</Text>
          {matches.length === 0 && <Text style={styles.emptyText}>No recent matches yet.</Text>}
          {matches.map((match) => (
            <GlassCard key={match.id} style={styles.matchCard}>
              <Text style={styles.matchTitle}>Match {match.id.slice(0, 5)}</Text>
              <Text style={styles.matchMeta}>
                {match.score} ? {match.date} ? {match.type}
              </Text>
              <Text style={styles.matchMeta}>Status: {match.status}</Text>
            </GlassCard>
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
  backLink: {
    marginBottom: 12,
  },
  backText: {
    color: '#1B7F5A',
    fontWeight: '600',
  },
  heroCard: {
    padding: 20,
    borderRadius: 24,
    backgroundColor: 'rgba(18, 51, 44, 0.75)',
  },
  name: {
    fontSize: 24,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  meta: {
    color: '#DFF6EA',
    marginTop: 4,
  },
  heroRow: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 16,
  },
  heroStat: {
    flex: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    borderRadius: 16,
    padding: 12,
    alignItems: 'center',
  },
  heroValue: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 18,
  },
  heroLabel: {
    color: '#B4E6D0',
    fontSize: 12,
    marginTop: 4,
  },
  section: {
    marginTop: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#2D1B00',
    marginBottom: 12,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 12,
  },
  statCard: {
    flex: 1,
    padding: 14,
    borderRadius: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.7)',
  },
  statValue: {
    fontWeight: '700',
    color: '#2D1B00',
    fontSize: 16,
  },
  statLabel: {
    color: '#7A6B5D',
    marginTop: 4,
  },
  matchCard: {
    padding: 14,
    borderRadius: 16,
    marginBottom: 10,
    backgroundColor: 'rgba(255, 255, 255, 0.7)',
  },
  matchTitle: {
    fontWeight: '700',
    color: '#2D1B00',
  },
  matchMeta: {
    color: '#7A6B5D',
    marginTop: 4,
    fontSize: 12,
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
  backButton: {
    marginTop: 12,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: '#1B7F5A',
  },
  emptyText: {
    color: '#7A6B5D',
  },
});
