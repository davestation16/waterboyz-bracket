/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from 'express';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { DEFAULT_CONTESTANTS, generateDefaultMatchups, generateMatchupsForSize, getSizeConfig } from './src/lib/defaultData.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const BRACKETS_FILE = path.join(process.cwd(), 'brackets.json');

// Ensure brackets file exists or seed with default
function readBrackets(): any[] {
  try {
    if (!fs.existsSync(BRACKETS_FILE)) {
      const defaultBracket = {
        id: 'default',
        name: 'Atlanta Cup 2026',
        created_at: new Date().toISOString(),
        status: 'active',
        is_active: true,
        contestants: DEFAULT_CONTESTANTS.map(c => ({ ...c, tournament_id: 'default' })),
        matchups: generateDefaultMatchups(DEFAULT_CONTESTANTS).map(m => ({ ...m, tournament_id: 'default' })),
        votes: []
      };
      fs.writeFileSync(BRACKETS_FILE, JSON.stringify([defaultBracket], null, 2));
      return [defaultBracket];
    }
    const content = fs.readFileSync(BRACKETS_FILE, 'utf-8');
    const parsed = JSON.parse(content);
    
    // Auto-migrate schema on read
    let modified = false;
    const migrated = parsed.map((b: any) => {
      let changed = false;
      if (!b.status) {
        b.status = b.is_active ? 'active' : 'archived';
        changed = true;
      }
      if (b.is_active === undefined) {
        b.is_active = b.status === 'active';
        changed = true;
      }
      if (b.guide_title === undefined) {
        b.guide_title = 'How is the bracket advanced?';
        changed = true;
      }
      if (b.guide_content === undefined) {
        b.guide_content = 'Our bracket runs on a real-time host controller. During the live stream, the podcast crew will activate matches, let listener votes gather, announce winners, and lock in the bracket tree!';
        changed = true;
      }
      if (b.contestants && b.contestants.some((c: any) => !c.tournament_id)) {
        b.contestants = b.contestants.map((c: any) => ({ ...c, tournament_id: b.id }));
        changed = true;
      }
      if (b.matchups && b.matchups.some((m: any) => !m.tournament_id)) {
        b.matchups = b.matchups.map((m: any) => ({ ...m, tournament_id: b.id }));
        changed = true;
      }
      if (b.votes && b.votes.some((v: any) => !v.tournament_id)) {
        b.votes = b.votes.map((v: any) => ({ ...v, tournament_id: b.id }));
        changed = true;
      }
      if (changed) {
        modified = true;
      }
      return b;
    });
    
    // Auto-close expired matchups
    const now = new Date();
    migrated.forEach((b: any) => {
      if (b.matchups) {
        b.matchups.forEach((m: any) => {
          if (m.is_active && m.voting_ends_at && new Date(m.voting_ends_at) <= now) {
            m.is_active = false;
            m.voting_ends_at = null;
            if (!m.is_closed) {
              const winnerId = m.votes_a >= m.votes_b 
                ? (m.contestant_a_id || m.contestant_b_id) 
                : (m.contestant_b_id || m.contestant_a_id);
              if (winnerId) {
                advanceMatchupInMemory(b, m.id, winnerId);
                modified = true;
              }
            }
          }
        });
      }
    });
    
    if (modified) {
      writeBrackets(migrated);
    }
    return migrated;
  } catch (error) {
    console.error('Error reading brackets.json:', error);
    return [];
  }
}

function writeBrackets(brackets: any[]) {
  try {
    fs.writeFileSync(BRACKETS_FILE, JSON.stringify(brackets, null, 2));
  } catch (error) {
    console.error('Error writing brackets.json:', error);
  }
}

function getChildMatchup(matchupId: number, size: number, regionsCount: number = 4): { childMatchId: number | null, isContestantA: boolean } {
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
        const { childLocalId, isContestantA } = getLocalAdvancement(localMatchId, K);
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
        const { childLocalId, isContestantA } = getLocalAdvancement(localMatchId, K);
        return { childMatchId: regionOffset + childLocalId, isContestantA };
      }
    }
  } else {
    if (matchupId >= 1 && matchupId < M) {
      const { childLocalId, isContestantA } = getLocalAdvancement(matchupId, K);
      return { childMatchId: childLocalId, isContestantA };
    }
  }
  
  return { childMatchId: null, isContestantA: true };
}

