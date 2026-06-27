/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Vote, Contestant, Matchup } from '../types';
import { api } from '../lib/supabase';
import { Check, Vote as VoteIcon, Sparkles, Mail, ShieldAlert } from 'lucide-react';

interface ActiveMatchupCardProps {
  key?: any;
  activeMatchup: Matchup;
  contestants: Contestant[];
  onVoteCast: (updatedMatchup: Matchup) => void;
  email: string;
  onEmailRequired: () => void;
}

export default function ActiveMatchupCard({
  activeMatchup,
  contestants,
  onVoteCast,
  email,
  onEmailRequired
}: ActiveMatchupCardProps) {
  const [hasVoted, setHasVoted] = useState(false);
  const [selectedContestantId, setSelectedContestantId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [votePercentage, setVotePercentage] = useState<{ a: number; b: number }>({ a: 50, b: 50 });
  const [secondsLeft, setSecondsLeft] = useState<number | null>(null);

  // Format seconds to mm:ss
  const formatTime = (totalSeconds: number) => {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Timer Effect
  useEffect(() => {
    if (!activeMatchup.voting_ends_at) {
      setSecondsLeft(null);
      return;
    }

    const calculateTimeLeft = () => {
      const difference = new Date(activeMatchup.voting_ends_at!).getTime() - Date.now();
      if (difference <= 0) {
        setSecondsLeft(0);
        return false;
      }
      setSecondsLeft(Math.ceil(difference / 1000));
      return true;
    };

    calculateTimeLeft();
    const interval = setInterval(() => {
      const active = calculateTimeLeft();
      if (!active) {
        clearInterval(interval);
        // Trigger a silent callback to refresh data when timer ends
        onVoteCast(activeMatchup);
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [activeMatchup.voting_ends_at, activeMatchup, onVoteCast]);

  // Load saved email and check if user has already voted for this matchup
  useEffect(() => {
    if (activeMatchup) {
      setError(null);
      setSelectedContestantId(null);
      
      const userVotes = JSON.parse(localStorage.getItem('waterboyz_voted_matchups') || '{}');
      if (userVotes[activeMatchup.id]) {
        setHasVoted(true);
        setSelectedContestantId(userVotes[activeMatchup.id]);
        calculatePercentages(activeMatchup.votes_a, activeMatchup.votes_b);
      } else {
        setHasVoted(false);
      }
    }
  }, [activeMatchup]);

  const calculatePercentages = (votesA: number, votesB: number) => {
    const total = votesA + votesB;
    if (total === 0) {
      setVotePercentage({ a: 50, b: 50 });
    } else {
      const pctA = Math.round((votesA / total) * 100);
      setVotePercentage({ a: pctA, b: 100 - pctA });
    }
  };

  const contestantA = contestants.find(c => c.id === activeMatchup.contestant_a_id);
  const contestantB = contestants.find(c => c.id === activeMatchup.contestant_b_id);

  const getDeviceId = () => {
    let devId = localStorage.getItem('waterboyz_device_id');
    if (!devId) {
      devId = 'dev_' + Math.random().toString(36).substring(2, 15);
      localStorage.setItem('waterboyz_device_id', devId);
    }
    return devId;
  };

  const handleVoteSubmit = async (contestantId: string) => {
    if (!email || !email.includes('@')) {
      setError('Please enter a valid email address in the registration form above to submit your vote.');
      onEmailRequired();
      return;
    }

    setError(null);
    setLoading(true);

    try {
      const deviceId = getDeviceId();
      const res = await api.castVote(activeMatchup.id, contestantId, email, deviceId);

      if (res.success && res.updatedMatchup) {
        // Mark as voted locally
        const userVotes = JSON.parse(localStorage.getItem('waterboyz_voted_matchups') || '{}');
        userVotes[activeMatchup.id] = contestantId;
        localStorage.setItem('waterboyz_voted_matchups', JSON.stringify(userVotes));

        setSelectedContestantId(contestantId);
        setHasVoted(true);
        calculatePercentages(res.updatedMatchup.votes_a, res.updatedMatchup.votes_b);
        onVoteCast(res.updatedMatchup);
      } else {
        setError(res.error || 'Failed to submit vote. Please try again.');
      }
    } catch (err) {
      setError('An error occurred. Please try again later.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-[#F5F5DC] rounded-none border-4 border-black p-6 md:p-8 shadow-[8px_8px_0px_0px_#000000] my-6 overflow-hidden relative">
      {/* Decorative Ribbon */}
      <div className="absolute top-4 right-4 bg-[#C8102E] text-white text-[10px] font-black px-3 py-1.5 rounded-none uppercase border-2 border-black tracking-widest flex items-center gap-1.5 shadow-[2px_2px_0px_0px_#000000] z-20">
        {secondsLeft !== null && secondsLeft > 0 ? (
          <>
            <span className="w-2 h-2 bg-green-400 rounded-full animate-ping" />
            <span>CLOSING IN: {formatTime(secondsLeft)}</span>
          </>
        ) : (
          <>
            <Sparkles className="w-3.5 h-3.5" /> 
            <span>VOTING OPEN</span>
          </>
        )}
      </div>

      {/* Expiration Lock Overlay */}
      {secondsLeft === 0 && (
        <div className="absolute inset-0 bg-white/90 backdrop-blur-sm flex flex-col items-center justify-center z-50 p-6 text-center animate-fade-in border-4 border-[#C8102E]">
          <div className="w-16 h-16 bg-[#C8102E] text-white border-2 border-black rounded-none flex items-center justify-center mb-4 animate-spin shadow-[3px_3px_0px_0px_#000000] text-2xl font-mono">
            ⏱️
          </div>
          <h3 className="text-2xl font-black uppercase tracking-tighter text-black mb-1">Voting Concluded!</h3>
          <p className="text-gray-700 font-extrabold max-w-xs text-xs">
            The timer has expired! The server is finalizing votes and advancing the bracket. Standby...
          </p>
        </div>
      )}

      <div className="mb-4">
        <span className="text-[#C8102E] font-black text-[10px] uppercase tracking-widest bg-white border-2 border-black px-2.5 py-1.5 rounded-none shadow-[2px_2px_0px_0px_#000000]">
          Round {activeMatchup.round} • {activeMatchup.region} Region
        </span>
        <h2 className="text-3xl md:text-4xl font-black uppercase tracking-tighter text-black mt-4 italic underline decoration-4">
          Active Duel
        </h2>
        <p className="text-gray-700 font-extrabold mt-1.5 text-xs md:text-sm">
          Who moves on to the next round? Every vote shapes the Atlanta Cup bracket.
        </p>
      </div>

      {/* Duel Layout */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-stretch relative my-6">
        {/* VS Central Badge */}
        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-10 w-14 h-14 bg-black text-white rounded-full border-4 border-black flex items-center justify-center font-black text-2xl tracking-tighter italic shadow-[3px_3px_0px_0px_#C8102E] hidden md:flex">
          VS
        </div>

        {/* Contestant A Card */}
        <motion.div 
          className={`flex flex-col justify-between rounded-none border-4 p-5 transition-all duration-300 relative ${
            selectedContestantId === activeMatchup.contestant_a_id 
              ? 'bg-[#EBB400]/15 border-black shadow-[6px_6px_0px_0px_#EBB400]' 
              : 'bg-white border-black hover:translate-y-[-2px] hover:shadow-[6px_6px_0px_0px_#000000]'
          }`}
          whileHover={{ scale: hasVoted ? 1 : 1.01 }}
        >
          <div>
            <div className="w-full h-48 rounded-none overflow-hidden border-2 border-black mb-4 bg-[#E5DCC5] relative">
              {contestantA?.photo_url ? (
                <img 
                  src={contestantA.photo_url} 
                  alt={contestantA.name} 
                  className="w-full h-full object-cover animate-fade-in"
                  referrerPolicy="no-referrer"
                />
              ) : (
                <div className="w-full h-full bg-[#E5DCC5] flex items-center justify-center font-black text-3xl text-black/20">
                  🎤
                </div>
              )}
              <div className="absolute top-2 left-2 bg-black text-white text-[10px] font-black px-2.5 py-1 rounded-none border border-white tracking-wide">
                SEED #{contestantA?.seed}
              </div>
            </div>
            
            <h3 className="text-2xl font-black text-black uppercase tracking-tight text-center leading-tight mb-1">
              {contestantA?.name || 'Contestant A'}
            </h3>
            <p className="text-xs font-black text-black/60 uppercase tracking-wide text-center mb-4">
              Region: {activeMatchup.region}
            </p>
          </div>

          <div className="mt-4">
            <AnimatePresence mode="wait">
              {hasVoted ? (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="w-full"
                >
                  <div className="w-full bg-white border-2 border-black h-8 relative rounded-none overflow-hidden flex items-center">
                    <motion.div 
                      className="bg-[#C8102E] h-full border-r-2 border-black"
                      initial={{ width: 0 }}
                      animate={{ width: `${votePercentage.a}%` }}
                      transition={{ duration: 0.8, ease: 'easeOut' }}
                    />
                    <span className="absolute inset-0 flex items-center justify-center text-xs font-black text-black select-none tracking-widest bg-blend-difference">
                      {votePercentage.a}% OF VOTES
                    </span>
                  </div>
                  <div className="mt-2 text-xs text-black font-extrabold flex items-center gap-1 justify-between">
                    {selectedContestantId === activeMatchup.contestant_a_id ? (
                      <span className="text-green-600 flex items-center gap-1 font-black"><Check className="w-3.5 h-3.5" /> Your Choice</span>
                    ) : (
                      <span className="text-gray-500">Votes received</span>
                    )}
                    <span className="text-black font-black">{activeMatchup.votes_a} Votes</span>
                  </div>
                </motion.div>
              ) : (
                <motion.button
                  onClick={() => contestantA && handleVoteSubmit(contestantA.id)}
                  disabled={loading}
                  className="w-full bg-[#C8102E] hover:bg-red-700 text-white py-3 px-4 rounded-none font-black uppercase tracking-wider border-2 border-black transition-all cursor-pointer shadow-[3px_3px_0px_0px_#000000] hover:translate-y-[-1px] disabled:opacity-50"
                  whileTap={{ scale: 0.98 }}
                >
                  {loading ? 'Casting...' : 'Vote For A'}
                </motion.button>
              )}
            </AnimatePresence>
          </div>
        </motion.div>

        {/* Mobile VS Separation */}
        <div className="flex md:hidden items-center justify-center py-2">
          <div className="h-1 bg-black w-full"></div>
          <span className="bg-black text-white font-black px-4 py-1.5 rounded-none text-xs mx-4 tracking-widest shadow-[2px_2px_0px_0px_#C8102E]">VS</span>
          <div className="h-1 bg-black w-full"></div>
        </div>

        {/* Contestant B Card */}
        <motion.div 
          className={`flex flex-col justify-between rounded-none border-4 p-5 transition-all duration-300 relative ${
            selectedContestantId === activeMatchup.contestant_b_id 
              ? 'bg-[#EBB400]/15 border-black shadow-[6px_6px_0px_0px_#EBB400]' 
              : 'bg-white border-black hover:translate-y-[-2px] hover:shadow-[6px_6px_0px_0px_#000000]'
          }`}
          whileHover={{ scale: hasVoted ? 1 : 1.01 }}
        >
          <div>
            <div className="w-full h-48 rounded-none overflow-hidden border-2 border-black mb-4 bg-[#E5DCC5] relative">
              {contestantB?.photo_url ? (
                <img 
                  src={contestantB.photo_url} 
                  alt={contestantB.name} 
                  className="w-full h-full object-cover animate-fade-in"
                  referrerPolicy="no-referrer"
                />
              ) : (
                <div className="w-full h-full bg-[#E5DCC5] flex items-center justify-center font-black text-3xl text-black/20">
                  🎙️
                </div>
              )}
              <div className="absolute top-2 left-2 bg-black text-white text-[10px] font-black px-2.5 py-1 rounded-none border border-white tracking-wide">
                SEED #{contestantB?.seed}
              </div>
            </div>
            
            <h3 className="text-2xl font-black text-black uppercase tracking-tight text-center leading-tight mb-1">
              {contestantB?.name || 'Contestant B'}
            </h3>
            <p className="text-xs font-black text-black/60 uppercase tracking-wide text-center mb-4">
              Region: {activeMatchup.region}
            </p>
          </div>

          <div className="mt-4">
            <AnimatePresence mode="wait">
              {hasVoted ? (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="w-full"
                >
                  <div className="w-full bg-white border-2 border-black h-8 relative rounded-none overflow-hidden flex items-center">
                    <motion.div 
                      className="bg-[#C8102E] h-full border-r-2 border-black"
                      initial={{ width: 0 }}
                      animate={{ width: `${votePercentage.b}%` }}
                      transition={{ duration: 0.8, ease: 'easeOut' }}
                    />
                    <span className="absolute inset-0 flex items-center justify-center text-xs font-black text-black select-none tracking-widest bg-blend-difference">
                      {votePercentage.b}% OF VOTES
                    </span>
                  </div>
                  <div className="mt-2 text-xs text-black font-extrabold flex items-center gap-1 justify-between">
                    {selectedContestantId === activeMatchup.contestant_b_id ? (
                      <span className="text-green-600 flex items-center gap-1 font-black"><Check className="w-3.5 h-3.5" /> Your Choice</span>
                    ) : (
                      <span className="text-gray-500">Votes received</span>
                    )}
                    <span className="text-black font-black">{activeMatchup.votes_b} Votes</span>
                  </div>
                </motion.div>
              ) : (
                <motion.button
                  onClick={() => contestantB && handleVoteSubmit(contestantB.id)}
                  disabled={loading}
                  className="w-full bg-[#C8102E] hover:bg-red-700 text-white py-3 px-4 rounded-none font-black uppercase tracking-wider border-2 border-black transition-all cursor-pointer shadow-[3px_3px_0px_0px_#000000] hover:translate-y-[-1px] disabled:opacity-50"
                  whileTap={{ scale: 0.98 }}
                >
                  {loading ? 'Casting...' : 'Vote For B'}
                </motion.button>
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      </div>

      {/* Error Alert */}
      <AnimatePresence>
        {error && (
          <motion.div 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="mt-4 bg-white border-4 border-[#C8102E] rounded-none p-3.5 text-sm text-[#C8102E] font-black flex items-center gap-2 shadow-[4px_4px_0px_0px_#000000]"
          >
            <ShieldAlert className="w-5 h-5 flex-shrink-0" />
            <span>{error}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
