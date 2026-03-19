import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';

import { supabase } from '@/data/supabase';

export type PlayerLevel = 'Beginner' | 'Intermediate' | 'Advanced';
export type MatchType = 'ranked' | 'friendly';

export type Player = {
  id: string;
  name: string;
  username: string;
  city: string;
  nationality: string;
  level: PlayerLevel;
  elo: number;
  wins: number;
  losses: number;
  lat: number | null;
  lng: number | null;
};

export type MatchStatus = 'pending' | 'confirmed';

export type Match = {
  id: string;
  playerAId: string;
  playerBId: string;
  winnerId: string;
  score: string;
  date: string; // YYYY-MM-DD
  type: MatchType;
  status: MatchStatus;
  confirmedBy: string[];
};

export type ChallengeStatus = 'pending' | 'accepted' | 'declined';

export type Challenge = {
  id: string;
  fromId: string;
  toId: string;
  createdAt: string; // YYYY-MM-DD
  matchType: MatchType;
  status: ChallengeStatus;
  matchId?: string;
};

type AppState = {
  currentUserId: string | null;
  players: Player[];
  matches: Match[];
  challenges: Challenge[];
};

type CreateMatchInput = {
  opponentId: string;
  winnerId: string;
  score: string;
  date: string;
  type: MatchType;
  challengeId?: string | null;
};

type Store = AppState & {
  loading: boolean;
  currentUser: Player | null;
  refresh: () => Promise<void>;
  signIn: (username: string) => Promise<boolean>;
  signUp: (input: Omit<Player, 'id' | 'elo' | 'wins' | 'losses'>) => Promise<void>;
  signOut: () => void;
  createMatch: (input: CreateMatchInput) => Promise<{ ok: boolean; message?: string; matchId?: string }>;
  confirmMatch: (matchId: string) => Promise<void>;
  sendChallenge: (toId: string, matchType: MatchType) => Promise<{ ok: boolean; message?: string }>;
  acceptChallenge: (challengeId: string) => Promise<void>;
  declineChallenge: (challengeId: string) => Promise<void>;
  linkChallengeToMatch: (challengeId: string, matchId: string) => Promise<void>;
  getLeaderboard: (city?: string | null) => Player[];
  getMatchesForUser: (userId: string) => Match[];
  getChallengesForUser: (userId: string) => { incoming: Challenge[]; outgoing: Challenge[] };
  getCityRank: (userId: string) => number | null;
  getLastMatch: (userId: string) => Match | null;
  getWinStreak: (userId: string) => number;
  getPlayerStats: (userId: string) => {
    totalMatches: number;
    wins: number;
    losses: number;
    winRate: number;
    rankedWins: number;
    rankedLosses: number;
    friendlyWins: number;
    friendlyLosses: number;
  };
  getBadges: (userId: string) => { id: string; label: string; description: string }[];
};

const MAX_MATCHES_PER_DAY = 3;
const STARTING_ELO = 1000;
const K_FACTOR = 24;

const seedPlayers: Player[] = [
  {
    id: 'p1',
    name: 'Alex Martin',
    username: 'alexm',
    city: 'Paris',
    nationality: 'France',
    level: 'Intermediate',
    elo: 1120,
    wins: 8,
    losses: 4,
    lat: 48.8566,
    lng: 2.3522,
  },
  {
    id: 'p2',
    name: 'Nora Silva',
    username: 'nora',
    city: 'Paris',
    nationality: 'Portugal',
    level: 'Advanced',
    elo: 1185,
    wins: 12,
    losses: 3,
    lat: 48.857,
    lng: 2.35,
  },
  {
    id: 'p3',
    name: 'Liam Chen',
    username: 'liam',
    city: 'Lyon',
    nationality: 'Canada',
    level: 'Beginner',
    elo: 980,
    wins: 2,
    losses: 5,
    lat: 45.764,
    lng: 4.8357,
  },
  {
    id: 'p4',
    name: 'Maya Dupont',
    username: 'maya',
    city: 'Marseille',
    nationality: 'France',
    level: 'Intermediate',
    elo: 1045,
    wins: 5,
    losses: 5,
    lat: 43.2965,
    lng: 5.3698,
  },
];