function advanceMatchupInMemory(active: any, matchupId: number, winnerId: string) {
  const currentMatch = active.matchups.find((m: any) => m.id === matchupId);
  if (!currentMatch) return;

  currentMatch.winner_id = winnerId;
  currentMatch.is_closed = true;
  currentMatch.is_active = false;
  currentMatch.voting_ends_at = null;

  const s = active.size || (active.matchups ? active.matchups.length + 1 : 64);
  const r = active.regions_count || 4;
  const { childMatchId, isContestantA } = getChildMatchup(matchupId, s, r);

  if (childMatchId !== null) {
    const childIndex = active.matchups.findIndex((m: any) => m.id === childMatchId);
    if (childIndex !== -1) {
      if (isContestantA) {
        active.matchups[childIndex].contestant_a_id = winnerId;
      } else {
        active.matchups[childIndex].contestant_b_id = winnerId;
      }
    }
  }
}

function getLocalAdvancement(localMatchId: number, K: number): { childLocalId: number, isContestantA: boolean } {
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

async function startServer() {
  const app = report_errors(express());
  const PORT = 3000;

  function report_errors(app: express.Express) {
    return app;
  }

  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ limit: '10mb', extended: true }));

  const uploadsDir = path.join(process.cwd(), 'public', 'uploads');
  if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
  }
  app.use('/uploads', express.static(uploadsDir));

  // API ROUTES (MUST go first)
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok' });
  });

  // File upload endpoint for public images bucket
  app.post('/api/upload', (req, res) => {
    const { name, data } = req.body;
    if (!name || !data) {
      return res.status(400).json({ error: 'Filename and base64 data are required' });
    }

    try {
      // Clean up base64 string
      const base64Data = data.replace(/^data:image\/\w+;base64,/, '');
      const buffer = Buffer.from(base64Data, 'base64');
      
      // Generate unique name to prevent collisions
      const ext = path.extname(name) || '.png';
      const cleanName = path.basename(name, ext).replace(/[^a-zA-Z0-9_-]/g, '_');
      const uniqueName = `${cleanName}_${Date.now()}${ext}`;
      const filePath = path.join(uploadsDir, uniqueName);

      fs.writeFileSync(filePath, buffer);
      
      const publicUrl = `/uploads/${uniqueName}`;
      res.json({ url: publicUrl });
    } catch (err: any) {
      console.error('Failed to save file:', err);
      res.status(500).json({ error: 'Failed to upload image' });
    }
  });

  // Get summaries of all brackets
  app.get('/api/brackets', (req, res) => {
    const brackets = readBrackets();
    const summaries = brackets.map(b => ({
      id: b.id,
      name: b.name,
      created_at: b.created_at,
      status: b.status || 'archived',
      is_active: b.status === 'active',
      contestants_count: b.contestants?.length || 0,
      votes_count: b.votes?.length || 0
    }));
    res.json(summaries);
  });

  // Get active bracket full details
  app.get('/api/brackets/active', (req, res) => {
    const brackets = readBrackets();
    const active = brackets.find(b => b.status === 'active');
    res.json(active || null);
  });

  // Get specific bracket by ID
  app.get('/api/brackets/:id', (req, res) => {
    const { id } = req.params;
    const brackets = readBrackets();
    
    // If it's active, handle it exactly like /api/brackets/active
    if (id === 'active') {
      let active = brackets.find(b => b.status === 'active');
      if (!active) {
        return res.status(404).json({ error: 'No active bracket found' });
      }
      return res.json(active);
    }
    
    const bracket = brackets.find(b => b.id === id);
    if (!bracket) {
      return res.status(404).json({ error: 'Bracket not found' });
    }
    res.json(bracket);
  });

  // Select active bracket
  app.post('/api/brackets/active/select', (req, res) => {
    const { id } = req.body;
    const brackets = readBrackets();
    const found = brackets.find(b => b.id === id);
    if (!found) {
      return res.status(404).json({ error: 'Bracket not found' });
    }
    
    const updated = brackets.map(b => {
      if (b.id === id) {
        return {
          ...b,
          status: 'active',
          is_active: true
        };
      } else {
        return {
          ...b,
          // If the status was active, make it archived
          status: b.status === 'active' ? 'archived' : b.status || 'archived',
          is_active: false
        };
      }
    });
    
    writeBrackets(updated);
    res.json({ success: true, activeId: id });
  });

  // Update status of a specific bracket
  app.post('/api/brackets/:id/status', (req, res) => {
    const { id } = req.params;
    const { status } = req.body; // 'draft' | 'active' | 'archived'
    if (!status || !['draft', 'active', 'archived'].includes(status)) {
      return res.status(400).json({ error: 'Invalid status' });
    }
    
    const brackets = readBrackets();
    const foundIdx = brackets.findIndex(b => b.id === id);
    if (foundIdx === -1) {
      return res.status(404).json({ error: 'Bracket not found' });
    }
    
    const updated = brackets.map(b => {
      if (b.id === id) {
        return {
          ...b,
          status,
          is_active: status === 'active'
        };
      } else if (status === 'active' && b.status === 'active') {
        // Enforce rule where only one tournament can be active
        return {
          ...b,
          status: 'archived',
          is_active: false
        };
      } else {
        return b;
      }
    });
    
    writeBrackets(updated);
    res.json({ success: true, bracket: updated.find(b => b.id === id) });
  });

  // Create new bracket
  app.post('/api/brackets', (req, res) => {
    const { name, description, size, usePlaceholders = true } = req.body;
    if (!name) {
      return res.status(400).json({ error: 'Name is required' });
    }
    const brackets = readBrackets();
    const newId = 'b_' + Math.random().toString(36).substring(2, 9);
    const s = size ? parseInt(size, 10) : 64;
    
    // Determine contestants per region based on size (8, 16, 32, 64)
    const contestantsPerRegion = s / 4;
    
    let seededContestants = [];
    if (usePlaceholders) {
      const regions = ['Peachtree', 'Buckhead', 'Midtown', 'Cascade'] as const;
      for (const reg of regions) {
        for (let seed = 1; seed <= contestantsPerRegion; seed++) {
          seededContestants.push({
            id: 'c_' + Math.random().toString(36).substring(2, 9),
            name: `${reg} Seed ${seed}`,
            photo_url: '',
            seed,
            region: reg,
            tournament_id: newId
          });
        }
      }
    } else {
      // Filter and map the seed-appropriate DEFAULT_CONTESTANTS specifically for this bracket
      const filteredContestants = DEFAULT_CONTESTANTS.filter(c => c.seed <= contestantsPerRegion);
      seededContestants = filteredContestants.map(c => ({
        ...c,
        id: 'c_' + Math.random().toString(36).substring(2, 9),
        tournament_id: newId
      }));
    }
    
    const newBracket = {
      id: newId,
      name: name.trim(),
      description: (description || '').trim(),
      size: s,
      created_at: new Date().toISOString(),
      status: 'draft', // MUST generate new instance in the draft state!
      is_active: false,
      contestants: seededContestants,
      matchups: generateMatchupsForSize(seededContestants, s).map(m => ({ ...m, tournament_id: newId })),
      votes: []
    };

    brackets.push(newBracket);
    writeBrackets(brackets);
    res.json(newBracket);
  });

  // Update bracket general metadata (name, description, guide_title, guide_content, regions_count, regions)
  app.post('/api/brackets/:id/update', (req, res) => {
    const { id } = req.params;
    const { name, description, guide_title, guide_content, regions_count, regions } = req.body;
    
    const brackets = readBrackets();
    const idx = brackets.findIndex(b => b.id === id);
    if (idx === -1) {
      return res.status(404).json({ error: 'Bracket not found' });
    }
    
    if (name !== undefined) {
      brackets[idx].name = name.trim();
    }
    if (description !== undefined) {
      brackets[idx].description = description.trim();
    }
    if (guide_title !== undefined) {
      brackets[idx].guide_title = guide_title.trim();
    }
    if (guide_content !== undefined) {
      brackets[idx].guide_content = guide_content.trim();
    }
    if (regions_count !== undefined) {
      brackets[idx].regions_count = parseInt(regions_count, 10) || 4;
    }
    if (regions !== undefined) {
      brackets[idx].regions = regions;
    }
    
    writeBrackets(brackets);
    res.json({ success: true, bracket: brackets[idx] });
  });

  // Delete bracket
  app.delete('/api/brackets/:id', (req, res) => {
    const { id } = req.params;
    const brackets = readBrackets();
    const idx = brackets.findIndex(b => b.id === id);
    if (idx === -1) {
      return res.status(404).json({ error: 'Bracket not found' });
    }
    brackets.splice(idx, 1);

    writeBrackets(brackets);
    res.json({ success: true });
  });

  // Cast vote on a specific bracket (or active)
  app.post('/api/brackets/:id/vote', (req, res) => {
    const { id } = req.params;
    const { matchupId, contestantId, email, deviceId } = req.body;
    if (!email || !email.includes('@')) {
      return res.status(400).json({ error: 'Please enter a valid email address.' });
    }
    const cleanedEmail = email.trim().toLowerCase();
    const brackets = readBrackets();
    const active = id === 'active' ? brackets.find(b => b.status === 'active') : brackets.find(b => b.id === id);
    if (!active) {
      return res.status(404).json({ error: 'Bracket not found' });
    }

    const alreadyVoted = (active.votes || []).some(
      (v: any) => v.matchup_id === matchupId && v.user_email === cleanedEmail
    );
    if (alreadyVoted) {
      return res.status(400).json({ error: 'You have already voted in this matchup!' });
    }

    const match = active.matchups.find((m: any) => m.id === matchupId);
    if (!match) {
      return res.status(404).json({ error: 'Matchup not found' });
    }

    if (!match.is_active) {
      return res.status(400).json({ error: 'This matchup is not active for voting.' });
    }

    if (match.contestant_a_id === contestantId) {
      match.votes_a += 1;
    } else if (match.contestant_b_id === contestantId) {
      match.votes_b += 1;
    } else {
      return res.status(400).json({ error: 'Invalid contestant chosen for this matchup.' });
    }

    const newVote = {
      id: Math.random().toString(36).substring(2, 9),
      tournament_id: active.id,
      matchup_id: matchupId,
      contestant_id: contestantId,
      user_email: cleanedEmail,
      device_id: deviceId || 'anonymous',
      created_at: new Date().toISOString()
    };
    active.votes = active.votes || [];
    active.votes.push(newVote);

    writeBrackets(brackets);
    res.json({ success: true, updatedMatchup: match });
  });

  // Set active matchup on a specific bracket
  app.post('/api/brackets/:id/set-matchup-active', (req, res) => {
    const { id } = req.params;
    const { matchupId, isActive, votingEndsAt } = req.body;
    const brackets = readBrackets();
    const active = id === 'active' ? brackets.find(b => b.status === 'active') : brackets.find(b => b.id === id);
    if (!active) {
      return res.status(404).json({ error: 'Bracket not found' });
    }

    const mId = Number(matchupId);
    const match = active.matchups.find((m: any) => m.id === mId);
    if (match) {
      match.is_active = isActive !== undefined ? isActive : true;
      if (match.is_active) {
        match.voting_ends_at = votingEndsAt || null;
      } else {
        match.voting_ends_at = null;
      }

      // If we are stopping voting and matchup is not closed yet, automatically advance winner!
      if (!match.is_active && !match.is_closed) {
        const winnerId = match.votes_a >= match.votes_b 
          ? (match.contestant_a_id || match.contestant_b_id) 
          : (match.contestant_b_id || match.contestant_a_id);
        if (winnerId) {
          advanceMatchupInMemory(active, mId, winnerId);
        }
      }
    }

    writeBrackets(brackets);
    res.json({ success: true, matchups: active.matchups });
  });

  // Advance winner in a specific bracket
  app.post('/api/brackets/:id/advance', (req, res) => {
    const { id } = req.params;
    const { matchupId, winnerId } = req.body;
    const brackets = readBrackets();
    const active = id === 'active' ? brackets.find(b => b.status === 'active') : brackets.find(b => b.id === id);
    if (!active) {
      return res.status(404).json({ error: 'Bracket not found' });
    }

    const mId = Number(matchupId);
    advanceMatchupInMemory(active, mId, winnerId);

    writeBrackets(brackets);
    res.json({ success: true, matchups: active.matchups });
  });

  // Reset a specific bracket
  app.post('/api/brackets/:id/reset', (req, res) => {
    const { id } = req.params;
    const brackets = readBrackets();
    const active = id === 'active' ? brackets.find(b => b.status === 'active') : brackets.find(b => b.id === id);
    if (!active) {
      return res.status(404).json({ error: 'Bracket not found' });
    }

    const s = active.size || (active.matchups ? active.matchups.length + 1 : 64);
    const rCount = active.regions_count || 4;
    const rNames = active.regions ? active.regions.map((reg: any) => reg.name) : undefined;
    active.matchups = generateMatchupsForSize(active.contestants, s, rCount, rNames).map((m: any) => ({ ...m, tournament_id: active.id }));
    active.votes = [];

    writeBrackets(brackets);
    res.json({ success: true, matchups: active.matchups });
  });

  // Save/update contestant on a specific bracket
  app.post('/api/brackets/:id/save-contestant', (req, res) => {
    const { id } = req.params;
    const contestant = req.body;
    if (!contestant || !contestant.name) {
      return res.status(400).json({ error: 'Contestant name is required' });
    }
    const brackets = readBrackets();
    const active = id === 'active' ? brackets.find(b => b.status === 'active') : brackets.find(b => b.id === id);
    if (!active) {
      return res.status(404).json({ error: 'Bracket not found' });
    }

    const idx = active.contestants.findIndex((c: any) => c.id === contestant.id);
    if (idx !== -1) {
      active.contestants[idx] = { ...contestant, tournament_id: active.id };
    } else {
      active.contestants.push({ ...contestant, tournament_id: active.id });
    }

    writeBrackets(brackets);
    res.json(contestant);
  });

  // Delete contestant from a specific bracket
  app.post('/api/brackets/:id/delete-contestant', (req, res) => {
    const { id } = req.params;
    const { contestantId } = req.body;
    if (!contestantId) {
      return res.status(400).json({ error: 'Contestant ID is required' });
    }
    const brackets = readBrackets();
    const active = id === 'active' ? brackets.find(b => b.status === 'active') : brackets.find(b => b.id === id);
    if (!active) {
      return res.status(404).json({ error: 'Bracket not found' });
    }

    // Filter out the contestant
    active.contestants = active.contestants.filter((c: any) => c.id !== contestantId);

    // Update matchups to remove this contestant's references
    if (active.matchups) {
      active.matchups.forEach((m: any) => {
        if (m.contestant_a_id === contestantId) {
          m.contestant_a_id = null;
        }
        if (m.contestant_b_id === contestantId) {
          m.contestant_b_id = null;
        }
      });
    }

    writeBrackets(brackets);
    res.json({ success: true, contestants: active.contestants });
  });

  // Clear all contestants from a specific bracket
  app.post('/api/brackets/:id/clear-contestants', (req, res) => {
    const { id } = req.params;
    const brackets = readBrackets();
    const active = id === 'active' ? brackets.find(b => b.status === 'active') : brackets.find(b => b.id === id);
    if (!active) {
      return res.status(404).json({ error: 'Bracket not found' });
    }

    active.contestants = [];
    active.matchups = [];
    active.votes = [];

    writeBrackets(brackets);
    res.json({ success: true, contestants: [], matchups: [], votes: [] });
  });

  // Vite development / production serving logic
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
