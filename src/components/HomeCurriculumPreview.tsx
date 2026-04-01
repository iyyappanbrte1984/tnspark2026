import React from 'react';
import { Monitor, Star, Code } from 'lucide-react';
import { CurriculumItem } from './CurriculumItem';

export const HomeCurriculumPreview = ({ onExplore }: { onExplore: () => void }) => (
  <section className="py-24 px-4 bg-slate-50">
    <div className="max-w-7xl mx-auto">
      <div className="text-center mb-16">
        <h2 className="text-sm font-bold text-primary uppercase tracking-[0.2em] mb-4">What We Teach</h2>
        <h3 className="text-4xl font-bold font-display mb-4">Curriculum Content</h3>
      </div>
      <div className="grid md:grid-cols-3 gap-8 mb-12">
        <CurriculumItem icon={Monitor} title="CS Fundamentals" description="Basics of hardware, file systems, and digital literacy." delay={0.1} />
        <CurriculumItem icon={Star} title="AI Applications" description="Generative AI, text-to-image, and speech synthesis." delay={0.2} />
        <CurriculumItem icon={Code} title="Coding Skills" description="Blockly, Scratch, and real-world Python coding." delay={0.3} />
      </div>
      <div className="text-center">
        <button onClick={onExplore} className="bg-slate-900 text-white px-8 py-4 rounded-xl font-bold hover:bg-slate-800 transition-all">
          View Full Curriculum
        </button>
      </div>
    </div>
  </section>
);