const seedMatches: Match[] = [
  {
    id: 'm1',
    playerAId: 'p1',
    playerBId: 'p2',
    winnerId: 'p2',
    score: '6-4 / 6-3',
    date: '2026-03-10',
    type: 'ranked',
    status: 'confirmed',
    confirmedBy: ['p1', 'p2'],
  },
  {
    id: 'm2',
    playerAId: 'p3',
    playerBId: 'p4',
    winnerId: 'p4',
    score: '6-2 / 6-4',
    date: '2026-03-12',
    type: 'friendly',
    status: 'confirmed',
    confirmedBy: ['p3', 'p4'],
  },
];

const seedChallenges: Challenge[] = [
  {
    id: 'c1',
    fromId: 'p1',
    toId: 'p3',
    createdAt: '2026-03-14',
    matchType: 'ranked',
    status: 'pending',
  },
];

const AppStoreContext = createContext<Store | null>(null);

const todayString = () => {
  const now = new Date();
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
};

const expectedScore = (playerElo: number, opponentElo: number) =>
  1 / (1 + Math.pow(10, (opponentElo - playerElo) / 400));

const applyElo = (players: Player[], winnerId: string, loserId: string) => {
  const winner = players.find((p) => p.id === winnerId);
  const loser = players.find((p) => p.id === loserId);
  if (!winner || !loser) return players;

  const winnerExpected = expectedScore(winner.elo, loser.elo);
  const loserExpected = expectedScore(loser.elo, winner.elo);

  const winnerElo = Math.round(winner.elo + K_FACTOR * (1 - winnerExpected));
  const loserElo = Math.round(loser.elo + K_FACTOR * (0 - loserExpected));

  return players.map((player) => {
    if (player.id === winnerId) {
      return { ...player, elo: winnerElo };
    }
    if (player.id === loserId) {
      return { ...player, elo: loserElo };
    }
    return player;
  });
};

const applyMatchResult = (
  players: Player[],
  winnerId: string,
  loserId: string,
  applyRankedElo: boolean
) => {
  const updatedPlayers = players.map((player) => {
    if (player.id === winnerId) {
      return { ...player, wins: player.wins + 1 };
    }
    if (player.id === loserId) {
      return { ...player, losses: player.losses + 1 };
    }
    return player;
  });
  return applyRankedElo ? applyElo(updatedPlayers, winnerId, loserId) : updatedPlayers;
};

const compareDateDesc = (a: string, b: string) => (a === b ? 0 : a > b ? -1 : 1);

const mapPlayerRow = (row: any): Player => ({
  id: row.id,
  name: row.name,
  username: row.username,
  city: row.city,
  nationality: row.nationality,
  level: row.level,
  elo: row.elo,
  wins: row.wins,
  losses: row.losses,
  lat: row.lat ?? null,
  lng: row.lng ?? null,
});

const mapMatchRow = (row: any): Match => ({
  id: row.id,
  playerAId: row.player_a_id,
  playerBId: row.player_b_id,
  winnerId: row.winner_id,
  score: row.score,
  date: row.date,
  type: row.match_type,
  status: row.status,
  confirmedBy: row.confirmed_by ?? [],
});

