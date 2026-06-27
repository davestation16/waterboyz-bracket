import React from 'react';
import { motion } from 'motion/react';
import { Podcast, Sparkles, Flame, Clock } from 'lucide-react';

interface ComingSoonProps {
  onGoToAdmin?: () => void;
}

export default function ComingSoon({ onGoToAdmin }: ComingSoonProps) {
  return (
    <div id="coming-soon-container" className="flex flex-col items-center justify-center py-12 px-4 max-w-2xl mx-auto text-center">
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: 'spring', damping: 15 }}
        className="bg-black border-4 border-black p-8 md:p-12 shadow-[8px_8px_0px_0px_#C8102E] text-white w-full relative overflow-hidden"
      >
        {/* Decorative elements */}
        <div className="absolute top-0 right-0 w-24 h-24 bg-[#EBB400] text-black border-l-4 border-b-4 border-black flex items-center justify-center font-black -rotate-12 translate-x-4 -translate-y-4">
          STAY TUNED!
        </div>
        
        {/* Animated Icon badge */}
        <div className="flex justify-center mb-6">
          <motion.div 
            className="w-16 h-16 bg-[#EBB400] border-4 border-black flex items-center justify-center shadow-[4px_4px_0px_0px_#C8102E]"
            animate={{ 
              rotate: [0, -5, 5, -5, 0],
              scale: [1, 1.05, 1.05, 1, 1]
            }}
            transition={{ 
              repeat: Infinity, 
              duration: 3, 
              ease: 'easeInOut' 
            }}
          >
            <Podcast className="w-8 h-8 text-black" />
          </motion.div>
        </div>

        {/* Content */}
        <div className="inline-flex items-center gap-1.5 bg-[#C8102E] text-white text-[10px] font-black uppercase px-3 py-1 border-2 border-white tracking-widest mb-4">
          <Sparkles className="w-3.5 h-3.5 animate-pulse" /> Podcast Standby State
        </div>

        <h2 className="text-3xl md:text-5xl font-black uppercase tracking-tighter leading-none text-[#EBB400] mb-4">
          The Next Atlanta Cup is Brewing
        </h2>

        <p className="text-sm md:text-base font-bold text-gray-200 max-w-md mx-auto leading-relaxed mb-8">
          Keep it locked to <span className="text-[#EBB400]">The Water Boyz Show</span> for the next bracket drop. We'll be announcing the new contestant lineups and locking in the matchups live on stream!
        </p>

        {/* Decorative feature list */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-lg mx-auto mb-8 text-left border-2 border-white/20 p-4 bg-white/5">
          <div className="flex items-center gap-2 text-xs font-bold text-gray-300">
            <Flame className="w-4 h-4 text-[#EBB400] flex-shrink-0" />
            <span>64 New Atlanta Contestants</span>
          </div>
          <div className="flex items-center gap-2 text-xs font-bold text-gray-300">
            <Clock className="w-4 h-4 text-[#C8102E] flex-shrink-0" />
            <span>Real-time Live Stream Voting</span>
          </div>
          <div className="flex items-center gap-2 text-xs font-bold text-gray-300">
            <Sparkles className="w-4 h-4 text-[#EBB400] flex-shrink-0" />
            <span>Interactive Multi-Region Battle</span>
          </div>
          <div className="flex items-center gap-2 text-xs font-bold text-gray-300">
            <Podcast className="w-4 h-4 text-white flex-shrink-0" />
            <span>Official Podcast Clashes</span>
          </div>
        </div>

        {/* Subtle helper button for hosts */}
        {onGoToAdmin && (
          <div className="border-t-2 border-dashed border-white/20 pt-6">
            <p className="text-[10px] text-gray-400 font-bold mb-2 uppercase">Are you a podcast host?</p>
            <button
              onClick={onGoToAdmin}
              className="bg-white hover:bg-gray-100 text-black border-2 border-black font-black text-xs uppercase py-2 px-4 shadow-[2px_2px_0px_0px_#EBB400] active:translate-y-[1px] cursor-pointer"
            >
              Access Host Portal
            </button>
          </div>
        )}
      </motion.div>
    </div>
  );
}
