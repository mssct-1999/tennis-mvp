import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';

import { GlassCard } from '@/components/glass-card';
import { MatchType, PlayerLevel, useAppStore } from '@/data/store';

const levelFilters: (PlayerLevel | 'All')[] = ['All', 'Beginner', 'Intermediate', 'Advanced'];

const toNumber = (value: string, fallback: number) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
};

const haversineKm = (lat1: number, lng1: number, lat2: number, lng2: number) => {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return 6371 * c;
};

export default function PartnersScreen() {
  const router = useRouter();
  const { currentUser, players, sendChallenge, getCityRank, getPlayerStats } = useAppStore();
  const [cityQuery, setCityQuery] = useState('');
  const [levelFilter, setLevelFilter] = useState<PlayerLevel | 'All'>('All');
  const [matchType, setMatchType] = useState<MatchType>('friendly');
  const [maxDistanceKm, setMaxDistanceKm] = useState('25');
  const [message, setMessage] = useState<string | null>(null);

  if (!currentUser) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.emptyState}>
          <Text style={styles.emptyTitle}>Sign in to find partners nearby.</Text>
        </View>
      </SafeAreaView>
    );
  }

  const availablePlayers = useMemo(
    () => players.filter((player) => player.id !== currentUser.id),
    [players, currentUser]
  );

  const distanceLimit = toNumber(maxDistanceKm, 25);

  const filteredPlayers = useMemo(() => {
    return availablePlayers.filter((player) => {
      const cityOk = cityQuery
        ? player.city.toLowerCase().includes(cityQuery.trim().toLowerCase())
        : true;
      const levelOk = levelFilter === 'All' ? true : player.level === levelFilter;
      let distanceOk = true;
      if (currentUser.lat !== null && currentUser.lng !== null && player.lat !== null && player.lng !== null) {
        const distance = haversineKm(currentUser.lat, currentUser.lng, player.lat, player.lng);
        distanceOk = distance <= distanceLimit;
      }
      return cityOk && levelOk && distanceOk;
    });
  }, [availablePlayers, cityQuery, levelFilter, currentUser, distanceLimit]);

  const nearYou = useMemo(() => {
    if (currentUser.lat === null || currentUser.lng === null) return [];
    return availablePlayers
      .filter((player) => player.lat !== null && player.lng !== null)
      .map((player) => ({
        player,
        distance: haversineKm(currentUser.lat as number, currentUser.lng as number, player.lat as number, player.lng as number),
      }))
      .sort((a, b) => a.distance - b.distance)
      .slice(0, 5);
  }, [availablePlayers, currentUser]);

  const handleSend = async (playerId: string, playerName: string) => {
    const result = await sendChallenge(playerId, matchType);
    if (!result.ok) {
      setMessage(result.message ?? 'Unable to send challenge.');
      return;
    }
    setMessage(`Challenge sent to ${playerName}.`);
  };

  const openPlayer = (playerId: string) => {
    router.push(`/player/${playerId}`);
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.title}>Find Partners</Text>
        <Text style={styles.subtitle}>Search by city, level, and distance, then send a ranked or friendly invite.</Text>

        <Text style={styles.label}>City</Text>
        <TextInput
          style={styles.input}
          value={cityQuery}
          onChangeText={setCityQuery}
          placeholder="Paris"
        />

        <Text style={styles.label}>Level</Text>
        <View style={styles.filterRow}>
          {levelFilters.map((level) => (
            <Pressable
              key={level}
              style={[styles.filterChip, levelFilter === level && styles.filterChipActive]}
              onPress={() => setLevelFilter(level)}>
              <Text style={[styles.filterChipText, levelFilter === level && styles.filterChipTextActive]}>
                {level}
              </Text>
            </Pressable>
          ))}
        </View>

        <Text style={styles.label}>Max Distance (km)</Text>
        <TextInput
          style={styles.input}
          value={maxDistanceKm}
          onChangeText={setMaxDistanceKm}
          placeholder="25"
          keyboardType="numeric"
        />

        <Text style={styles.label}>Match Type</Text>
        <View style={styles.typeRow}>
          <Pressable
            style={[styles.typeButton, matchType === 'ranked' && styles.typeSelected]}
            onPress={() => setMatchType('ranked')}>
            <Text style={[styles.typeText, matchType === 'ranked' && styles.typeTextSelected]}>Ranked</Text>
          </Pressable>
          <Pressable
            style={[styles.typeButton, matchType === 'friendly' && styles.typeSelected]}
            onPress={() => setMatchType('friendly')}>
            <Text style={[styles.typeText, matchType === 'friendly' && styles.typeTextSelected]}>
              Friendly
            </Text>
          </Pressable>
        </View>

        {message && <Text style={styles.message}>{message}</Text>}

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Closest Players</Text>
          {currentUser.lat === null || currentUser.lng === null ? (
            <Text style={styles.emptyText}>Add your location in signup to see distance-based matches.</Text>
          ) : null}
          {nearYou.length === 0 && <Text style={styles.emptyText}>No players nearby yet.</Text>}
          {nearYou.map(({ player, distance }) => {
            const rank = getCityRank(player.id);
            const stats = getPlayerStats(player.id);
            return (
              <GlassCard key={player.id} style={styles.playerCard}>
                <Pressable onPress={() => openPlayer(player.id)}>
                  <View style={styles.playerInfo}>
                    <Text style={styles.playerName}>{player.name}</Text>
                    <Text style={styles.playerMeta}>
                      {player.city} ? {player.level} ? {player.nationality}
                    </Text>
                    <Text style={styles.playerMeta}>
                      {distance.toFixed(1)} km away ? City rank {rank ? `#${rank}` : '-'} ? Win rate {stats.winRate}%
                    </Text>
                  </View>
                </Pressable>
                <Pressable
                  style={styles.challengeButton}
                  onPress={() => handleSend(player.id, player.name)}>
                  <Text style={styles.challengeButtonText}>Challenge</Text>
                </Pressable>
              </GlassCard>
            );
          })}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{cityQuery ? 'Search Results' : 'All Players'}</Text>
          {filteredPlayers.length === 0 && <Text style={styles.emptyText}>No players found.</Text>}
          {filteredPlayers.map((player) => {
            const rank = getCityRank(player.id);
            const stats = getPlayerStats(player.id);
            const distance =
              currentUser.lat !== null &&
              currentUser.lng !== null &&
              player.lat !== null &&
              player.lng !== null
                ? haversineKm(currentUser.lat, currentUser.lng, player.lat, player.lng)
                : null;
            return (
              <GlassCard key={player.id} style={styles.playerCard}>
                <Pressable onPress={() => openPlayer(player.id)}>
                  <View style={styles.playerInfo}>
                    <Text style={styles.playerName}>{player.name}</Text>
                    <Text style={styles.playerMeta}>
                      {player.city} ? {player.level} ? {player.nationality}
                    </Text>
                    <Text style={styles.playerMeta}>
                      City rank {rank ? `#${rank}` : '-'} ? Win rate {stats.winRate}%
                      {distance !== null ? ` ? ${distance.toFixed(1)} km` : ''}
                    </Text>
                  </View>
                </Pressable>
                <Pressable
                  style={styles.challengeButton}
                  onPress={() => handleSend(player.id, player.name)}>
                  <Text style={styles.challengeButtonText}>Challenge</Text>
                </Pressable>
              </GlassCard>
            );
          })}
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
    marginTop: 12,
  },
  input: {
    backgroundColor: 'rgba(255, 255, 255, 0.8)',
    borderRadius: 14,
    padding: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.6)',
  },
  filterRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  filterChip: {
    backgroundColor: 'rgba(255, 255, 255, 0.8)',
    borderRadius: 999,
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.6)',
  },
  filterChipActive: {
    backgroundColor: '#1B7F5A',
    borderColor: '#1B7F5A',
  },
  filterChipText: {
    color: '#2D1B00',
    fontWeight: '600',
    fontSize: 12,
  },
  filterChipTextActive: {
    color: '#FFFFFF',
  },
  typeRow: {
    flexDirection: 'row',
    gap: 10,
  },
  typeButton: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.8)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.6)',
    alignItems: 'center',
  },
  typeSelected: {
    borderColor: '#1B7F5A',
    backgroundColor: 'rgba(27, 127, 90, 0.2)',
  },
  typeText: {
    fontWeight: '600',
    color: '#2D1B00',
  },
  typeTextSelected: {
    color: '#1B7F5A',
  },
  message: {
    color: '#1B7F5A',
    marginTop: 12,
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
  playerCard: {
    padding: 14,
    borderRadius: 16,
    marginBottom: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.7)',
  },
  playerInfo: {
    marginBottom: 10,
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
  challengeButton: {
    alignSelf: 'flex-start',
    backgroundColor: '#F49F0A',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 12,
  },
  challengeButtonText: {
    fontWeight: '700',
    color: '#2D1B00',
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
  emptyText: {
    color: '#7A6B5D',
  },
});
