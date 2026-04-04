import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { School as SchoolIcon, CheckCircle2, Clock, Search, Info } from 'lucide-react';
import {
  db,
  collection,
  onSnapshot,
  query,
  orderBy,
  handleFirestoreError,
  OperationType,
} from '../firebase';
import { SCHOOLS } from '../constants';
import type { Timestamp } from 'firebase/firestore';

interface Submission {
  id: string;
  udiseCode: string;
  schoolName: string;
  teacherName: string;
  submittedAt?: Timestamp | null;
}

export const SchoolAbstract = () => {
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    const q = query(collection(db, 'submissions'), orderBy('submittedAt', 'desc'));

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const subs = snapshot.docs.map((docSnap) => ({
          id: docSnap.id,
          ...(docSnap.data() as Omit<Submission, 'id'>),
        }));
        setSubmissions(subs);
      },
      (error) => {
        handleFirestoreError(error, OperationType.GET, 'submissions');
      }
    );

    return () => unsubscribe();
  }, []);

  const getSubmissionStatus = (udise: string) =>
    submissions.find((s) => s.udiseCode === udise);

  const filteredSchools = SCHOOLS.filter((school) =>
    school.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    school.udise.includes(searchTerm)
  );

  const submissionCount = submissions.length;
  const totalSchools = SCHOOLS.length;
  const percentage =
    totalSchools === 0 ? 0 : Math.round((submissionCount / totalSchools) * 100);

  return (
    <section id="school-abstract" className="py-16 px-4 bg-white">
      <div className="max-w-7xl mx-auto">
        {/* Header + stats */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div>
            <div className="inline-flex items-center gap-2 bg-primary/10 text-primary px-3 py-1 rounded-full text-[10px] font-black tracking-widest mb-4">
              <Info className="w-3 h-3" />
              <span>LIVE SUBMISSION TRACKER</span>
            </div>
            <h2 className="text-4xl font-black font-display text-slate-900 mb-2">
              School Abstract
            </h2>
            <p className="text-slate-500 font-medium">
              Tracking SPARKCHAMP project submissions across Kadayampatti block.
            </p>
          </div>

          <div className="bg-slate-50 p-6 rounded-[2rem] border border-slate-100 flex items-center gap-8">
            <div className="text-center">
              <div className="text-3xl font-black text-slate-900">{submissionCount}</div>
              <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                Submitted
              </div>
            </div>
            <div className="w-px h-10 bg-slate-200" />
            <div className="text-center">
              <div className="text-3xl font-black text-primary">{percentage}%</div>
              <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                Completion
              </div>
            </div>
            <div className="w-px h-10 bg-slate-200" />
            <div className="text-center">
              <div className="text-3xl font-black text-slate-900">{totalSchools}</div>
              <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                Total Schools
              </div>
            </div>
          </div>
        </div>

        {/* Search */}
        <div className="mb-8 relative">
          <Search className="absolute left-6 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
          <input
            type="text"
            placeholder="Search by school name or UDISE code..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-slate-50 border border-slate-200 rounded-3xl pl-14 pr-8 py-5 focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all font-medium"
          />
        </div>

        {/* Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredSchools.map((school) => {
            const submission = getSubmissionStatus(school.udise);

            // Format date safely
            let submittedText = '';
            if (submission?.submittedAt && 'toDate' in submission.submittedAt) {
              submittedText = submission.submittedAt
                .toDate()
                .toLocaleDateString('en-IN', {
                  day: 'numeric',
                  month: 'short',
                  year: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit',
                });
            }

            const isSubmitted = Boolean(submission);

            return (
              <motion.div
                key={school.udise}
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className={`p-6 rounded-[2rem] border transition-all ${
                  isSubmitted
                    ? 'bg-green-50/50 border-green-100'
                    : 'bg-white border-slate-100 hover:border-slate-200'
                }`}
              >
                <div className="flex items-start justify-between mb-4">
                  <div
                    className={`w-12 h-12 rounded-2xl flex items-center justify-center ${
                      isSubmitted
                        ? 'bg-green-100 text-green-600'
                        : 'bg-slate-100 text-slate-400'
                    }`}
                  >
                    <SchoolIcon className="w-6 h-6" />
                  </div>

                  {isSubmitted ? (
                    <div className="flex items-center gap-1 bg-green-100 text-green-700 px-3 py-1 rounded-full text-[10px] font-black tracking-widest uppercase">
                      <CheckCircle2 className="w-3 h-3" />
                      Submitted
                    </div>
                  ) : (
                    <div className="flex items-center gap-1 bg-slate-100 text-slate-500 px-3 py-1 rounded-full text-[10px] font-black tracking-widest uppercase">
                      <Clock className="w-3 h-3" />
                      Pending
                    </div>
                  )}
                </div>

                <h4 className="font-bold text-slate-900 mb-1 line-clamp-1">
                  {school.name}
                </h4>
                <div className="flex items-center gap-2 mb-4">
                  <div className="text-xs font-black text-slate-400 tracking-widest">
                    UDISE: {school.udise}
                  </div>
                  <div className="w-1 h-1 bg-slate-300 rounded-full" />
                  <div className="text-[10px] font-bold text-primary uppercase tracking-wider">
                    {school.type}
                  </div>
                </div>

                {isSubmitted && (
                  <div className="pt-4 border-t border-green-100 mt-auto">
                    <div className="text-[10px] font-black text-green-600 uppercase tracking-widest mb-1">
                      Submitted By
                    </div>
                    <div className="text-sm font-bold text-slate-700">
                      {submission?.teacherName || 'Teacher'}
                    </div>
                    {submittedText && (
                      <div className="text-[10px] font-medium text-slate-500 mt-1">
                        {submittedText}
                      </div>
                    )}
                  </div>
                )}
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
};