/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { createClient } from '@supabase/supabase-js';
import { Contestant, Matchup, Vote, SupabaseConfig, Region } from '../types';
import { DEFAULT_CONTESTANTS, generateDefaultMatchups } from './defaultData';

// Retrieve credentials from localStorage or fallback to environment variables
const getSavedSupabaseConfig = (): SupabaseConfig => {
  const saved = localStorage.getItem('waterboyz_supabase_config');
  if (saved) {
    try {
      const parsed = JSON.parse(saved);
      if (parsed.supabaseUrl && parsed.supabaseAnonKey) {
        return {
          supabaseUrl: parsed.supabaseUrl,
          supabaseAnonKey: parsed.supabaseAnonKey,
          isCustomConfigured: true,
        };
      }
    } catch (e) {
      console.error('Failed to parse saved Supabase config:', e);
    }
  }

  // Fallback to process/import environment variables
  return {
    supabaseUrl: (import.meta.env.VITE_SUPABASE_URL as string) || '',
    supabaseAnonKey: (import.meta.env.VITE_SUPABASE_ANON_KEY as string) || '',
    isCustomConfigured: !!(import.meta.env.VITE_SUPABASE_URL && import.meta.env.VITE_SUPABASE_ANON_KEY),
  };
};

// Global config reference
export const supabaseConfig = getSavedSupabaseConfig();

// Initialize real Supabase client ONLY if credentials exist
export const supabase = supabaseConfig.supabaseUrl && supabaseConfig.supabaseAnonKey
  ? createClient(supabaseConfig.supabaseUrl, supabaseConfig.supabaseAnonKey)
  : null;

// ============================================================================
// LOCAL PERSISTENCE & MOCK DATABASE ENGINE
// This ensures that the app is 100% interactive and fully-featured in AI Studio
// ============================================================================

const LOCAL_CONTESTANTS_KEY = 'waterboyz_contestants';
const LOCAL_MATCHUPS_KEY = 'waterboyz_matchups';
const LOCAL_VOTES_KEY = 'waterboyz_votes';
const LOCAL_USER_EMAIL_KEY = 'waterboyz_user_email';

// Initialize local database with seeded data if empty
export function initLocalDb(forceReset = false) {
  if (forceReset || !localStorage.getItem(LOCAL_CONTESTANTS_KEY)) {
    localStorage.setItem(LOCAL_CONTESTANTS_KEY, JSON.stringify(DEFAULT_CONTESTANTS));
    const initialMatchups = generateDefaultMatchups(DEFAULT_CONTESTANTS);
    localStorage.setItem(LOCAL_MATCHUPS_KEY, JSON.stringify(initialMatchups));
    localStorage.setItem(LOCAL_VOTES_KEY, JSON.stringify([]));
    console.log('Seeded Local Database with 64 Atlanta-themed contestants.');
  }
}

// Ensure database is initialized
initLocalDb();

// Helper to get contestants
export function getLocalContestants(): Contestant[] {
  const data = localStorage.getItem(LOCAL_CONTESTANTS_KEY);
  return data ? JSON.parse(data) : DEFAULT_CONTESTANTS;
}

// Helper to get matchups
export function getLocalMatchups(): Matchup[] {
  const data = localStorage.getItem(LOCAL_MATCHUPS_KEY);
  if (!data) {
    const initial = generateDefaultMatchups(getLocalContestants());
    localStorage.setItem(LOCAL_MATCHUPS_KEY, JSON.stringify(initial));
    return initial;
  }
  return JSON.parse(data);
}

// Helper to get votes
export function getLocalVotes(): Vote[] {
  const data = localStorage.getItem(LOCAL_VOTES_KEY);
  return data ? JSON.parse(data) : [];
}

// Save dynamic configuration
export function saveSupabaseConfig(url: string, key: string) {
  if (url && key) {
    localStorage.setItem(
      'waterboyz_supabase_config',
      JSON.stringify({ supabaseUrl: url, supabaseAnonKey: key })
    );
    window.location.reload();
  } else {
    localStorage.removeItem('waterboyz_supabase_config');
    window.location.reload();
  }
}

// Clear dynamic configuration
export function clearSupabaseConfig() {
  localStorage.removeItem('waterboyz_supabase_config');
  window.location.reload();
}

// ============================================================================
// BRACKET ADVANCEMENT ALGORITHM
// Mathematical progression for single-elimination tournament
// ============================================================================