const mapChallengeRow = (row: any): Challenge => ({
  id: row.id,
  fromId: row.from_id,
  toId: row.to_id,
  createdAt: row.created_at,
  matchType: row.match_type,
  status: row.status,
  matchId: row.match_id ?? undefined,
});

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AppState>({
    currentUserId: 'p1',
    players: seedPlayers,
    matches: seedMatches,
    challenges: seedChallenges,
  });
  const [loading, setLoading] = useState(true);

  const refresh = async () => {
    if (!supabase) {
      setLoading(false);
      return;
    }

    setLoading(true);
    const [playersRes, matchesRes, challengesRes] = await Promise.all([
      supabase.from('players').select('*'),
      supabase.from('matches').select('*'),
      supabase.from('challenges').select('*'),
    ]);

    if (playersRes.error || matchesRes.error || challengesRes.error) {
      setLoading(false);
      return;
    }

    const players = (playersRes.data ?? []).map(mapPlayerRow);
    const matches = (matchesRes.data ?? []).map(mapMatchRow);
    const challenges = (challengesRes.data ?? []).map(mapChallengeRow);

    setState((prev) => ({
      ...prev,
      players,
      matches,
      challenges,
      currentUserId:
        prev.currentUserId && players.some((p) => p.id === prev.currentUserId)
          ? prev.currentUserId
          : null,
    }));
    setLoading(false);
  };

  useEffect(() => {
    refresh();
  }, []);

  const store = useMemo<Store>(() => {
    const currentUser = state.players.find((p) => p.id === state.currentUserId) ?? null;

    const signIn = async (username: string) => {
      if (!supabase) {
        const user = state.players.find((p) => p.username.toLowerCase() === username.toLowerCase());
        if (!user) return false;
        setState((prev) => ({ ...prev, currentUserId: user.id }));
        return true;
      }

      const { data, error } = await supabase
        .from('players')
        .select('*')
        .ilike('username', username)
        .limit(1)
        .maybeSingle();

      if (error || !data) return false;
      const user = mapPlayerRow(data);
      setState((prev) => ({
        ...prev,
        currentUserId: user.id,
        players: prev.players.some((p) => p.id === user.id) ? prev.players : [user, ...prev.players],
      }));
      return true;
    };

    const signUp = async (input: Omit<Player, 'id' | 'elo' | 'wins' | 'losses'>) => {
      if (!supabase) {
        const id = `p${Date.now()}`;
        const newPlayer: Player = { ...input, id, elo: STARTING_ELO, wins: 0, losses: 0 };
        setState((prev) => ({
          ...prev,
          currentUserId: id,
          players: [newPlayer, ...prev.players],
        }));
        return;
      }

      const { data, error } = await supabase
        .from('players')
        .insert({
          name: input.name,
          username: input.username,
          city: input.city,
          nationality: input.nationality,
          level: input.level,
          elo: STARTING_ELO,
          wins: 0,
          losses: 0,
          lat: input.lat,
          lng: input.lng,
        })
        .select('*')
        .single();

      if (error || !data) return;
      const newPlayer = mapPlayerRow(data);
      setState((prev) => ({
        ...prev,
        currentUserId: newPlayer.id,
        players: [newPlayer, ...prev.players],
      }));
    };

    const signOut = () => setState((prev) => ({ ...prev, currentUserId: null }));

    const createMatch = async (input: CreateMatchInput) => {
      if (!state.currentUserId) return { ok: false, message: 'Please sign in.' };
      const today = input.date || todayString();
      const todaysMatches = state.matches.filter(
        (match) =>
          match.date === today &&
          (match.playerAId === state.currentUserId || match.playerBId === state.currentUserId)
      );
      if (todaysMatches.length >= MAX_MATCHES_PER_DAY) {
        return { ok: false, message: `Limit reached: ${MAX_MATCHES_PER_DAY} matches per day.` };
      }

      if (!supabase) {
        const matchId = `m${Date.now()}`;
        const newMatch: Match = {
          id: matchId,
          playerAId: state.currentUserId,
          playerBId: input.opponentId,
          winnerId: input.winnerId,
          score: input.score,
          date: today,
          type: input.type,
          status: 'pending',
          confirmedBy: [state.currentUserId],
        };

        setState((prev) => ({
          ...prev,
          matches: [newMatch, ...prev.matches],
        }));

        if (input.challengeId) {
          setState((prev) => ({
            ...prev,
            challenges: prev.challenges.map((challenge) =>
              challenge.id === input.challengeId
                ? { ...challenge, matchId, status: 'accepted' }
                : challenge
            ),
          }));
        }

        return { ok: true, matchId };
      }

      const { data, error } = await supabase
        .from('matches')
        .insert({
          player_a_id: state.currentUserId,
          player_b_id: input.opponentId,
          winner_id: input.winnerId,
          score: input.score,
          date: today,
          match_type: input.type,
          status: 'pending',
          confirmed_by: [state.currentUserId],
        })
        .select('*')
        .single();

      if (error || !data) return { ok: false, message: 'Unable to save match.' };
      const newMatch = mapMatchRow(data);

      setState((prev) => ({
        ...prev,
        matches: [newMatch, ...prev.matches],
      }));

      if (input.challengeId) {
        await supabase
          .from('challenges')
          .update({ match_id: newMatch.id, status: 'accepted' })
          .eq('id', input.challengeId);

        setState((prev) => ({
          ...prev,
          challenges: prev.challenges.map((challenge) =>
            challenge.id === input.challengeId
              ? { ...challenge, matchId: newMatch.id, status: 'accepted' }
              : challenge
          ),
        }));
      }

      return { ok: true, matchId: newMatch.id };
    };

    const confirmMatch = async (matchId: string) => {
      setState((prev) => {
        const match = prev.matches.find((m) => m.id === matchId);
        if (!match || !prev.currentUserId) return prev;
        if (match.confirmedBy.includes(prev.currentUserId)) return prev;

        const confirmedBy = [...match.confirmedBy, prev.currentUserId];
        const isConfirmed = confirmedBy.length >= 2;
        const updatedMatch = { ...match, confirmedBy, status: isConfirmed ? 'confirmed' : 'pending' };

        let updatedPlayers = prev.players;
        if (isConfirmed) {
          const loserId = match.winnerId === match.playerAId ? match.playerBId : match.playerAId;
          updatedPlayers = applyMatchResult(
            updatedPlayers,
            match.winnerId,
            loserId,
            match.type === 'ranked'
          );
        }

        if (supabase) {
          supabase
            .from('matches')
            .update({
              confirmed_by: confirmedBy,
              status: isConfirmed ? 'confirmed' : 'pending',
            })
            .eq('id', matchId);

          if (isConfirmed) {
            const winner = updatedPlayers.find((p) => p.id === match.winnerId);
            const loserId = match.winnerId === match.playerAId ? match.playerBId : match.playerAId;
            const loser = updatedPlayers.find((p) => p.id === loserId);
            if (winner && loser) {
              supabase
                .from('players')
                .update({ elo: winner.elo, wins: winner.wins, losses: winner.losses })
                .eq('id', winner.id);
              supabase
                .from('players')
                .update({ elo: loser.elo, wins: loser.wins, losses: loser.losses })
                .eq('id', loser.id);
            }
          }
        }

        return {
          ...prev,
          matches: prev.matches.map((m) => (m.id === matchId ? updatedMatch : m)),
          players: updatedPlayers,
        };
      });
    };

    const sendChallenge = async (toId: string, matchType: MatchType) => {
      if (!state.currentUserId) return { ok: false, message: 'Please sign in.' };
      if (toId === state.currentUserId) return { ok: false, message: 'Pick another player.' };

      if (!supabase) {
        const challengeId = `c${Date.now()}`;
        const newChallenge: Challenge = {
          id: challengeId,
          fromId: state.currentUserId,
          toId,
          createdAt: todayString(),
          matchType,
          status: 'pending',
        };
        setState((prev) => ({ ...prev, challenges: [newChallenge, ...prev.challenges] }));
        return { ok: true };
      }

      const { data, error } = await supabase
        .from('challenges')
        .insert({
          from_id: state.currentUserId,
          to_id: toId,
          created_at: todayString(),
          match_type: matchType,
          status: 'pending',
        })
        .select('*')
        .single();

      if (error || !data) return { ok: false, message: 'Unable to send challenge.' };
      const newChallenge = mapChallengeRow(data);
      setState((prev) => ({ ...prev, challenges: [newChallenge, ...prev.challenges] }));
      return { ok: true };
    };

    const acceptChallenge = async (challengeId: string) => {
      if (supabase) {
        await supabase.from('challenges').update({ status: 'accepted' }).eq('id', challengeId);
      }
      setState((prev) => ({
        ...prev,
        challenges: prev.challenges.map((challenge) =>
          challenge.id === challengeId ? { ...challenge, status: 'accepted' } : challenge
        ),
      }));
    };

    const declineChallenge = async (challengeId: string) => {
      if (supabase) {
        await supabase.from('challenges').update({ status: 'declined' }).eq('id', challengeId);
      }
      setState((prev) => ({
        ...prev,
        challenges: prev.challenges.map((challenge) =>
          challenge.id === challengeId ? { ...challenge, status: 'declined' } : challenge
        ),
      }));
    };

    const linkChallengeToMatch = async (challengeId: string, matchId: string) => {
      if (supabase) {
        await supabase.from('challenges').update({ match_id: matchId }).eq('id', challengeId);
      }
      setState((prev) => ({
        ...prev,
        challenges: prev.challenges.map((challenge) =>
          challenge.id === challengeId ? { ...challenge, matchId } : challenge
        ),
      }));
    };

    const getLeaderboard = (city?: string | null) => {
      const list = city
        ? state.players.filter((player) => player.city.toLowerCase() === city.toLowerCase())
        : state.players;
      return [...list].sort((a, b) => b.elo - a.elo);
    };

    const getMatchesForUser = (userId: string) =>
      state.matches.filter((match) => match.playerAId === userId || match.playerBId === userId);

    const getChallengesForUser = (userId: string) => {
      const incoming = state.challenges.filter((challenge) => challenge.toId === userId);
      const outgoing = state.challenges.filter((challenge) => challenge.fromId === userId);
      return { incoming, outgoing };
    };

    const getCityRank = (userId: string) => {
      const user = state.players.find((player) => player.id === userId);
      if (!user) return null;
      const leaderboard = getLeaderboard(user.city);
      const rank = leaderboard.findIndex((player) => player.id === userId);
      return rank === -1 ? null : rank + 1;
    };

    const getLastMatch = (userId: string) => {
      const confirmed = getMatchesForUser(userId).filter((match) => match.status === 'confirmed');
      if (confirmed.length === 0) return null;
      return confirmed.reduce((latest, match) => {
        if (!latest) return match;
        return compareDateDesc(match.date, latest.date) === -1 ? match : latest;
      }, null as Match | null);
    };

    const getWinStreak = (userId: string) => {
      const confirmed = getMatchesForUser(userId)
        .filter((match) => match.status === 'confirmed')
        .sort((a, b) => compareDateDesc(a.date, b.date));

      let streak = 0;
      for (const match of confirmed) {
        const isWinner = match.winnerId === userId;
        if (!isWinner) break;
        streak += 1;
      }
      return streak;
    };

    const getPlayerStats = (userId: string) => {
      const confirmed = getMatchesForUser(userId).filter((match) => match.status === 'confirmed');
      let wins = 0;
      let losses = 0;
      let rankedWins = 0;
      let rankedLosses = 0;
      let friendlyWins = 0;
      let friendlyLosses = 0;

      confirmed.forEach((match) => {
        const isWinner = match.winnerId === userId;
        if (isWinner) {
          wins += 1;
          if (match.type === 'ranked') rankedWins += 1;
          else friendlyWins += 1;
        } else {
          losses += 1;
          if (match.type === 'ranked') rankedLosses += 1;
          else friendlyLosses += 1;
        }
      });

      const totalMatches = confirmed.length;
      const winRate = totalMatches === 0 ? 0 : Math.round((wins / totalMatches) * 100);

      return {
        totalMatches,
        wins,
        losses,
        winRate,
        rankedWins,
        rankedLosses,
        friendlyWins,
        friendlyLosses,
      };
    };

    const getBadges = (userId: string) => {
      const user = state.players.find((player) => player.id === userId);
      if (!user) return [];

      const badges: { id: string; label: string; description: string }[] = [];
      const cityRank = getCityRank(userId);
      const streak = getWinStreak(userId);
      const stats = getPlayerStats(userId);

      if (cityRank === 1) {
        badges.push({
          id: 'city-best',
          label: 'Best of the City',
          description: `#1 in ${user.city}`,
        });
      }
      if (streak >= 3) {
        badges.push({
          id: 'win-streak',
          label: 'Hot Streak',
          description: `${streak} wins in a row`,
        });
      }
      if (stats.totalMatches >= 10) {
        badges.push({
          id: 'veteran',
          label: 'Match Veteran',
          description: `${stats.totalMatches} matches played`,
        });
      }
      if (stats.totalMatches >= 5 && stats.winRate >= 70) {
        badges.push({
          id: 'clutch',
          label: 'Clutch Finisher',
          description: `${stats.winRate}% win rate`,
        });
      }

      return badges;
    };

    return {
      ...state,
      loading,
      currentUser,
      refresh,
      signIn,
      signUp,
      signOut,
      createMatch,
      confirmMatch,
      sendChallenge,
      acceptChallenge,
      declineChallenge,
      linkChallengeToMatch,
      getLeaderboard,
      getMatchesForUser,
      getChallengesForUser,
      getCityRank,
      getLastMatch,
      getWinStreak,
      getPlayerStats,
      getBadges,
    };
  }, [state, loading]);

  return <AppStoreContext.Provider value={store}>{children}</AppStoreContext.Provider>;
}

export function useAppStore() {
  const store = useContext(AppStoreContext);
  if (!store) {
    throw new Error('useAppStore must be used within AppProvider');
  }
  return store;
}
