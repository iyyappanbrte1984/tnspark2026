import React from 'react';
import { motion } from 'motion/react';
import { Globe, Zap, List } from 'lucide-react';

export const HeroSection = ({ onExplore, onViewAbstract }: { onExplore: () => void, onViewAbstract: () => void }) => (
  <section className="pt-32 pb-20 px-4 overflow-hidden relative">
    <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full -z-10 opacity-15">
      <motion.div 
        animate={{ y: [0, -30, 0], x: [0, 20, 0], scale: [1, 1.1, 1] }}
        transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
        className="absolute top-20 left-10 w-72 h-72 bg-primary rounded-full blur-3xl"
      />
      <motion.div 
        animate={{ y: [0, 40, 0], x: [0, -30, 0], scale: [1, 1.2, 1] }}
        transition={{ duration: 10, repeat: Infinity, ease: "easeInOut", delay: 1 }}
        className="absolute bottom-20 right-10 w-[30rem] h-[30rem] bg-secondary rounded-full blur-3xl"
      />
    </div>
    
    <div className="max-w-7xl mx-auto text-center relative">
      <motion.div
        initial={{ opacity: 0, scale: 0.8, y: -20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ type: "spring", stiffness: 100, damping: 15, delay: 0.1 }}
        className="inline-flex items-center gap-2 bg-primary/10 text-primary px-4 py-1.5 rounded-full text-sm font-bold mb-6 border border-primary/20 shadow-sm"
      >
        <Globe className="w-4 h-4 animate-spin-slow" />
        <span>Kadayampatti Block, Salem District</span>
      </motion.div>
      
      <motion.h1 
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1], delay: 0.2 }}
        className="text-5xl md:text-8xl font-bold font-display tracking-tight mb-8 leading-[1.1]"
      >
        Empowering Future <br className="hidden md:block" />
        <span className="relative inline-block">
          Innovators
          <motion.div 
            initial={{ width: 0 }}
            animate={{ width: '100%' }}
            transition={{ duration: 1, delay: 1 }}
            className="absolute bottom-2 left-0 h-2 bg-primary/20 -z-10 rounded-full"
          />
        </span> <br />
        <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary via-secondary to-accent animate-gradient-x">
          Through TN SPARK
        </span>
      </motion.h1>
      
      <motion.p 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, delay: 0.4 }}
        className="text-lg md:text-2xl text-slate-600 max-w-3xl mx-auto mb-12 leading-relaxed font-medium"
      >
        Integrating AI, Robotics, and Digital Knowledge into the curriculum for Classes 6–9 across 3,000 government schools in Tamil Nadu.
      </motion.p>
      
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, delay: 0.6 }}
        className="flex flex-wrap justify-center gap-6"
      >
        <motion.button 
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={onExplore}
          className="bg-slate-900 text-white px-10 py-5 rounded-2xl font-bold hover:bg-slate-800 transition-all shadow-2xl shadow-slate-900/20 flex items-center gap-2"
        >
          Explore Curriculum
          <Zap className="w-5 h-5 text-yellow-400" />
        </motion.button>
        <motion.button 
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={onViewAbstract}
          className="bg-white text-slate-900 border border-slate-200 px-10 py-5 rounded-2xl font-bold hover:bg-slate-50 transition-all shadow-xl shadow-slate-900/5 flex items-center gap-2"
        >
          View School Abstract
          <List className="w-5 h-5 text-primary" />
        </motion.button>
      </motion.div>
    </div>
  </section>
);
