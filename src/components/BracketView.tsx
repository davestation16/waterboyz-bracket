/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Contestant, Matchup, Region } from '../types';
import { ChevronRight, ArrowLeft, ZoomIn, Award, Sparkles, MapPin, ChevronLeft } from 'lucide-react';
import { getSizeConfig } from '../lib/defaultData';

interface BracketViewProps {
  matchups: Matchup[];
  contestants: Contestant[];
  activeMatchup: Matchup | null;
  onSelectMatchup: (matchupId: number) => void;
  regionsCount?: number;
  regions?: Array<{ name: string; description: string }>;
}

export default function BracketView({
  matchups,
  contestants,
  activeMatchup,
  onSelectMatchup,
  regionsCount,
  regions
}: BracketViewProps) {
  const [selectedRegion, setSelectedRegion] = useState<Region | null>(null);
  const [tick, setTick] = useState(0);

  // Tick timer to update live countdown badges in real-time
  React.useEffect(() => {
    const interval = setInterval(() => {
      setTick(t => t + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  // Deduce regionsCount and list of regions dynamically or from props
  const uniqueRegionNames = Array.from(new Set(matchups.map(m => m.region).filter(r => r !== 'Finals')));
  const rCount = regionsCount || uniqueRegionNames.length || 4;
  
  // Custom region details or fallback default ones
  const defaultRegions = [
    { name: 'Peachtree', description: 'Wings, diners, and iconic southern flavor hubs.' },
    { name: 'Buckhead', description: 'Atlanta hip-hop, trap trailblazers, and R&B legends.' },
    { name: 'Midtown', description: 'Piedmont Park, stadiums, and city skyline hotspots.' },
    { name: 'Cascade', description: 'Unique lingo, dance crazes, and neighborhood culture.' }
  ];

  let selectedRegionsList = regions || [];
  if (selectedRegionsList.length < rCount) {
    const filled = [...selectedRegionsList];
    for (let i = selectedRegionsList.length; i < rCount; i++) {
      filled.push(defaultRegions[i] || { name: `Region ${i + 1}`, description: '' });
    }
    selectedRegionsList = filled.slice(0, rCount);
  }

  const getRegionOffset = (reg: Region): number => {
    const config = getSizeConfig(matchups.length + 1);
    const idx = selectedRegionsList.findIndex(r => r.name.toLowerCase() === reg.toLowerCase());
    if (idx !== -1) {
      const s = matchups.length + 1;
      const k = s / rCount;
      const m = k - 1;
      return idx * m;
    }
    return 0;
  };

  const getRegionColor = (reg: Region): string => {
    const idx = selectedRegionsList.findIndex(r => r.name.toLowerCase() === reg.toLowerCase());
    switch (idx) {
      case 0: return 'bg-[#EBB400] text-black border border-black'; // Mustard
      case 1: return 'bg-[#C8102E] text-white border border-black'; // Atlanta Hawks Red
      case 2: return 'bg-black text-white border border-white'; // Charcoal
      case 3: return 'bg-orange-600 text-white border border-black'; // Sizzling Orange
      default: return 'bg-gray-500 text-white border border-black';
    }
  };

  const findContestant = (id: string | null): Contestant | null => {
    if (!id) return null;
    return contestants.find(c => c.id === id) || null;
  };

  // Render a single match card in the bracket columns
  const renderMatchCard = (match: Matchup) => {
    const cA = findContestant(match.contestant_a_id);
    const cB = findContestant(match.contestant_b_id);
    const isLive = match.is_active || activeMatchup?.id === match.id;

    const winnerA = match.winner_id === match.contestant_a_id && match.winner_id !== null;
    const winnerB = match.winner_id === match.contestant_b_id && match.winner_id !== null;

    // Calculate live countdown timer text if set
    let timerText = "LIVE VOTE";
    if (match.is_active && match.voting_ends_at) {
      const diff = new Date(match.voting_ends_at).getTime() - Date.now();
      if (diff > 0) {
        const secsLeft = Math.ceil(diff / 1000);
        const mins = Math.floor(secsLeft / 60);
        const secs = secsLeft % 60;
        timerText = `⏱️ ${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
      } else {
        timerText = "LOCKING...";
      }
    }

    return (
      <motion.div
        key={match.id}
        onClick={() => {
          if (isLive) {
            onSelectMatchup(match.id);
            // Scroll smoothly to top voting card
            window.scrollTo({ top: 100, behavior: 'smooth' });
          }
        }}
        className={`w-full max-w-[210px] bg-white rounded-none border-2 border-black p-3 relative flex flex-col justify-center transition-all duration-300 ${
          isLive 
            ? 'border-black ring-4 ring-[#C8102E]/30 cursor-pointer shadow-[4px_4px_0px_0px_#C8102E]' 
            : 'border-black shadow-[3px_3px_0px_0px_#000000]'
        }`}
        whileHover={isLive ? { scale: 1.02, y: -2 } : {}}
      >
        {isLive && (
          <div className="absolute -top-3 left-4 bg-[#C8102E] text-white text-[9px] font-black uppercase px-2.5 py-1 rounded-none border border-black tracking-widest animate-pulse shadow-[1px_1px_0px_0px_#000000]">
            {timerText}
          </div>
        )}

        <div className="text-[10px] text-black/60 font-black mb-1.5 flex justify-between items-center border-b-2 border-black/10 pb-1">
          <span>Match {match.id}</span>
          {match.is_closed && <span className="text-green-600 font-black">CLOSED</span>}
        </div>

        {/* Contestant A */}
        <div className={`flex items-center justify-between py-1 rounded-none px-1.5 ${winnerA ? 'bg-green-100 font-black text-green-900 border border-green-300' : ''} ${match.winner_id && !winnerA ? 'opacity-40 line-through' : ''}`}>
          <div className="flex items-center gap-1.5 overflow-hidden">
            <span className="font-mono text-[10px] text-black/50 w-3 font-black">
              {cA?.seed ? `${cA.seed}` : '-'}
            </span>
            <span className="truncate text-xs text-black font-extrabold">
              {cA ? cA.name : 'TBD'}
            </span>
          </div>
          {match.is_closed && (
            <span className="text-[10px] font-mono font-black text-black ml-1">
              {match.votes_a}
            </span>
          )}
        </div>

        {/* Separator line */}
        <div className="h-[2px] bg-black/10 my-1"></div>

        {/* Contestant B */}
        <div className={`flex items-center justify-between py-1 rounded-none px-1.5 ${winnerB ? 'bg-green-100 font-black text-green-900 border border-green-300' : ''} ${match.winner_id && !winnerB ? 'opacity-40 line-through' : ''}`}>
          <div className="flex items-center gap-1.5 overflow-hidden">
            <span className="font-mono text-[10px] text-black/50 w-3 font-black">
              {cB?.seed ? `${cB.seed}` : '-'}
            </span>
            <span className="truncate text-xs text-black font-extrabold">
              {cB ? cB.name : 'TBD'}
            </span>
          </div>
          {match.is_closed && (
            <span className="text-[10px] font-mono font-black text-black ml-1">
              {match.votes_b}
            </span>
          )}
        </div>
      </motion.div>
    );
  };

  // Render Zoomed-In Region view
  const renderRegionBracket = (region: Region) => {
    const regionMatchups = matchups.filter(m => m.region === region);
    const maxRound = regionMatchups.reduce((max, m) => m.round > max ? m.round : max, 0);
    const rounds: Matchup[][] = [];
    for (let r = 1; r <= maxRound; r++) {
      rounds.push(regionMatchups.filter(m => m.round === r));
    }

    const minWidthClass = maxRound <= 3 ? 'min-w-[480px]' : maxRound <= 4 ? 'min-w-[720px]' : 'min-w-[960px]';
    
    const getRoundSpacingClasses = (roundIdx: number) => {
      switch (roundIdx) {
        case 0: return 'flex-1 flex flex-col justify-around gap-4 py-2';
        case 1: return 'flex-1 flex flex-col justify-around gap-8 py-4';
        case 2: return 'flex-1 flex flex-col justify-around gap-16 py-8';
        case 3: return 'flex-1 flex flex-col justify-around gap-24 py-12';
        default: return 'flex-1 flex flex-col justify-around gap-32 py-16';
      }
    };

    const getDynamicRoundHeader = (roundNum: number) => {
      if (roundNum === maxRound) {
        return rCount === 1 ? 'Championship' : 'Regional Finals';
      }
      if (roundNum === maxRound - 1) return 'Regional Semifinals';
      if (roundNum === maxRound - 2) return 'Regional Quarterfinals';
      return `Round of ${Math.pow(2, maxRound - roundNum + 1)}`;
    };

    const finalMatch = regionMatchups.find(m => m.round === maxRound);
    const championContestant = finalMatch?.is_closed && finalMatch.winner_id ? findContestant(finalMatch.winner_id) : null;

    const shouldBypassRegionOverview = rCount === 1;

    return (
      <div className="w-full">
        {championContestant && shouldBypassRegionOverview && (
          <div className="mb-6 bg-gradient-to-r from-yellow-100 via-[#FAF8F5] to-yellow-100 border-4 border-black p-6 rounded-none text-center shadow-[5px_5px_0px_0px_#000000] relative overflow-hidden animate-fade-in">
            <div className="absolute top-0 right-0 p-2 text-2xl animate-bounce">🏆</div>
            <div className="absolute top-0 left-0 p-2 text-2xl animate-bounce">🏆</div>
            <span className="text-[10px] font-black uppercase text-black/60 tracking-widest bg-yellow-400 border border-black px-2.5 py-1">
              🏆 National Champion 🏆
            </span>
            <h2 className="text-3xl font-black uppercase tracking-tight text-black mt-3">
              {championContestant.name}
            </h2>
            <p className="text-xs font-bold text-black/60 mt-1">
              The ultimate champion of the tournament!
            </p>
          </div>
        )}

        {/* Region Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6 pb-4 border-b-4 border-black">
          <div className="flex items-center gap-3">
            {!shouldBypassRegionOverview && (
              <button 
                onClick={() => setSelectedRegion(null)}
                className="p-3 bg-white hover:bg-gray-100 border-2 border-black rounded-none font-black text-black cursor-pointer flex items-center justify-center shadow-[3px_3px_0px_0px_#000000] active:translate-x-0.5 active:translate-y-0.5"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
            )}
            <div>
              <span className="text-xs text-black/60 font-black tracking-widest uppercase">Atlanta Cup Tourney</span>
              <h3 className="text-2xl md:text-3xl font-black uppercase tracking-tighter text-black flex items-center gap-2 mt-0.5">
                <span className={`px-2.5 py-1 rounded-none text-sm font-black ${getRegionColor(region)} shadow-[2px_2px_0px_0px_#000000]`}>
                  {region} Region
                </span>
                Bracket Tree
              </h3>
            </div>
          </div>
          <div className="text-xs font-black text-black bg-[#EBB400] border-2 border-black p-3.5 rounded-none max-w-xs leading-relaxed shadow-[3px_3px_0px_0px_#000000]">
            💡 <span className="text-black uppercase">Pro-Tip:</span> Flashing red matchups are active! Click to jump straight up and cast your vote!
          </div>
        </div>

        {/* Columns Container */}
        <div className="overflow-x-auto pb-6 scrollbar-thin scrollbar-thumb-gray-400">
          <div className={`flex justify-between gap-6 ${minWidthClass} px-2`}>
            {rounds.map((roundMatches, roundIdx) => {
              if (roundMatches.length === 0) return null;
              return (
                <React.Fragment key={roundIdx}>
                  {roundIdx > 0 && (
                    <div className="w-4 flex flex-col justify-around text-gray-300 pointer-events-none" />
                  )}
                  <div className={getRoundSpacingClasses(roundIdx)}>
                    <div className="text-center font-black uppercase text-xs tracking-widest text-black mb-2 border-b-2 border-black pb-1.5">
                      {getDynamicRoundHeader(roundIdx + 1)}
                    </div>
                    {roundMatches.map(m => renderMatchCard(m))}
                  </div>
                </React.Fragment>
              );
            })}
          </div>
        </div>
      </div>
    );
  };

  // Render Global Overview with Zoom Targets
  const renderGlobalOverview = () => {
    const size = matchups.length + 1;
    const contestantsPerRegion = size / rCount;
    const matchesPerRegion = contestantsPerRegion - 1;

    // Help find regional final and champion
    const getRegionalFinalMatch = (regionIdx: number): Matchup | null => {
      const finalIdOfRegion = (regionIdx + 1) * matchesPerRegion;
      return matchups.find(match => match.id === finalIdOfRegion) || null;
    };

    const final = matchups.find(match => match.id === rCount * matchesPerRegion + 1);
    const champA = findContestant(final?.winner_id || null);

    return (
      <div className="w-full">
        {/* Banner Section */}
        <div className="bg-black text-white border-4 border-black rounded-none p-6 md:p-8 shadow-[8px_8px_0px_0px_#000000] mb-10 text-center relative overflow-hidden">
          <div className="absolute -left-10 -top-10 w-40 h-40 bg-[#EBB400]/5 rounded-full pointer-events-none" />
          <div className="absolute -right-10 -bottom-10 w-40 h-40 bg-[#C8102E]/5 rounded-full pointer-events-none" />
          
          <span className="text-[#EBB400] font-black text-xs uppercase tracking-widest flex items-center justify-center gap-1.5 mb-2">
            <Sparkles className="w-4 h-4" /> TOURNAMENT CENTRAL <Sparkles className="w-4 h-4" />
          </span>
          <h3 className="text-2xl md:text-4xl font-black uppercase tracking-tighter text-white">
            THE ATLANTA CUP BRACKET
          </h3>
          <p className="text-white/80 max-w-xl mx-auto font-bold text-sm md:text-base mt-2">
            The tournament spans {rCount} regions of {contestantsPerRegion} contestants ({size} total). Zoom in on any region below to cast votes, review round histories, and view progress!
          </p>
        </div>

        {/* Dynamic Bento Grid of Regions */}
        <div className={`grid grid-cols-1 ${rCount === 2 ? 'sm:grid-cols-2 max-w-4xl mx-auto' : 'sm:grid-cols-2 lg:grid-cols-4'} gap-6 mb-10`}>
          {selectedRegionsList.map((reg, idx) => {
            const regionalFinal = getRegionalFinalMatch(idx);
            const regChamp = findContestant(regionalFinal?.winner_id || null);
            return (
              <motion.div 
                key={reg.name}
                onClick={() => setSelectedRegion(reg.name)}
                className="bg-white rounded-none border-4 border-black p-5 shadow-[5px_5px_0px_0px_#000000] cursor-pointer hover:translate-y-[-4px] hover:shadow-[8px_8px_0px_0px_#C8102E] transition-all"
                whileHover={{ scale: 1.02 }}
              >
                <div className="flex justify-between items-start">
                  <span className={`px-2.5 py-1 rounded-none text-xs font-black ${getRegionColor(reg.name)}`}>
                    {reg.name.toUpperCase()}
                  </span>
                  <ZoomIn className="w-5 h-5 text-black" />
                </div>
                <h4 className="text-xl font-black uppercase tracking-tight text-black mt-3">{reg.name}</h4>
                <p className="text-xs text-black/70 font-bold mt-1">{reg.description || `Theme, landmarks, and culture of ${reg.name}.`}</p>
                <div className="mt-4 border-t-2 border-black pt-3 flex items-center justify-between text-xs font-black">
                  <span className="text-black/50">Champ:</span>
                  <span className="text-black">{regChamp ? regChamp.name : 'Determining...'}</span>
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Central Finals: Final Four & Championship */}
        <div className="bg-white rounded-none border-4 border-black p-6 md:p-8 shadow-[8px_8px_0px_0px_#000000] relative">
          <div className="absolute top-4 left-4 flex items-center gap-1.5 text-white font-black text-[10px] uppercase tracking-wider bg-[#C8102E] border-2 border-black rounded-none px-3 py-1 shadow-[2px_2px_0px_0px_#000000]">
            <Award className="w-3.5 h-3.5" /> THE FINAL ARENA
          </div>

          <h4 className="text-2xl font-black uppercase tracking-tighter text-center text-black mb-8 mt-4">
            {rCount === 2 ? 'NATIONAL CHAMPIONSHIP' : 'FINAL FOUR & CHAMPIONSHIP'}
          </h4>

          {/* Finals Bracket Tree */}
          {rCount === 4 ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-center max-w-4xl mx-auto">
              {/* Left: Semifinal Match (Region 0 vs Region 1) */}
              <div className="flex flex-col gap-4">
                <div className="text-center font-black uppercase text-[10px] tracking-widest text-black/60 mb-1">Semifinal 1 (M{rCount * matchesPerRegion + 1 - 2})</div>
                {matchups.find(match => match.id === rCount * matchesPerRegion + 1 - 2) && renderMatchCard(matchups.find(match => match.id === rCount * matchesPerRegion + 1 - 2)!)}
                <div className="text-center text-xs font-bold text-black/80 leading-tight">
                  🏆 {selectedRegionsList[0]?.name || 'Region 1'} Champ vs {selectedRegionsList[1]?.name || 'Region 2'} Champ
                </div>
              </div>

              {/* Middle: The National Championship Match */}
              <div className="flex flex-col items-center py-6">
                <div className="text-center font-black uppercase text-[10px] tracking-widest text-black/60 mb-1">National Final (M{rCount * matchesPerRegion + 1})</div>
                {final && renderMatchCard(final)}

                {/* The Ultimate Winner Trophy Display */}
                <div className="mt-8 text-center bg-[#EBB400] border-4 border-black rounded-none p-4 shadow-[5px_5px_0px_0px_#000000] w-full max-w-[240px] relative overflow-hidden">
                  <div className="absolute top-0 inset-x-0 h-1.5 bg-black" />
                  <Award className="w-10 h-10 text-[#C8102E] mx-auto mb-2 drop-shadow-md" />
                  <h5 className="font-black text-[10px] uppercase tracking-widest text-black/60">Atlanta Cup Champion</h5>
                  <p className="text-base font-black text-black uppercase tracking-tight mt-1.5 truncate">
                    {champA ? champA.name : 'WAITING FOR WINNER'}
                  </p>
                </div>
              </div>

              {/* Right: Semifinal Match (Region 2 vs Region 3) */}
              <div className="flex flex-col gap-4">
                <div className="text-center font-black uppercase text-[10px] tracking-widest text-black/60 mb-1">Semifinal 2 (M{rCount * matchesPerRegion + 1 - 1})</div>
                {matchups.find(match => match.id === rCount * matchesPerRegion + 1 - 1) && renderMatchCard(matchups.find(match => match.id === rCount * matchesPerRegion + 1 - 1)!)}
                <div className="text-center text-xs font-bold text-black/80 leading-tight">
                  🏆 {selectedRegionsList[2]?.name || 'Region 3'} Champ vs {selectedRegionsList[3]?.name || 'Region 4'} Champ
                </div>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center py-6 max-w-sm mx-auto">
              <div className="text-center font-black uppercase text-[10px] tracking-widest text-black/60 mb-2">National Final (M{rCount * matchesPerRegion + 1})</div>
              {final && renderMatchCard(final)}

              {/* The Ultimate Winner Trophy Display */}
              <div className="mt-8 text-center bg-[#EBB400] border-4 border-black rounded-none p-4 shadow-[5px_5px_0px_0px_#000000] w-full max-w-[240px] relative overflow-hidden">
                <div className="absolute top-0 inset-x-0 h-1.5 bg-black" />
                <Award className="w-10 h-10 text-[#C8102E] mx-auto mb-2 drop-shadow-md" />
                <h5 className="font-black text-[10px] uppercase tracking-widest text-black/60">Atlanta Cup Champion</h5>
                <p className="text-base font-black text-black uppercase tracking-tight mt-1.5 truncate">
                  {champA ? champA.name : 'WAITING FOR WINNER'}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  };

  const shouldBypassRegionOverview = rCount === 1;
  const activeRegion = shouldBypassRegionOverview ? (selectedRegionsList[0]?.name || 'Bracket') : selectedRegion;

  return (
    <div className="w-full bg-[#F5F5DC] rounded-none border-4 border-black p-4 md:p-8 shadow-[8px_8px_0px_0px_#000000] mb-12">
      <AnimatePresence mode="wait">
        <motion.div
          key={activeRegion ? activeRegion : 'overview'}
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.98 }}
          transition={{ duration: 0.25 }}
        >
          {activeRegion ? renderRegionBracket(activeRegion) : renderGlobalOverview()}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
