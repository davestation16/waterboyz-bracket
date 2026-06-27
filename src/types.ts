/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type Region = string;

export interface Contestant {
  id: string;
  name: string;
  photo_url: string;
  seed: number; // 1 to 16
  region: string;
  created_at?: string;
}

export interface Matchup {
  id: number; // 1 to 63
  round: number; // 1 to 6
  region: Region;
  position: number; // 1-indexed within that round/region
  contestant_a_id: string | null;
  contestant_b_id: string | null;
  votes_a: number;
  votes_b: number;
  winner_id: string | null;
  is_active: boolean;
  is_closed: boolean;
  voting_ends_at?: string;
  updated_at?: string;
}

export interface Vote {
  id: string;
  matchup_id: number;
  contestant_id: string;
  user_email: string;
  device_id: string;
  created_at?: string;
}

export interface SupabaseConfig {
  supabaseUrl: string;
  supabaseAnonKey: string;
  isCustomConfigured: boolean;
}

export interface UserVoteHistory {
  [matchupId: number]: {
    contestantId: string;
    email: string;
    votedAt: string;
  };
}
