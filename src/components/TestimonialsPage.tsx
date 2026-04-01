import React from 'react';

export const TestimonialsPage = () => (
  <div className="py-24 px-4">
    <div className="max-w-7xl mx-auto">
      <h1 className="text-5xl font-bold font-display mb-12 text-center">Student Success Stories</h1>
      <div className="grid md:grid-cols-3 gap-8">
        {[
          { name: "Anitha R.", grade: "Class 8", quote: "I never thought I could create my own AI art. TN SPARK has opened a whole new world of creativity for me.", image: "https://picsum.photos/seed/student1/200/200" },
          { name: "Karthik S.", grade: "Class 9", quote: "The Hi-Tech labs are amazing. We used Scratch to build a small game about environmental safety.", image: "https://picsum.photos/seed/student2/200/200" },
          { name: "Priyanka M.", grade: "Class 7", quote: "Understanding how AI works makes me feel more confident about the future.", image: "https://picsum.photos/seed/student3/200/200" }
        ].map((t, i) => (
          <div key={i} className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm">
            <div className="flex items-center gap-4 mb-6">
              <img src={t.image} alt={t.name} className="w-16 h-16 rounded-full object-cover" referrerPolicy="no-referrer" />
              <div><div className="font-bold text-lg">{t.name}</div><div className="text-primary text-sm font-semibold">{t.grade}</div></div>
            </div>
            <p className="text-slate-600 italic">"{t.quote}"</p>
          </div>
        ))}
      </div>
    </div>
  </div>
);