function getLocalAdvancementLocal(localMatchId: number, K: number): { childLocalId: number, isContestantA: boolean } {
  const roundSizes: number[] = [];
  let curr = K / 2;
  while (curr >= 1) {
    roundSizes.push(curr);
    curr /= 2;
  }
  
  let currentRoundOffset = 0;
  for (let r = 0; r < roundSizes.length; r++) {
    const roundSize = roundSizes[r];
    const roundEnd = currentRoundOffset + roundSize;
    if (localMatchId >= currentRoundOffset + 1 && localMatchId <= roundEnd) {
      const posInRound = localMatchId - currentRoundOffset;
      const childPos = Math.ceil(posInRound / 2);
      const nextRoundOffset = roundEnd;
      const childLocalId = nextRoundOffset + childPos;
      const isContestantA = posInRound % 2 !== 0;
      return { childLocalId, isContestantA };
    }
    currentRoundOffset = roundEnd;
  }
  
  return { childLocalId: localMatchId, isContestantA: true };
}

function getChildMatchupLocal(matchupId: number, size: number, regionsCount: number = 4): { childMatchId: number | null, isContestantA: boolean } {
  const S = size || 64;
  const R = regionsCount || 4;
  const K = S / R; // Contestants per region
  const M = K - 1; // Matchups per region
  
  if (R === 4) {
    if (matchupId >= 1 && matchupId <= 4 * M) {
      const regionIndex = Math.floor((matchupId - 1) / M);
      const regionOffset = regionIndex * M;
      const localMatchId = matchupId - regionOffset;
      
      if (localMatchId === M) {
        const f1 = 4 * M + 1;
        const f2 = 4 * M + 2;
        if (regionIndex === 0) return { childMatchId: f1, isContestantA: true };
        if (regionIndex === 1) return { childMatchId: f1, isContestantA: false };
        if (regionIndex === 2) return { childMatchId: f2, isContestantA: true };
        if (regionIndex === 3) return { childMatchId: f2, isContestantA: false };
      } else {
        const { childLocalId, isContestantA } = getLocalAdvancementLocal(localMatchId, K);
        return { childMatchId: regionOffset + childLocalId, isContestantA };
      }
    } else if (matchupId === 4 * M + 1 || matchupId === 4 * M + 2) {
      const champId = 4 * M + 3;
      return { childMatchId: champId, isContestantA: matchupId === (4 * M + 1) };
    }
  } else if (R === 2) {
    if (matchupId >= 1 && matchupId <= 2 * M) {
      const regionIndex = Math.floor((matchupId - 1) / M);
      const regionOffset = regionIndex * M;
      const localMatchId = matchupId - regionOffset;
      
      if (localMatchId === M) {
        const champId = 2 * M + 1;
        return { childMatchId: champId, isContestantA: regionIndex === 0 };
      } else {
        const { childLocalId, isContestantA } = getLocalAdvancementLocal(localMatchId, K);
        return { childMatchId: regionOffset + childLocalId, isContestantA };
      }
    }
  } else {
    if (matchupId >= 1 && matchupId < M) {
      const { childLocalId, isContestantA } = getLocalAdvancementLocal(matchupId, K);
      return { childMatchId: childLocalId, isContestantA };
    }
  }
  
  return { childMatchId: null, isContestantA: true };
}

export function advanceWinnerLocal(matchupId: number, winnerId: string): Matchup[] {
  const matchups = getLocalMatchups();
  const contestants = getLocalContestants();
  
  // Find current matchup
  const currentMatchIndex = matchups.findIndex(m => m.id === matchupId);
  if (currentMatchIndex === -1) return matchups;
  
  const currentMatch = matchups[currentMatchIndex];
  currentMatch.winner_id = winnerId;
  currentMatch.is_closed = true;
  currentMatch.is_active = false;
  
  // Deduce R and S from matchups list
  const uniqueRegions = Array.from(new Set(matchups.map(m => m.region).filter(r => r !== 'Finals')));
  const R = uniqueRegions.length || 4;
  let S = 64;
  if (matchups.length === 31) S = 32;
  else if (matchups.length === 15) S = 16;
  else if (matchups.length === 7) S = 8;
  else if (matchups.length === 63) S = 64;
  else S = matchups.length + 1;

  const { childMatchId, isContestantA } = getChildMatchupLocal(matchupId, S, R);
  
  // Propagate winner into child matchup if valid
  if (childMatchId !== null) {
    const childIndex = matchups.findIndex(m => m.id === childMatchId);
    if (childIndex !== -1) {
      if (isContestantA) {
        matchups[childIndex].contestant_a_id = winnerId;
      } else {
        matchups[childIndex].contestant_b_id = winnerId;
      }
    }
  }
  
  // Save updated matchups
  localStorage.setItem(LOCAL_MATCHUPS_KEY, JSON.stringify(matchups));
  return matchups;
}

