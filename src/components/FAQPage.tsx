import React from 'react';
import { FAQItem } from './FAQItem';

export const FAQPage = () => (
  <div className="py-24 px-4 bg-slate-50">
    <div className="max-w-3xl mx-auto">
      <h1 className="text-5xl font-bold font-display mb-12 text-center">Frequently Asked Questions</h1>
      <div className="space-y-2">
        <FAQItem question="Why do I need to provide this information?" answer="Information collected helps us tailor the program to specific school needs." />
        <FAQItem question="What topics will be covered?" answer="The curriculum covers CS Fundamentals, AI, Coding, and Cyber Safety." />
        <FAQItem question="What if I can't attend on a scheduled day?" answer="Missed sessions can be caught up through digital materials in labs." />
        <FAQItem question="How does this program benefit students?" answer="Students gain future-ready skills and improved digital literacy." />
      </div>
    </div>
  </div>
);
