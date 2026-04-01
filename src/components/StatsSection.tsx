import React, { useEffect, useState } from 'react';
import { db, collection, onSnapshot, handleFirestoreError, OperationType } from '../firebase';
import { SCHOOLS } from '../constants';

export const StatsSection = () => {
  const [submissionCount, setSubmissionCount] = useState(0);
  const middleSchools = SCHOOLS.filter(s => s.type === 'Middle').length;
  const highSchools = SCHOOLS.filter(s => s.type !== 'Middle').length;

  useEffect(() => {
    const unsubscribe = onSnapshot(collection(db, 'submissions'), (snapshot) => {
      setSubmissionCount(snapshot.size);
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, 'submissions');
    });
    return () => unsubscribe();
  }, []);

  return (
    <section className="py-12 bg-slate-900 text-white">
      <div className="max-w-7xl mx-auto px-4 grid grid-cols-2 md:grid-cols-6 gap-8 text-center">
        <div>
          <div className="text-4xl font-bold font-display mb-1">{middleSchools}</div>
          <div className="text-slate-400 text-[10px] uppercase tracking-widest">Middle Schools</div>
        </div>
        <div>
          <div className="text-4xl font-bold font-display mb-1">{highSchools}</div>
          <div className="text-slate-400 text-[10px] uppercase tracking-widest">High Schools</div>
        </div>
        <div>
          <div className="text-4xl font-bold font-display mb-1 text-primary">{submissionCount}</div>
          <div className="text-slate-400 text-[10px] uppercase tracking-widest">Submissions</div>
        </div>
        <div>
          <div className="text-4xl font-bold font-display mb-1">5,000+</div>
          <div className="text-slate-400 text-[10px] uppercase tracking-widest">Total Students</div>
        </div>
        <div>
          <div className="text-4xl font-bold font-display mb-1">12+</div>
          <div className="text-slate-400 text-[10px] uppercase tracking-widest">Hi-Tech Labs</div>
        </div>
        <div>
          <div className="text-4xl font-bold font-display mb-1">20+</div>
          <div className="text-slate-400 text-[10px] uppercase tracking-widest">Smart Classes</div>
        </div>
      </div>
    </section>
  );
};