// ============================================================================
// ADAPTER INTERFACE (SUPABASE PROXY OR LOCAL STORAGE BACKEND)
// ============================================================================

export const api = {
  // ============================================================================
  // MULTIPLE BRACKETS BACKEND API ACTIONS
  // ============================================================================
  getBrackets: async (): Promise<any[]> => {
    try {
      const res = await fetch('/api/brackets');
      if (res.ok) return await res.json();
    } catch (e) {
      console.error('Failed to fetch brackets from server, using local list:', e);
    }
    return [{
      id: 'default',
      name: 'Atlanta Cup 2026',
      created_at: new Date().toISOString(),
      status: 'active',
      is_active: true,
      contestants_count: getLocalContestants().length,
      votes_count: getLocalVotes().length
    }];
  },

  createBracket: async (name: string, description = '', size = 64, usePlaceholders = true): Promise<any> => {
    try {
      const res = await fetch('/api/brackets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, description, size, usePlaceholders })
      });
      if (res.ok) return await res.json();
    } catch (e) {
      console.error('Failed to create bracket on server:', e);
    }
    return null;
  },

  updateBracketMetadata: async (
    id: string, 
    name: string, 
    description: string, 
    guideTitle?: string, 
    guideContent?: string,
    regionsCount?: number,
    regions?: Array<{ name: string; description: string }>
  ): Promise<boolean> => {
    try {
      const res = await fetch(`/api/brackets/${id}/update`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          name, 
          description, 
          guide_title: guideTitle, 
          guide_content: guideContent,
          regions_count: regionsCount,
          regions
        })
      });
      if (res.ok) return true;
    } catch (e) {
      console.error(`Failed to update bracket ${id} metadata:`, e);
    }
    return false;
  },

  uploadImage: async (fileName: string, base64Data: string): Promise<string | null> => {
    if (supabase) {
      try {
        const cleaned = base64Data.replace(/^data:image\/\w+;base64,/, '');
        const binaryString = window.atob(cleaned);
        const len = binaryString.length;
        const bytes = new Uint8Array(len);
        for (let i = 0; i < len; i++) {
          bytes[i] = binaryString.charCodeAt(i);
        }
        
        const ext = fileName.split('.').pop() || 'png';
        const uniqueName = `${Date.now()}_${Math.random().toString(36).substring(2, 7)}.${ext}`;
        
        const { data, error } = await supabase.storage
          .from('contestants')
          .upload(uniqueName, bytes.buffer, {
            contentType: `image/${ext}`,
            cacheControl: '3600',
            upsert: false
          });
          
        if (error) {
          console.warn('Failed to upload to Supabase bucket, falling back to local Express bucket:', error);
        } else if (data) {
          const { data: { publicUrl } } = supabase.storage
            .from('contestants')
            .getPublicUrl(uniqueName);
          return publicUrl;
        }
      } catch (err) {
        console.warn('Error uploading to Supabase, falling back to local Express bucket:', err);
      }
    }

    try {
      const response = await fetch('/api/upload', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: fileName, data: base64Data })
      });
      if (response.ok) {
        const res = await response.json();
        return res.url;
      }
    } catch (e) {
      console.error('Failed to upload image to local server:', e);
    }
    return null;
  },

  selectBracket: async (id: string): Promise<boolean> => {
    try {
      const res = await fetch('/api/brackets/active/select', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id })
      });
      if (res.ok) return true;
    } catch (e) {
      console.error('Failed to set active bracket on server:', e);
    }
    return false;
  },

  updateBracketStatus: async (id: string, status: 'draft' | 'active' | 'archived'): Promise<boolean> => {
    try {
      const res = await fetch(`/api/brackets/${id}/status`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status })
      });
      if (res.ok) return true;
    } catch (e) {
      console.error('Failed to update bracket status on server:', e);
    }
    return false;
  },

  deleteBracket: async (id: string): Promise<boolean> => {
    try {
      const res = await fetch(`/api/brackets/${id}`, {
        method: 'DELETE'
      });
      if (res.ok) return true;
    } catch (e) {
      console.error('Failed to delete bracket from server:', e);
    }
    return false;
  },

  getActiveBracket: async (): Promise<any> => {
    try {
      const res = await fetch('/api/brackets/active');
      if (res.ok) return await res.json();
    } catch (e) {
      console.error('Failed to get active bracket from server:', e);
    }
    return null;
  },

  getBracket: async (id: string): Promise<any> => {
    try {
      const res = await fetch(`/api/brackets/${id}`);
      if (res.ok) return await res.json();
    } catch (e) {
      console.error(`Failed to get bracket ${id} from server:`, e);
    }
    return null;
  },

  // 1. Get all contestants
  getContestants: async (bracketId = 'active'): Promise<Contestant[]> => {
    if (supabase) {
      try {
        let tId = bracketId;
        if (bracketId === 'active') {
          const { data: activeT, error: tErr } = await supabase
            .from('tournaments')
            .select('id')
            .eq('status', 'active')
            .maybeSingle();
          if (tErr) throw tErr;
          if (activeT) {
            tId = activeT.id;
          } else {
            const { data: anyT } = await supabase.from('tournaments').select('id').limit(1).maybeSingle();
            if (anyT) tId = anyT.id;
          }
        }
        const { data, error } = await supabase
          .from('contestants')
          .select('*')
          .eq('tournament_id', tId);
        if (error) throw error;
        if (data && data.length > 0) {
          return data as Contestant[];
        }
      } catch (e) {
        console.warn("Supabase getContestants error, falling back to local storage:", e);
      }
    }

    try {
      const res = await fetch(`/api/brackets/${bracketId}`);
      if (res.ok) {
        const bracket = await res.json();
        return bracket.contestants || [];
      }
    } catch (e) {
      console.error(`Failed to get contestants from server bracket ${bracketId}:`, e);
    }
    return getLocalContestants();
  },

  // 2. Set/update contestants (Admin)
  saveContestant: async (contestant: Contestant, bracketId = 'active'): Promise<Contestant> => {
    try {
      const res = await fetch(`/api/brackets/${bracketId}/save-contestant`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(contestant)
      });
      if (res.ok) return await res.json();
    } catch (e) {
      console.error(`Server saveContestant error for bracket ${bracketId}, falling back:`, e);
    }
    
    const list = getLocalContestants();
    const idx = list.findIndex(c => c.id === contestant.id);
    if (idx !== -1) {
      list[idx] = contestant;
    } else {
      list.push(contestant);
    }
    localStorage.setItem(LOCAL_CONTESTANTS_KEY, JSON.stringify(list));
    return contestant;
  },

  deleteContestant: async (contestantId: string, bracketId = 'active'): Promise<any> => {
    try {
      const res = await fetch(`/api/brackets/${bracketId}/delete-contestant`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contestantId })
      });
      if (res.ok) return await res.json();
    } catch (e) {
      console.error(`Server deleteContestant error for bracket ${bracketId}, falling back:`, e);
    }
    
    const list = getLocalContestants();
    const updated = list.filter(c => c.id !== contestantId);
    localStorage.setItem(LOCAL_CONTESTANTS_KEY, JSON.stringify(updated));
    return { success: true, contestants: updated };
  },

  clearAllContestants: async (bracketId = 'active'): Promise<any> => {
    try {
      const res = await fetch(`/api/brackets/${bracketId}/clear-contestants`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      });
      if (res.ok) return await res.json();
    } catch (e) {
      console.error(`Server clearAllContestants error for bracket ${bracketId}, falling back:`, e);
    }
    
    localStorage.setItem(LOCAL_CONTESTANTS_KEY, JSON.stringify([]));
    localStorage.setItem(LOCAL_MATCHUPS_KEY, JSON.stringify([]));
    return { success: true, contestants: [], matchups: [] };
  },

  // Bulk Seed contestants (Admin)
  seedContestants: async (contestants: Contestant[]): Promise<boolean> => {
    localStorage.setItem(LOCAL_CONTESTANTS_KEY, JSON.stringify(contestants));
    const initial = generateDefaultMatchups(contestants);
    localStorage.setItem(LOCAL_MATCHUPS_KEY, JSON.stringify(initial));
    localStorage.setItem(LOCAL_VOTES_KEY, JSON.stringify([]));
    return true;
  },

  // 3. Get all matchups
  getMatchups: async (bracketId = 'active'): Promise<Matchup[]> => {
    if (supabase) {
      try {
        let tId = bracketId;
        if (bracketId === 'active') {
          const { data: activeT, error: tErr } = await supabase
            .from('tournaments')
            .select('id')
            .eq('status', 'active')
            .maybeSingle();
          if (tErr) throw tErr;
          if (activeT) {
            tId = activeT.id;
          } else {
            const { data: anyT } = await supabase.from('tournaments').select('id').limit(1).maybeSingle();
            if (anyT) tId = anyT.id;
          }
        }
        const { data, error } = await supabase
          .from('matchups')
          .select('*')
          .eq('tournament_id', tId)
          .order('id', { ascending: true });
        if (error) throw error;
        if (data && data.length > 0) {
          return data as Matchup[];
        }
      } catch (e) {
        console.warn("Supabase getMatchups error, falling back:", e);
      }
    }

    try {
      const res = await fetch(`/api/brackets/${bracketId}`);
      if (res.ok) {
        const bracket = await res.json();
        return bracket.matchups || [];
      }
    } catch (e) {
      console.error(`Failed to get matchups from server bracket ${bracketId}:`, e);
    }
    return getLocalMatchups();
  },

  // 4. Update a matchup state (Admin status / votes / flags)
  updateMatchup: async (matchup: Matchup, bracketId = 'active'): Promise<Matchup> => {
    const updated = await api.setActiveMatchup(matchup.id, matchup.is_active, bracketId);
    const match = updated.find(m => m.id === matchup.id);
    if (match) return match;
    
    const list = getLocalMatchups();
    const idx = list.findIndex(m => m.id === matchup.id);
    if (idx !== -1) {
      list[idx] = { ...matchup };
      localStorage.setItem(LOCAL_MATCHUPS_KEY, JSON.stringify(list));
    }
    return matchup;
  },

  // Set specific matchup as ACTIVE / INACTIVE on server
  setActiveMatchup: async (matchupId: number, isActive = true, bracketId = 'active', votingEndsAt: string | null = null): Promise<Matchup[]> => {
    try {
      const res = await fetch(`/api/brackets/${bracketId}/set-matchup-active`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ matchupId, isActive, votingEndsAt })
      });
      if (res.ok) {
        const data = await res.json();
        return data.matchups;
      }
    } catch (e) {
      console.error(`Failed to set active matchup on server for bracket ${bracketId}:`, e);
    }

    const matchups = getLocalMatchups();
    const m = matchups.find(x => x.id === matchupId);
    if (m) {
      m.is_active = isActive;
      if (isActive) {
        m.voting_ends_at = votingEndsAt || undefined;
      } else {
        m.voting_ends_at = undefined;
      }

      if (!isActive && !m.is_closed) {
        // Automatically advance winner locally!
        const winnerId = m.votes_a >= m.votes_b 
          ? (m.contestant_a_id || m.contestant_b_id) 
          : (m.contestant_b_id || m.contestant_a_id);
        if (winnerId) {
          return advanceWinnerLocal(matchupId, winnerId);
        }
      }
    }
    localStorage.setItem(LOCAL_MATCHUPS_KEY, JSON.stringify(matchups));
    return matchups;
  },

  // 5. Submit user vote
  castVote: async (
    matchupId: number,
    contestantId: string,
    email: string,
    deviceId: string,
    bracketId = 'active'
  ): Promise<{ success: boolean; error?: string; updatedMatchup?: Matchup }> => {
    if (!email || !email.includes('@')) {
      return { success: false, error: 'Please enter a valid email address.' };
    }

    const cleanedEmail = email.trim().toLowerCase();

    try {
      const res = await fetch(`/api/brackets/${bracketId}/vote`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ matchupId, contestantId, email: cleanedEmail, deviceId })
      });
      if (res.ok) {
        const data = await res.json();
        return { success: true, updatedMatchup: data.updatedMatchup };
      } else {
        const errData = await res.json();
        return { success: false, error: errData.error || 'Failed to submit vote.' };
      }
    } catch (e) {
      console.error(`Failed to cast vote on server for bracket ${bracketId}:`, e);
    }

    const votes = getLocalVotes();
    const matchups = getLocalMatchups();
    const alreadyVoted = votes.some(v => v.matchup_id === matchupId && v.user_email === cleanedEmail);
    if (alreadyVoted) {
      return { success: false, error: 'You have already voted in this matchup!' };
    }

    const newVote: Vote = {
      id: Math.random().toString(36).substring(2, 9),
      matchup_id: matchupId,
      contestant_id: contestantId,
      user_email: cleanedEmail,
      device_id: deviceId,
      created_at: new Date().toISOString()
    };
    votes.push(newVote);
    localStorage.setItem(LOCAL_VOTES_KEY, JSON.stringify(votes));

    const mIdx = matchups.findIndex(item => item.id === matchupId);
    if (mIdx !== -1) {
      const match = matchups[mIdx];
      if (match.contestant_a_id === contestantId) {
        match.votes_a += 1;
      } else if (match.contestant_b_id === contestantId) {
        match.votes_b += 1;
      } else {
        return { success: false, error: 'Invalid contestant chosen for this matchup.' };
      }
      localStorage.setItem(LOCAL_MATCHUPS_KEY, JSON.stringify(matchups));
      return { success: true, updatedMatchup: { ...match } };
    }

    return { success: false, error: 'Matchup not found.' };
  },

  // 6. Advance Winner (Admin operation)
  advanceMatchup: async (matchupId: number, winnerId: string, bracketId = 'active'): Promise<Matchup[]> => {
    try {
      const res = await fetch(`/api/brackets/${bracketId}/advance`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ matchupId, winnerId })
      });
      if (res.ok) {
        const data = await res.json();
        return data.matchups;
      }
    } catch (e) {
      console.error(`Failed to advance matchup on server for bracket ${bracketId}:`, e);
    }

    return advanceWinnerLocal(matchupId, winnerId);
  },

  // 7. Get total vote statistics
  getStats: async (bracketId = 'active'): Promise<{ totalVotes: number; regionVotes: Record<string, number> }> => {
    try {
      const res = await fetch(`/api/brackets/${bracketId}`);
      if (res.ok) {
        const bracket = await res.json();
        const votes = bracket.votes || [];
        const contestants = bracket.contestants || [];
        
        const regionMap: Record<string, string> = {};
        contestants.forEach((c: any) => {
          regionMap[c.id] = c.region;
        });

        const regionVotes: Record<string, number> = {
          Peachtree: 0,
          Buckhead: 0,
          Midtown: 0,
          Cascade: 0
        };

        votes.forEach((v: any) => {
          const reg = regionMap[v.contestant_id];
          if (reg && reg in regionVotes) {
            regionVotes[reg]++;
          }
        });

        return {
          totalVotes: votes.length,
          regionVotes
        };
      }
    } catch (e) {
      console.error(`Failed to fetch statistics from server for bracket ${bracketId}:`, e);
    }

    const votes = getLocalVotes();
    const contestants = getLocalContestants();
    const regionMap: Record<string, string> = {};
    contestants.forEach(c => {
      regionMap[c.id] = c.region;
    });

    const regionVotes: Record<string, number> = {
      Peachtree: 0,
      Buckhead: 0,
      Midtown: 0,
      Cascade: 0
    };

    votes.forEach(v => {
      const reg = regionMap[v.contestant_id];
      if (reg && reg in regionVotes) {
        regionVotes[reg]++;
      }
    });

    return {
      totalVotes: votes.length,
      regionVotes
    };
  },

  // Reset all tournament matchups & votes
  resetTournament: async (bracketId = 'active'): Promise<Matchup[]> => {
    try {
      const res = await fetch(`/api/brackets/${bracketId}/reset`, {
        method: 'POST'
      });
      if (res.ok) {
        const data = await res.json();
        return data.matchups;
      }
    } catch (e) {
      console.error(`Failed to reset tournament on server for bracket ${bracketId}:`, e);
    }

    const contestants = getLocalContestants();
    const resetMatchups = generateDefaultMatchups(contestants);
    localStorage.setItem(LOCAL_MATCHUPS_KEY, JSON.stringify(resetMatchups));
    localStorage.setItem(LOCAL_VOTES_KEY, JSON.stringify([]));
    return resetMatchups;
  }
};
