import React from 'react';
import { Monitor, Star, Code, Wrench, ShieldCheck } from 'lucide-react';
import { CurriculumItem } from './CurriculumItem';

export const CurriculumPage = () => (
  <div className="py-24 px-4 bg-slate-50">
    <div className="max-w-7xl mx-auto">
      <h1 className="text-5xl font-bold font-display mb-12 text-center">Full Curriculum Details</h1>
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
        <CurriculumItem icon={Monitor} title="Computer Science Fundamentals" description="Basics of hardware, file systems, word processing, spreadsheets and fun activities." delay={0.1} />
        <CurriculumItem icon={Star} title="AI Applications" description="About text-to-image tools, speech synthesis, and generative AI through interactive projects." delay={0.2} />
        <CurriculumItem icon={Code} title="Coding Skills" description="Visual tools like Blockly and Scratch, and gradually step into real-world Python coding." delay={0.3} />
        <CurriculumItem icon={Wrench} title="Interactive Online Tools" description="Online simulations to understand science, math, geography, and health concepts." delay={0.4} />
        <CurriculumItem icon={ShieldCheck} title="Cyber Safety and Ethics" description="Educate digital responsibility, online safety, and ethical tech use across all grades." delay={0.5} />
      </div>
    </div>
  </div>
);
