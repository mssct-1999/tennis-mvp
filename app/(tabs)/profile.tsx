import { Link } from 'expo-router';
import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { GlassCard } from '@/components/glass-card';
import { useAppStore } from '@/data/store';

export default function ProfileScreen() {
  const {
    currentUser,
    signOut,
    getMatchesForUser,
    confirmMatch,
    players,
    getCityRank,
    getLastMatch,
    getPlayerStats,
    getWinStreak,
    getBadges,
  } = useAppStore();

  if (!currentUser) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.emptyState}>
          <Text style={styles.emptyTitle}>Welcome to Tennis MVP</Text>
          <Text style={styles.emptyText}>Sign in or create your profile to start.</Text>
          <View style={styles.authButtons}>
            <Link href="/login" asChild>
              <Pressable style={[styles.button, styles.primaryButton]}>
                <Text style={styles.primaryButtonText}>Login</Text>
              </Pressable>
            </Link>
            <Link href="/signup" asChild>
              <Pressable style={[styles.button, styles.secondaryButton]}>
                <Text style={styles.secondaryButtonText}>Sign Up</Text>
              </Pressable>
            </Link>
          </View>
        </View>
      </SafeAreaView>
    );
  }

  const matches = getMatchesForUser(currentUser.id);
  const stats = getPlayerStats(currentUser.id);
  const cityRank = getCityRank(currentUser.id);
  const lastMatch = getLastMatch(currentUser.id);
  const streak = getWinStreak(currentUser.id);
  const badges = getBadges(currentUser.id);

  const getPlayerName = (id: string) => players.find((player) => player.id === id)?.name ?? 'Player';

  const lastOpponentId = lastMatch
    ? lastMatch.playerAId === currentUser.id
      ? lastMatch.playerBId
      : lastMatch.playerAId
    : null;
  const lastOpponentName = lastOpponentId ? getPlayerName(lastOpponentId) : null;
  const lastResult = lastMatch ? (lastMatch.winnerId === currentUser.id ? 'Win' : 'Loss') : null;

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.container}>
        <GlassCard style={styles.profileCard}>
          <View>
            <Text style={styles.name}>{currentUser.name}</Text>
            <Text style={styles.meta}>@{currentUser.username} ? {currentUser.city}</Text>
            <Text style={styles.meta}>Nationality: {currentUser.nationality}</Text>
            <Text style={styles.meta}>Level: {currentUser.level}</Text>
          </View>
          <View style={styles.eloBadge}>
            <Text style={styles.eloValue}>{currentUser.elo}</Text>
            <Text style={styles.eloLabel}>ELO</Text>
          </View>
        </GlassCard>

        <View style={styles.recordRow}>
          <GlassCard style={styles.recordCard}>
            <Text style={styles.recordValue}>{currentUser.wins}</Text>
            <Text style={styles.recordLabel}>Wins</Text>
          </GlassCard>
          <GlassCard style={styles.recordCard}>
            <Text style={styles.recordValue}>{currentUser.losses}</Text>
            <Text style={styles.recordLabel}>Losses</Text>
          </GlassCard>
        </View>

        <GlassCard style={styles.detailsCard}>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>City rank</Text>
            <Text style={styles.detailValue}>{cityRank ? `#${cityRank}` : '-'}</Text>
          </View>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Win streak</Text>
            <Text style={styles.detailValue}>{streak} in a row</Text>
          </View>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Last game</Text>
            <Text style={styles.detailValue}>
              {lastMatch
                ? `${lastMatch.date} - ${lastOpponentName} - ${lastResult} - ${lastMatch.type}`
                : 'No games yet'}
            </Text>
          </View>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Total matches</Text>
            <Text style={styles.detailValue}>{stats.totalMatches}</Text>
          </View>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Win rate</Text>
            <Text style={styles.detailValue}>{stats.winRate}%</Text>
          </View>
        </GlassCard>

        <View style={styles.badgesSection}>
          <Text style={styles.sectionTitle}>Badges</Text>
          {badges.length === 0 && <Text style={styles.emptyText}>Play more to unlock badges.</Text>}
          <View style={styles.badgeRow}>
            {badges.map((badge) => (
              <GlassCard key={badge.id} style={styles.badgeCard}>
                <Text style={styles.badgeTitle}>{badge.label}</Text>
                <Text style={styles.badgeMeta}>{badge.description}</Text>
              </GlassCard>
            ))}
          </View>
        </View>

        <View style={styles.statsSection}>
          <Text style={styles.sectionTitle}>Stats Breakdown</Text>
          <View style={styles.statsRow}>
            <GlassCard style={styles.statChip}>
              <Text style={styles.statChipValue}>{stats.rankedWins}-{stats.rankedLosses}</Text>
              <Text style={styles.statChipLabel}>Ranked</Text>
            </GlassCard>
            <GlassCard style={styles.statChip}>
              <Text style={styles.statChipValue}>{stats.friendlyWins}-{stats.friendlyLosses}</Text>
              <Text style={styles.statChipLabel}>Friendly</Text>
            </GlassCard>
          </View>
        </View>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Match History</Text>
          <Pressable onPress={signOut}>
            <Text style={styles.signOutText}>Sign out</Text>
          </Pressable>
        </View>

        {matches.length === 0 && <Text style={styles.emptyText}>No matches yet.</Text>}
        {matches.map((match) => {
          const opponentId = match.playerAId === currentUser.id ? match.playerBId : match.playerAId;
          const opponentName = getPlayerName(opponentId);
          const isWinner = match.winnerId === currentUser.id;
          const canConfirm = !match.confirmedBy.includes(currentUser.id) && match.status === 'pending';

          return (
            <GlassCard key={match.id} style={styles.matchCard}>
              <View style={styles.matchInfo}>
                <Text style={styles.matchTitle}>{opponentName}</Text>
                <Text style={styles.matchMeta}>
                  {match.score} - {match.date} - {match.type}
                </Text>
                <Text style={[styles.matchResult, isWinner ? styles.win : styles.loss]}>
                  {isWinner ? 'Win' : 'Loss'} ? {match.status}
                </Text>
              </View>
              {canConfirm ? (
                <Pressable style={styles.confirmButton} onPress={async () => confirmMatch(match.id)}>
                  <Text style={styles.confirmButtonText}>Confirm</Text>
                </Pressable>
              ) : (
                <View style={styles.confirmedPill}>
                  <Text style={styles.confirmedText}>{match.status.toUpperCase()}</Text>
                </View>
              )}
            </GlassCard>
          );
        })}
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
  profileCard: {
    padding: 20,
    borderRadius: 22,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: 'rgba(18, 51, 44, 0.75)',
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  name: {
    fontSize: 22,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  meta: {
    color: '#B4E6D0',
    marginTop: 4,
  },
  eloBadge: {
    backgroundColor: '#1B7F5A',
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 16,
    alignItems: 'center',
  },
  eloValue: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '700',
  },
  eloLabel: {
    color: '#DFF6EA',
    fontSize: 12,
  },
  recordRow: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 16,
  },
  recordCard: {
    flex: 1,
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.7)',
  },
  recordValue: {
    fontSize: 18,
    fontWeight: '700',
    color: '#2D1B00',
  },
  recordLabel: {
    color: '#7A6B5D',
    marginTop: 4,
  },
  detailsCard: {
    borderRadius: 16,
    padding: 16,
    marginTop: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.7)',
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  detailLabel: {
    color: '#7A6B5D',
    fontSize: 12,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  detailValue: {
    fontWeight: '700',
    color: '#2D1B00',
  },
  badgesSection: {
    marginTop: 20,
  },
  badgeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginTop: 10,
  },
  badgeCard: {
    borderRadius: 14,
    padding: 12,
    minWidth: '48%',
    backgroundColor: 'rgba(255, 255, 255, 0.7)',
  },
  badgeTitle: {
    fontWeight: '700',
    color: '#2D1B00',
  },
  badgeMeta: {
    color: '#7A6B5D',
    fontSize: 12,
    marginTop: 4,
  },
  statsSection: {
    marginTop: 20,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 10,
  },
  statChip: {
    flex: 1,
    borderRadius: 14,
    padding: 12,
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.7)',
  },
  statChipValue: {
    fontWeight: '700',
    color: '#2D1B00',
  },
  statChipLabel: {
    color: '#7A6B5D',
    marginTop: 4,
    fontSize: 12,
  },
  sectionHeader: {
    marginTop: 24,
    marginBottom: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#2D1B00',
  },
  signOutText: {
    color: '#1B7F5A',
    fontWeight: '600',
  },
  matchCard: {
    borderRadius: 16,
    padding: 14,
    marginBottom: 10,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.75)',
  },
  matchInfo: {
    flex: 1,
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
  matchResult: {
    marginTop: 6,
    fontWeight: '700',
    textTransform: 'uppercase',
    fontSize: 12,
  },
  win: {
    color: '#1B7F5A',
  },
  loss: {
    color: '#B84532',
  },
  confirmButton: {
    backgroundColor: '#F49F0A',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 12,
  },
  confirmButtonText: {
    fontWeight: '700',
    color: '#2D1B00',
  },
  confirmedPill: {
    backgroundColor: '#F3E7D8',
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 999,
  },
  confirmedText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#2D1B00',
  },
  emptyState: {
    flex: 1,
    padding: 24,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#E8EEF2',
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#2D1B00',
    marginBottom: 8,
  },
  emptyText: {
    color: '#7A6B5D',
    textAlign: 'center',
  },
  authButtons: {
    marginTop: 20,
    width: '100%',
    gap: 12,
  },
  button: {
    paddingVertical: 12,
    borderRadius: 14,
    alignItems: 'center',
  },
  primaryButton: {
    backgroundColor: '#1B7F5A',
  },
  secondaryButton: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#D4C7BA',
  },
  primaryButtonText: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  secondaryButtonText: {
    color: '#2D1B00',
    fontWeight: '600',
  },
});
