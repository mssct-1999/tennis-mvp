import { useRouter } from 'expo-router';
import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { GlassCard } from '@/components/glass-card';
import { useAppStore } from '@/data/store';

export default function ChallengesScreen() {
  const router = useRouter();
  const { currentUser, getChallengesForUser, players, acceptChallenge, declineChallenge } = useAppStore();

  if (!currentUser) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.emptyState}>
          <Text style={styles.emptyTitle}>Sign in to view challenges.</Text>
        </View>
      </SafeAreaView>
    );
  }

  const { incoming, outgoing } = getChallengesForUser(currentUser.id);

  const findPlayer = (id: string) => players.find((player) => player.id === id);

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.sectionTitle}>Incoming Challenges</Text>
        {incoming.length === 0 && <Text style={styles.emptyText}>No incoming challenges.</Text>}
        {incoming.map((challenge) => {
          const from = findPlayer(challenge.fromId);
          return (
            <GlassCard key={challenge.id} style={styles.card}>
              <Pressable onPress={() => router.push(`/player/${challenge.fromId}`)} style={styles.cardInfo}>
                <Text style={styles.cardTitle}>{from?.name ?? 'Player'}</Text>
                <Text style={styles.cardMeta}>
                  {from?.city ?? 'City'} ? {from?.level ?? 'Level'}
                </Text>
                <Text style={styles.cardMeta}>Sent {challenge.createdAt}</Text>
                <Text style={styles.cardMeta}>
                  {challenge.matchType === 'ranked' ? 'Ranked match' : 'Friendly match'}
                </Text>
              </Pressable>
              {challenge.status === 'pending' ? (
                <View style={styles.cardActions}>
                  <Pressable
                    style={[styles.actionButton, styles.primaryButton]}
                    onPress={async () => {
                      await acceptChallenge(challenge.id);
                      router.push({
                        pathname: '/add-match',
                        params: {
                          opponentId: challenge.fromId,
                          challengeId: challenge.id,
                          matchType: challenge.matchType,
                        },
                      });
                    }}>
                    <Text style={styles.primaryButtonText}>Accept</Text>
                  </Pressable>
                  <Pressable
                    style={[styles.actionButton, styles.secondaryButton]}
                    onPress={async () => {
                      await declineChallenge(challenge.id);
                    }}>
                    <Text style={styles.secondaryButtonText}>Decline</Text>
                  </Pressable>
                </View>
              ) : (
                <View style={styles.statusPill}>
                  <Text style={styles.statusText}>{challenge.status.toUpperCase()}</Text>
                </View>
              )}
            </GlassCard>
          );
        })}

        <Text style={[styles.sectionTitle, { marginTop: 24 }]}>Sent Challenges</Text>
        {outgoing.length === 0 && <Text style={styles.emptyText}>No sent challenges.</Text>}
        {outgoing.map((challenge) => {
          const to = findPlayer(challenge.toId);
          return (
            <GlassCard key={challenge.id} style={styles.card}>
              <Pressable onPress={() => router.push(`/player/${challenge.toId}`)} style={styles.cardInfo}>
                <Text style={styles.cardTitle}>{to?.name ?? 'Player'}</Text>
                <Text style={styles.cardMeta}>
                  {to?.city ?? 'City'} ? {to?.level ?? 'Level'}
                </Text>
                <Text style={styles.cardMeta}>Sent {challenge.createdAt}</Text>
                <Text style={styles.cardMeta}>
                  {challenge.matchType === 'ranked' ? 'Ranked match' : 'Friendly match'}
                </Text>
              </Pressable>
              <View style={styles.statusPill}>
                <Text style={styles.statusText}>{challenge.status.toUpperCase()}</Text>
              </View>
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
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#2D1B00',
    marginBottom: 12,
  },
  card: {
    borderRadius: 18,
    padding: 16,
    marginBottom: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.7)',
  },
  cardInfo: {
    marginBottom: 12,
  },
  cardTitle: {
    fontWeight: '700',
    fontSize: 16,
    color: '#2D1B00',
  },
  cardMeta: {
    color: '#7A6B5D',
    marginTop: 4,
    fontSize: 12,
  },
  cardActions: {
    flexDirection: 'row',
    gap: 10,
  },
  actionButton: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 12,
    alignItems: 'center',
  },
  primaryButton: {
    backgroundColor: '#1B7F5A',
  },
  secondaryButton: {
    backgroundColor: '#F3E7D8',
  },
  primaryButtonText: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  secondaryButtonText: {
    color: '#2D1B00',
    fontWeight: '600',
  },
  statusPill: {
    alignSelf: 'flex-start',
    backgroundColor: '#F3E7D8',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 999,
  },
  statusText: {
    color: '#2D1B00',
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.6,
  },
  emptyText: {
    color: '#7A6B5D',
    marginBottom: 12,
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
