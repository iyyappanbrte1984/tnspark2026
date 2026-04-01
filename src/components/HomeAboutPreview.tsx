import React from 'react';
import { Cpu } from 'lucide-react';

export const HomeAboutPreview = ({ onReadMore }: { onReadMore: () => void }) => (
  <section className="py-24 px-4">
    <div className="max-w-7xl mx-auto grid md:grid-cols-2 gap-16 items-center">
      <div className="relative">
        <div className="aspect-square rounded-3xl overflow-hidden shadow-2xl">
          <img src="https://picsum.photos/seed/education/800/800" alt="Students learning" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
        </div>
        <div className="absolute -bottom-6 -right-6 bg-white p-6 rounded-2xl shadow-xl border border-slate-100 hidden md:block">
          <div className="flex items-center gap-4">
            <div className="bg-accent/10 p-3 rounded-xl"><Cpu className="w-8 h-8 text-accent" /></div>
            <div><div className="font-bold text-xl">AI Ready</div><div className="text-slate-500 text-sm">Curriculum Integrated</div></div>
          </div>
        </div>
      </div>
      <div>
        <h2 className="text-sm font-bold text-primary uppercase tracking-[0.2em] mb-4">The Initiative</h2>
        <h3 className="text-4xl font-bold font-display mb-6 leading-tight">A Pilot Program for the Next Generation</h3>
        <p className="text-slate-600 mb-8 leading-relaxed">
          The Tamil Nadu School Programme for AI, Robotics & Knowledge of Online Tools (TN SPARK) is a pilot initiative aimed at integrating AI education into the curriculum for Classes 6–9.
        </p>
        <button onClick={onReadMore} className="bg-primary text-white px-8 py-4 rounded-xl font-bold hover:bg-primary/90 transition-all shadow-lg shadow-primary/20">
          Read Full Story
        </button>
      </div>
    </div>
  </section>
);
