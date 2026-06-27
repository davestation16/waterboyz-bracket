/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Contestant, Matchup } from './types';
import { api } from './lib/supabase';
import ActiveMatchupCard from './components/ActiveMatchupCard';
import BracketView from './components/BracketView';
import AdminPanel from './components/AdminPanel';
import ComingSoon from './components/ComingSoon';
import { 
  Tv, Award, Shield, Info, ExternalLink, Podcast, Vote, HelpCircle, Flame, Star, Sparkles, MessageSquare, Mail, Check
} from 'lucide-react';

export default function App() {
  const [contestants, setContestants] = useState<Contestant[]>([]);
  const [matchups, setMatchups] = useState<Matchup[]>([]);
  const [activeTab, setActiveTab] = useState<'vote' | 'bracket' | 'admin'>('vote');
  const [loading, setLoading] = useState(true);
  const [activeBracketName, setActiveBracketName] = useState('Atlanta Cup');
  const [activeTournament, setActiveTournament] = useState<any | null>(null);
  const [email, setEmail] = useState(() => localStorage.getItem('waterboyz_user_email') || '');

  // Load contestants and matchups on mount
  const loadData = async (silent = false) => {
    try {
      if (!silent) setLoading(true);
      const activeBracket = await api.getActiveBracket();
      if (activeBracket) {
        setActiveTournament(activeBracket);
        setActiveBracketName(activeBracket.name);
        setContestants(activeBracket.contestants || []);
        setMatchups(activeBracket.matchups || []);
      } else {
        setActiveTournament(null);
        setActiveBracketName('Standby Mode');
        setContestants([]);
        setMatchups([]);
      }
    } catch (e) {
      console.error('Failed to load bracket data:', e);
      setActiveTournament(null);
      setActiveBracketName('Standby Mode');
      setContestants([]);
      setMatchups([]);
    } finally {
      if (!silent) setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Update matchups locally when a user votes, for immediate seamless reflection
  const handleVoteCast = (updatedMatchup: Matchup) => {
    setMatchups(prev => prev.map(m => m.id === updatedMatchup.id ? updatedMatchup : m));
  };

  // Find all active matchups
  const activeMatchups = matchups.filter(m => m.is_active);

  // Render Loading Spinner
  if (loading) {
    return (
      <div className="min-h-screen bg-[#EBB400] flex flex-col items-center justify-center p-4 border-8 border-black">
        <motion.div 
          className="w-16 h-16 border-4 border-black border-t-[#C8102E] rounded-full"
          animate={{ rotate: 360 }}
          transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}
        />
        <h3 className="font-black uppercase tracking-wider text-black text-sm mt-4 animate-pulse">
          Loading Atlanta Cup Arena...
        </h3>
      </div>
    );
  }

  // Calculate total votes cast
  const totalVotesCast = matchups.reduce((sum, m) => sum + m.votes_a + m.votes_b, 0);

  return (
    <div className="min-h-screen bg-[#EBB400] text-black flex flex-col justify-between selection:bg-black selection:text-[#EBB400] pb-12 border-8 border-black">
      
      {/* Decorative Top Ticker Bar */}
      <div className="bg-black text-white text-[11px] font-black uppercase py-2 tracking-widest overflow-hidden border-b-4 border-black">
        <div className="animate-marquee whitespace-nowrap flex gap-12 items-center">
          <span className="flex items-center gap-1.5"><Flame className="w-3.5 h-3.5 text-[#EBB400] fill-[#EBB400]" /> THE WATER BOYZ SHOW: ATLANTA CUP 2026</span>
          <span className="flex items-center gap-1.5"><Star className="w-3.5 h-3.5 text-[#EBB400] fill-[#EBB400]" /> 64 CONTESTANTS IN 4 REGIONS</span>
          <span className="flex items-center gap-1.5"><Sparkles className="w-3.5 h-3.5 text-[#EBB400] fill-[#EBB400]" /> LIVE LISTENER BRACKET CHALLENGE</span>
          <span className="flex items-center gap-1.5"><Flame className="w-3.5 h-3.5 text-[#EBB400] fill-[#EBB400]" /> VOTE TO ELEVATE YOUR FAVORITES</span>
          <span className="flex items-center gap-1.5"><Star className="w-3.5 h-3.5 text-[#EBB400] fill-[#EBB400]" /> CHOOSE THE CHAMPION</span>
        </div>
      </div>

      {/* Main Container */}
      <div className="max-w-6xl w-full mx-auto px-4 md:px-6 flex-1 pt-6 md:pt-10">
        
        {/* HERO BADGE HEADER */}
        <header className="bg-black border-4 border-black text-white p-6 md:p-8 shadow-[8px_8px_0px_0px_#000000] flex flex-col items-center text-center gap-4 mb-8 relative overflow-hidden">
          {/* Circular Stamp Accent */}
          <div className="absolute right-[-10px] top-[-10px] w-36 h-36 border-4 border-dashed border-white/5 rounded-full pointer-events-none rotate-12 hidden md:block" />

          {/* Podcast Brand Image logo */}
          <div className="w-full max-w-2xl aspect-[21/9] bg-white rounded-none border-4 border-black overflow-hidden flex-shrink-0 shadow-[4px_4px_0px_0px_#C8102E] relative">
            <img 
              src="/header.jpeg" 
              alt="The Water Boyz Show" 
              className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
            />
          </div>

          {/* Brand Info */}
          <div className="flex-1 py-4 text-center">
            <div className="inline-flex items-center gap-1.5 bg-[#C8102E] text-white text-[10px] font-black uppercase px-3 py-1 border-2 border-white tracking-wider mb-2">
              <Podcast className="w-3.5 h-3.5" /> OFFICIAL BRACKET APP
            </div>
            <h1 className="text-3xl md:text-5xl font-black uppercase tracking-tighter leading-none text-[#EBB400]">
              The Water Boyz Show
            </h1>
            <h2 className="text-2xl md:text-4xl font-black uppercase tracking-tighter text-[#C8102E] leading-tight italic mt-1">
              {activeBracketName}
            </h2>
            <p className="text-white font-bold text-xs md:text-sm mt-3 max-w-xl mx-auto leading-relaxed opacity-90">
              {activeTournament?.description || "Welcome to the ultimate fan matchup! 64 legendary Atlanta eats, trap rappers, city neighborhoods, and native slang go toe-to-toe. Cast your votes live during the show and watch the champions rise."}
            </p>
          </div>

          {/* Live Stats block matched to Vibrant Palette theme */}
          <div className="flex gap-4 w-full justify-center">
            <div className="bg-[#C8102E] px-4 py-2 border-2 border-white flex flex-col items-center shadow-[3px_3px_0px_0px_rgba(255,255,255,0.15)] min-w-[100px]">
              <span className="text-[9px] font-bold uppercase tracking-wider text-white/80">Total Votes</span>
              <span className="text-lg font-black text-white">{totalVotesCast.toLocaleString()}</span>
            </div>
            <div className="bg-white text-black px-4 py-2 border-2 border-black flex flex-col items-center shadow-[3px_3px_0px_0px_#C8102E] min-w-[100px]">
              <span className="text-[9px] font-bold uppercase tracking-wider text-black/60">Live Round</span>
              <span className="text-lg font-black italic text-black">
                {activeMatchups.length > 0 ? `Round ${Array.from(new Set(activeMatchups.map(m => m.round))).join(" & ")}` : 'Standby'}
              </span>
            </div>
          </div>
        </header>

        {/* SEGMENTED TAB NAVIGATION */}
        <nav className="flex justify-center mb-8">
          <div className="bg-black p-1.5 rounded-none border-4 border-black flex items-center gap-1.5 w-full max-w-md shadow-[6px_6px_0px_0px_#000000]">
            <button
              onClick={() => setActiveTab('vote')}
              className={`flex-1 py-3 px-4 rounded-none text-xs md:text-sm font-black uppercase tracking-wider transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer ${
                activeTab === 'vote'
                  ? 'bg-[#EBB400] text-black border-2 border-black scale-[1.02] shadow-[2px_2px_0px_0px_#C8102E]'
                  : 'text-white hover:text-[#EBB400]'
              }`}
            >
              <Vote className="w-4 h-4" /> Live Battle
              {activeMatchups.length > 0 && (
                <span className="w-2 h-2 bg-[#C8102E] rounded-full animate-ping" />
              )}
            </button>
            <button
              onClick={() => setActiveTab('bracket')}
              className={`flex-1 py-3 px-4 rounded-none text-xs md:text-sm font-black uppercase tracking-wider transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer ${
                activeTab === 'bracket'
                  ? 'bg-[#EBB400] text-black border-2 border-black scale-[1.02] shadow-[2px_2px_0px_0px_#C8102E]'
                  : 'text-white hover:text-[#EBB400]'
              }`}
            >
              <Award className="w-4 h-4" /> Bracket Tree
            </button>
          </div>
        </nav>

        {/* SCREEN VIEWS */}
        <main>
          <AnimatePresence mode="wait">
            {!activeTournament && activeTab !== 'admin' ? (
              <motion.div
                key="coming-soon"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.2 }}
              >
                <ComingSoon onGoToAdmin={() => setActiveTab('admin')} />
              </motion.div>
            ) : (
              <>
                {activeTab === 'vote' && (
                  <motion.div
                    key="vote-tab"
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -15 }}
                    transition={{ duration: 0.2 }}
                  >
                    {/* Unified Voter Registration Box */}
                    {activeMatchups.length > 0 && (
                      <div className="bg-black text-white p-5 md:p-6 border-4 border-black shadow-[6px_6px_0px_0px_#000000] mb-6 flex flex-col md:flex-row items-center justify-between gap-6">
                        <div className="flex items-center gap-4">
                          <div className="w-12 h-12 bg-[#EBB400] text-black border-2 border-black flex items-center justify-center flex-shrink-0 shadow-[2px_2px_0px_0px_rgba(255,255,255,0.2)]">
                            <Mail className="w-6 h-6" />
                          </div>
                          <div>
                            <h3 className="text-sm font-black uppercase tracking-wider">Voter Registration</h3>
                            <p className="text-xs text-white/70 font-bold max-w-md">
                              {email && email.includes('@') ? `Verified Voter: ${email}` : 'Enter your email address once to vote in all active live battles below!'}
                            </p>
                          </div>
                        </div>
                        <div className="w-full md:w-auto flex items-center gap-2">
                          <input
                            id="global-voter-email-input"
                            type="email"
                            placeholder="ATL_FAN_99@GMAIL.COM"
                            value={email}
                            onChange={(e) => {
                              const val = e.target.value;
                              setEmail(val);
                              localStorage.setItem('waterboyz_user_email', val.trim());
                            }}
                            className="w-full md:w-64 bg-white border-2 border-[#C8102E] px-4 py-2.5 font-black uppercase focus:outline-none rounded-none text-black placeholder-gray-400 text-xs"
                          />
                          {email && email.includes('@') && (
                            <span className="bg-green-600 text-white font-black px-2.5 py-2 text-[10px] uppercase border border-white flex items-center gap-1.5 shadow-[2px_2px_0px_0px_rgba(0,0,0,0.15)] flex-shrink-0">
                              <Check className="w-3.5 h-3.5" /> Registered
                            </span>
                          )}
                        </div>
                      </div>
                    )}

                    {/* Active Duel Containers */}
                    {activeMatchups.length > 0 ? (
                      <div className="space-y-6">
                        {activeMatchups.map((m) => (
                          <ActiveMatchupCard 
                            key={m.id}
                            activeMatchup={m}
                            contestants={contestants}
                            onVoteCast={handleVoteCast}
                            email={email}
                            onEmailRequired={() => {
                              const el = document.getElementById('global-voter-email-input');
                              el?.focus();
                              el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                            }}
                          />
                        ))}
                      </div>
                    ) : (
                      <div className="bg-[#FAF8F5] rounded-none border-4 border-black p-8 text-center shadow-[8px_8px_0px_0px_#000000] my-6">
                        <div className="w-16 h-16 bg-[#EBB400] rounded-none border-2 border-black flex items-center justify-center mx-auto mb-4 shadow-[2px_2px_0px_0px_#000000]">
                          <Vote className="w-8 h-8 text-black" />
                        </div>
                        <h3 className="text-2xl font-black uppercase tracking-tighter text-black mb-2">No Active Matchups</h3>
                        <p className="text-gray-700 max-w-sm mx-auto font-bold text-xs md:text-sm">
                          The hosts are currently setting up the next battles. Check out the Tournament Bracket below to see upcoming matches!
                        </p>
                      </div>
                    )}

                    {/* Podcast Show Guide Info */}
                    <div className="bg-[#FAF8F5] border-4 border-black rounded-none p-5 md:p-6 shadow-[8px_8px_0px_0px_#000000] grid grid-cols-1 md:grid-cols-3 gap-6 items-center mt-6">
                      <div className="flex items-center gap-3 md:col-span-2">
                        <div className="w-12 h-12 bg-white border-2 border-black rounded-none flex items-center justify-center flex-shrink-0 shadow-[2px_2px_0px_0px_#C8102E]">
                          <HelpCircle className="w-6 h-6 text-[#C8102E]" />
                        </div>
                        <div>
                          <h4 className="text-base font-black uppercase tracking-tight text-black">
                            {activeTournament?.guide_title || "How is the bracket advanced?"}
                          </h4>
                          <p className="text-xs text-gray-700 font-bold mt-1 leading-relaxed">
                            {activeTournament?.guide_content || "Our bracket runs on a real-time host controller. During the live stream, the podcast crew will activate matches, let listener votes gather, announce winners, and lock in the bracket tree!"}
                          </p>
                        </div>
                      </div>
                      <button 
                        onClick={() => setActiveTab('bracket')}
                        className="w-full bg-[#C8102E] hover:bg-red-700 text-white py-3.5 px-4 rounded-none font-black uppercase tracking-wider border-2 border-black transition-all cursor-pointer text-xs md:text-sm text-center shadow-[4px_4px_0px_0px_#000000] hover:translate-y-[-1px]"
                      >
                        View Bracket Standing
                      </button>
                    </div>
                  </motion.div>
                )}

                {activeTab === 'bracket' && (
                  <motion.div
                    key="bracket-tab"
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -15 }}
                    transition={{ duration: 0.2 }}
                  >
                    <BracketView 
                      matchups={matchups}
                      contestants={contestants}
                      activeMatchup={activeMatchups[0] || null}
                      onSelectMatchup={(matchupId) => {
                        // Match select moves them back to vote tab automatically!
                        setActiveTab('vote');
                      }}
                      regionsCount={activeTournament?.regions_count}
                      regions={activeTournament?.regions}
                    />
                  </motion.div>
                )}

                {activeTab === 'admin' && (
                  <motion.div
                    key="admin-tab"
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -15 }}
                    transition={{ duration: 0.2 }}
                  >
                    <AdminPanel 
                      matchups={matchups}
                      contestants={contestants}
                      onDataRefresh={() => loadData(true)}
                      onClose={() => setActiveTab('vote')}
                    />
                  </motion.div>
                )}
              </>
            )}
          </AnimatePresence>
        </main>

      </div>

      {/* FOOTER */}
      <footer className="mt-16 border-t-4 border-black pt-8 text-center px-4">
        <div className="max-w-md mx-auto">
          <p className="text-xs text-black font-extrabold opacity-80">
            The Water Boyz Show is a registered independent streaming series. All rights reserved 2026.
          </p>
          <div className="flex justify-center gap-4 mt-3 text-[11px] font-black uppercase tracking-wider text-black">
            <button onClick={() => setActiveTab('vote')} className="hover:text-[#C8102E] underline decoration-2 cursor-pointer">Vote Lobby</button>
            <span>•</span>
            <button onClick={() => setActiveTab('bracket')} className="hover:text-[#C8102E] underline decoration-2 cursor-pointer">Bracket Standings</button>
            <span>•</span>
            <button onClick={() => setActiveTab('admin')} className="hover:text-[#C8102E] underline decoration-2 cursor-pointer">Host Portal</button>
          </div>
        </div>
      </footer>

    </div>
  );
}
