-- THE WATER BOYZ SHOW: MULTIPLE BRACKETS TOURNAMENT SYSTEM
-- This SQL file sets up tables, constraints, Row-Level Security (RLS) rules, and indexes.

-- 1. Create Tournaments Table
CREATE TABLE IF NOT EXISTS public.tournaments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    status TEXT NOT NULL CHECK (status IN ('draft', 'active', 'archived')) DEFAULT 'draft',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 2. Create Contestants Table
CREATE TABLE IF NOT EXISTS public.contestants (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tournament_id UUID NOT NULL REFERENCES public.tournaments(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    photo_url TEXT,
    seed INT NOT NULL,
    region TEXT NOT NULL CHECK (region IN ('Peachtree', 'Buckhead', 'Midtown', 'Cascade')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 3. Create Matchups Table
CREATE TABLE IF NOT EXISTS public.matchups (
    tournament_id UUID NOT NULL REFERENCES public.tournaments(id) ON DELETE CASCADE,
    id INT NOT NULL, -- Matchup position identifier within this specific tournament (1 to 63)
    round INT NOT NULL CHECK (round BETWEEN 1 AND 6),
    region TEXT NOT NULL CHECK (region IN ('Peachtree', 'Buckhead', 'Midtown', 'Cascade', 'Finals')),
    position INT NOT NULL, -- Match position index within that round
    contestant_a_id UUID REFERENCES public.contestants(id) ON DELETE SET NULL,
    contestant_b_id UUID REFERENCES public.contestants(id) ON DELETE SET NULL,
    votes_a INT DEFAULT 0 NOT NULL,
    votes_b INT DEFAULT 0 NOT NULL,
    winner_id UUID REFERENCES public.contestants(id) ON DELETE SET NULL,
    is_active BOOLEAN DEFAULT false NOT NULL,
    is_closed BOOLEAN DEFAULT false NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    
    PRIMARY KEY (tournament_id, id)
);

-- 4. Create Votes Table to track email-based voting
CREATE TABLE IF NOT EXISTS public.votes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tournament_id UUID NOT NULL REFERENCES public.tournaments(id) ON DELETE CASCADE,
    matchup_id INT NOT NULL,
    contestant_id UUID NOT NULL REFERENCES public.contestants(id) ON DELETE CASCADE,
    user_email TEXT NOT NULL,
    device_id TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    
    -- Enforce foreign key relationship back to matchups
    FOREIGN KEY (tournament_id, matchup_id) REFERENCES public.matchups(tournament_id, id) ON DELETE CASCADE,
    -- Constraint to enforce one vote per email per matchup per tournament
    CONSTRAINT unique_user_tournament_matchup_vote UNIQUE (tournament_id, matchup_id, user_email)
);

-- 5. Enable Row-Level Security (RLS)
ALTER TABLE public.tournaments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contestants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.matchups ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.votes ENABLE ROW LEVEL SECURITY;

-- 6. Create Security Policies
-- Anyone can read tournaments
CREATE POLICY "Allow public read access to tournaments"
    ON public.tournaments FOR SELECT USING (true);

-- Anyone can read contestants
CREATE POLICY "Allow public read access to contestants"
    ON public.contestants FOR SELECT USING (true);

-- Anyone can read matchups
CREATE POLICY "Allow public read access to matchups"
    ON public.matchups FOR SELECT USING (true);

-- Anyone can insert votes
CREATE POLICY "Allow public inserts of votes"
    ON public.votes FOR INSERT WITH CHECK (true);

-- Anyone can read votes
CREATE POLICY "Allow public read access to votes"
    ON public.votes FOR SELECT USING (true);

-- ADMIN POLICIES (Allow all operations for authenticated users / Admin dashboard)
CREATE POLICY "Allow admin full access to tournaments"
    ON public.tournaments FOR ALL TO authenticated USING (true) WITH CHECK (true);

CREATE POLICY "Allow admin full access to contestants"
    ON public.contestants FOR ALL TO authenticated USING (true) WITH CHECK (true);

CREATE POLICY "Allow admin full access to matchups"
    ON public.matchups FOR ALL TO authenticated USING (true) WITH CHECK (true);

CREATE POLICY "Allow admin full access to votes"
    ON public.votes FOR ALL TO authenticated USING (true) WITH CHECK (true);

-- 7. Indexes for Fast Queries
CREATE INDEX IF NOT EXISTS tournaments_status_idx ON public.tournaments(status);
CREATE INDEX IF NOT EXISTS contestants_tournament_region_idx ON public.contestants(tournament_id, region);
CREATE INDEX IF NOT EXISTS matchups_tournament_is_active_idx ON public.matchups(tournament_id, is_active);
CREATE INDEX IF NOT EXISTS votes_user_email_tournament_matchup_idx ON public.votes(user_email, tournament_id, matchup_id);
CREATE INDEX IF NOT EXISTS votes_tournament_matchup_idx ON public.votes(tournament_id, matchup_id);

-- 8. Realtime Setup
alter publication supabase_realtime add table public.tournaments;
alter publication supabase_realtime add table public.matchups;
alter publication supabase_realtime add table public.votes;
