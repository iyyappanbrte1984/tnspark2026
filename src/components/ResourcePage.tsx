import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { FileText, Download, ExternalLink, BookOpen, Video, Code } from 'lucide-react';
import { db, collection, onSnapshot, query, orderBy, handleFirestoreError, OperationType } from '../firebase';

export const ResourcePage = () => {
  const [resources, setResources] = useState<any[]>([]);

  const defaultResources = [
    { 
      title: "AI Curriculum Guide (Class 6-9)", 
      type: "PDF", 
      size: "2.4 MB", 
      icon: FileText, 
      category: "Curriculum",
      description: "Complete guide for the TN SPARK AI curriculum for middle school students."
    },
    { 
      title: "Scratch Programming Basics", 
      type: "Video", 
      size: "15 mins", 
      icon: Video, 
      category: "Tutorial",
      description: "Learn the fundamentals of block-based coding with Scratch."
    },
    { 
      title: "Robotics Kit Setup Manual", 
      type: "PDF", 
      size: "5.1 MB", 
      icon: FileText, 
      category: "Hardware",
      description: "Step-by-step instructions for setting up the robotics kits in Hi-Tech labs."
    },
    { 
      title: "Python for Beginners", 
      type: "Link", 
      size: "External", 
      icon: Code, 
      category: "Coding",
      description: "Interactive Python tutorials for students transitioning from block coding."
    },
    { 
      title: "Teacher Training Presentation", 
      type: "PPT", 
      size: "8.2 MB", 
      icon: BookOpen, 
      category: "Training",
      description: "Presentation slides used in the recent teacher empowerment workshops."
    }
  ];

  useEffect(() => {
    const q = query(collection(db, 'resources'), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const dbResources = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        icon: doc.data().type === 'Video' ? Video : doc.data().type === 'Link' ? ExternalLink : FileText,
        size: 'N/A'
      }));
      
      setResources([...dbResources, ...defaultResources]);
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, 'resources');
    });

    return () => unsubscribe();
  }, []);

  return (
    <div className="py-24 px-4 bg-slate-50 min-h-screen">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <h1 className="text-5xl font-bold font-display mb-6">Learning Resources</h1>
          <p className="text-slate-600 max-w-2xl mx-auto text-lg">
            Access curriculum guides, tutorials, and training materials to support your TN SPARK journey.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {resources.map((res, i) => (
            <motion.div 
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="bg-white p-8 rounded-[2rem] border border-slate-100 shadow-sm hover:shadow-xl hover:shadow-primary/5 transition-all group"
            >
              <div className="flex justify-between items-start mb-6">
                <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center text-primary group-hover:scale-110 transition-transform">
                  <res.icon className="w-7 h-7" />
                </div>
                <span className="bg-slate-100 text-slate-500 text-[10px] font-bold uppercase tracking-widest px-3 py-1 rounded-full">
                  {res.type}
                </span>
              </div>
              <div className="mb-2">
                <span className="text-primary text-xs font-bold uppercase tracking-widest">{res.category}</span>
              </div>
              <h3 className="text-xl font-bold font-display mb-3 text-slate-900">{res.title}</h3>
              <p className="text-slate-500 text-sm mb-8 leading-relaxed">
                {res.description}
              </p>
              <div className="flex items-center justify-between pt-6 border-t border-slate-50">
                <span className="text-xs font-medium text-slate-400">{res.size}</span>
                <a 
                  href={res.url || '#'} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 text-primary font-bold text-sm hover:underline"
                >
                  {res.type === 'Link' ? (
                    <><ExternalLink className="w-4 h-4" /> Visit Link</>
                  ) : (
                    <><Download className="w-4 h-4" /> Download</>
                  )}
                </a>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
};
