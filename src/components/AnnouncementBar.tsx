import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Megaphone, ArrowUpRight, Sparkles } from 'lucide-react';
import {
  db,
  collection,
  onSnapshot,
  query,
  orderBy,
  handleFirestoreError,
  OperationType,
} from '../firebase';

type AnnouncementItem = {
  id?: string;
  text: string;
  isNew: boolean;
};

export const AnnouncementBar = () => {
  const [announcements, setAnnouncements] = useState<AnnouncementItem[]>([]);

  const defaultAnnouncements: AnnouncementItem[] = [
    {
      text: 'New !!!!..Click here for SPARKCHAMP Project submissions. - Register now!',
      isNew: false,
    },
    {
      text: 'New !!!!..Click here for SPARKCHAMP Project submissions..',
      isNew: false,
    },
    {
      text: 'New !!!!..Click here for SPARKCHAMP Project submissions.',
      isNew: true,
    },
  ];

  useEffect(() => {
    const q = query(
      collection(db, 'announcements'),
      orderBy('createdAt', 'desc')
    );

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const dbAnnouncements: AnnouncementItem[] = snapshot.docs.map((doc) => {
          const data = doc.data() as any;
          return {
            id: doc.id,
            text: data.title ?? '',      // use title from Firestore
            isNew: data.isNew ?? true,   // if missing, treat as new
          };
        });

        // If there are Firestore announcements, use them; otherwise fall back
        if (dbAnnouncements.length > 0) {
          setAnnouncements(dbAnnouncements);
        } else {
          setAnnouncements(defaultAnnouncements);
        }
      },
      (error) => {
        // On error, keep defaults and log nicely
        handleFirestoreError(error, OperationType.GET, 'announcements');
        setAnnouncements(defaultAnnouncements);
      }
    );

    return () => unsubscribe();
  }, []);

  const itemsToShow =
    announcements.length > 0 ? announcements : defaultAnnouncements;

  return (
    <div className="bg-white border-y border-slate-100 py-12 overflow-hidden relative group">
      <div className="max-w-7xl mx-auto px-6 flex flex-col lg:flex-row gap-10 items-start lg:items-center">
        {/* Header Section */}
        <div className="flex flex-col gap-3 min-w-[240px]">
          <div className="relative">
            <div className="flex items-center gap-2 bg-primary text-white px-4 py-2 rounded-full text-xs font-black tracking-widest w-fit shadow-xl shadow-primary/30">
              <Megaphone className="w-4 h-4" />
              <span>ANNOUNCEMENTS</span>
            </div>
            {/* Blinking Dot */}
            <span className="absolute -top-1 -right-1 flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75" />
              <span className="relative inline-flex rounded-full h-3 w-3 bg-primary" />
            </span>
          </div>
          <h3 className="text-2xl font-bold font-display text-slate-900 flex items-center gap-2">
            Latest Updates
            <Sparkles className="w-5 h-5 text-yellow-500 animate-pulse" />
          </h3>
          <p className="text-sm text-slate-400 font-medium">
            Real-time news from TN SPARK
          </p>
        </div>

        {/* Vertical Scrolling Container */}
        <div className="flex-1 h-[240px] overflow-hidden relative w-full rounded-3xl bg-slate-50/50 p-2">
          <motion.div
            animate={{ y: [0, -420] }}
            transition={{
              duration: 25,
              repeat: Infinity,
              ease: 'linear',
            }}
            className="flex flex-col gap-3"
          >
            {/* First set of announcements */}
            {itemsToShow.map((item, i) => (
              <div
                key={item.id ?? i}
                className="bg-white border border-slate-100 p-5 rounded-2xl flex items-center justify-between group/item hover:border-primary/30 hover:shadow-lg hover:shadow-primary/5 transition-all cursor-pointer relative overflow-hidden"
              >
                {item.isNew && (
                  <div className="absolute top-0 left-0 w-1 h-full bg-primary animate-pulse" />
                )}
                <div className="flex items-center gap-4">
                  <div
                    className={`w-2.5 h-2.5 rounded-full ${
                      item.isNew
                        ? 'bg-primary animate-pulse'
                        : 'bg-slate-300'
                    } group-hover/item:scale-125 transition-transform`}
                  />
                  <div className="flex flex-col gap-0.5">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-slate-800 group-hover/item:text-primary transition-colors">
                        {item.text}
                      </span>
                      {item.isNew && (
                        <span className="bg-primary/10 text-primary text-[10px] font-black px-2 py-0.5 rounded-md animate-bounce">
                          NEW
                        </span>
                      )}
                    </div>
                  </div>
                </div>
                <ArrowUpRight className="w-5 h-5 text-slate-300 group-hover/item:text-primary transition-all group-hover/item:translate-x-1 group-hover/item:-translate-y-1" />
              </div>
            ))}

            {/* Duplicate for seamless loop */}
            {itemsToShow.map((item, i) => (
              <div
                key={`dup-${item.id ?? i}`}
                className="bg-white border border-slate-100 p-5 rounded-2xl flex items-center justify-between group/item hover:border-primary/30 hover:shadow-lg hover:shadow-primary/5 transition-all cursor-pointer relative overflow-hidden"
              >
                {item.isNew && (
                  <div className="absolute top-0 left-0 w-1 h-full bg-primary animate-pulse" />
                )}
                <div className="flex items-center gap-4">
                  <div
                    className={`w-2.5 h-2.5 rounded-full ${
                      item.isNew
                        ? 'bg-primary animate-pulse'
                        : 'bg-slate-300'
                    } group-hover/item:scale-125 transition-transform`}
                  />
                  <div className="flex flex-col gap-0.5">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-slate-800 group-hover/item:text-primary transition-colors">
                        {item.text}
                      </span>
                      {item.isNew && (
                        <span className="bg-primary/10 text-primary text-[10px] font-black px-2 py-0.5 rounded-md animate-bounce">
                          NEW
                        </span>
                      )}
                    </div>
                  </div>
                </div>
                <ArrowUpRight className="w-5 h-5 text-slate-300 group-hover/item:text-primary transition-all group-hover/item:translate-x-1 group-hover/item:-translate-y-1" />
              </div>
            ))}
          </motion.div>

          {/* Gradient Overlays for smooth fade */}
          <div className="absolute top-0 left-0 right-0 h-12 bg-gradient-to-b from-white to-transparent pointer-events-none z-10" />
          <div className="absolute bottom-0 left-0 right-0 h-12 bg-gradient-to-t from-white to-transparent pointer-events-none z-10" />
        </div>
      </div>
    </div>
  );
};