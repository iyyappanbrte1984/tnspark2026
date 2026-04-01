import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  LayoutDashboard,
  Megaphone,
  Star,
  BookOpen,
  Settings,
  LogOut,
  Plus,
  Trash2,
  Edit3,
  CheckCircle2,
  X,
  Upload,
  User,
  School,
  GraduationCap,
  Quote,
  Link,
  FileText,
  AlertCircle,
} from 'lucide-react';
import { TNSparkLogo } from './TNSparkLogo';
import {
  db,
  collection,
  addDoc,
  serverTimestamp,
  handleFirestoreError,
  OperationType,
} from '../firebase';
import { createNotification } from '../services/notificationService';

type AdminPortalProps = {
  onLogout: () => void;
};

export const AdminPortal = ({ onLogout }: AdminPortalProps) => {
  const [activeTab, setActiveTab] = useState<
    'overview' | 'announcements' | 'testimonials' | 'resources' | 'reports'
  >('overview');
  const [showSuccess, setShowSuccess] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isAnnouncementModalOpen, setIsAnnouncementModalOpen] = useState(false);
  const [isResourceModalOpen, setIsResourceModalOpen] = useState(false);

  // Testimonial Form State
  const [testimonialForm, setTestimonialForm] = useState({
    studentName: '',
    schoolName: '',
    studentClass: '',
    quote: '',
    image: null as string | null,
  });

  // Announcement Form State
  const [announcementForm, setAnnouncementForm] = useState({
    title: '',
    content: '',
    priority: 'Medium',
    link: '',
  });

  // Resource Form State
  const [resourceForm, setResourceForm] = useState({
    title: '',
    category: 'Curriculum',
    type: 'PDF',
    description: '',
    url: '',
  });

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleAction = () => {
    if (activeTab === 'testimonials') {
      setIsModalOpen(true);
    } else if (activeTab === 'announcements') {
      setIsAnnouncementModalOpen(true);
    } else if (activeTab === 'resources') {
      setIsResourceModalOpen(true);
    } else {
      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 3000);
    }
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setTestimonialForm((prev) => ({
          ...prev,
          image: reader.result as string,
        }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handlePostTestimonial = (e: React.FormEvent) => {
    e.preventDefault();
    console.log('Posting Testimonial:', testimonialForm);
    setIsModalOpen(false);
    setShowSuccess(true);
    setTestimonialForm({
      studentName: '',
      schoolName: '',
      studentClass: '',
      quote: '',
      image: null,
    });
    setTimeout(() => setShowSuccess(false), 3000);
  };

  const handlePostAnnouncement = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      await createNotification(
        announcementForm.title,
        `${announcementForm.content}\n\nLink: ${announcementForm.link || ''}`,
        announcementForm.priority === 'High' ? 'warning' : 'info',
        ['admin', 'teacher', 'student']
      );

      // Optional: also write to an "announcements" collection for homepage use
      // await addDoc(collection(db, 'announcements'), {
      //   title: announcementForm.title,
      //   content: announcementForm.content,
      //   priority: announcementForm.priority,
      //   link: announcementForm.link || null,
      //   createdAt: serverTimestamp(),
      // });

      setAnnouncementForm({
        title: '',
        content: '',
        priority: 'Medium',
        link: '',
      });
      setIsAnnouncementModalOpen(false);
      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 3000);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'notifications');
    }
  };

  const handlePostResource = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await addDoc(collection(db, 'resources'), {
        ...resourceForm,
        createdAt: serverTimestamp(),
      });

      await createNotification(
        'New Resource Added',
        `A new resource "${resourceForm.title}" has been added to the repository.`,
        'info',
        ['teacher', 'student']
      );

      setIsResourceModalOpen(false);
      setShowSuccess(true);
      setResourceForm({
        title: '',
        category: 'Curriculum',
        type: 'PDF',
        description: '',
        url: '',
      });
      setTimeout(() => setShowSuccess(false), 3000);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'resources');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Sidebar */}
      <div className="w-72 bg-white border-r border-slate-200 flex flex-col">
        <div className="p-8 border-b border-slate-100">
          <div className="flex items-center gap-3 mb-2">
            <TNSparkLogo className="w-8 h-8" />
            <span className="font-black font-display text-slate-900 tracking-tight">
              ADMIN PORTAL
            </span>
          </div>
          <div className="text-[10px] font-bold text-primary uppercase tracking-[0.2em]">
            TN SPARK KADAYAMPATTI
          </div>
        </div>

        <nav className="flex-1 p-4 space-y-2">
          {[
            { id: 'overview', icon: LayoutDashboard, label: 'Overview' },
            { id: 'announcements', icon: Megaphone, label: 'Announcements' },
            { id: 'testimonials', icon: Star, label: 'Testimonials' },
            { id: 'resources', icon: BookOpen, label: 'Resources' },
            { id: 'reports', icon: FileText, label: 'Reports' },
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id as any)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-bold transition-all ${
                activeTab === item.id
                  ? 'bg-primary text-white shadow-lg shadow-primary/20'
                  : 'text-slate-500 hover:bg-slate-50 hover:text-primary'
              }`}
            >
              <item.icon className="w-5 h-5" />
              {item.label}
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-slate-100">
          <button
            onClick={onLogout}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl font-bold text-red-500 hover:bg-red-50 transition-all"
          >
            <LogOut className="w-5 h-5" />
            Logout
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 p-12 overflow-y-auto">
        <div className="max-w-5xl mx-auto">
          <div className="flex justify-between items-end mb-12">
            <div>
              <h1 className="text-4xl font-bold font-display text-slate-900 capitalize">
                {activeTab}
              </h1>
              <p className="text-slate-500 mt-2">
                Manage your portal content and system settings.
              </p>
            </div>
            {activeTab !== 'overview' && activeTab !== 'reports' && (
              <button
                onClick={handleAction}
                className="bg-primary text-white px-6 py-3 rounded-xl font-bold flex items-center gap-2 shadow-lg shadow-primary/20 hover:scale-105 transition-all"
              >
                <Plus className="w-5 h-5" />
                Post New {activeTab.slice(0, -1)}
              </button>
            )}
          </div>

          {showSuccess && (
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-green-500 text-white p-4 rounded-xl mb-8 flex items-center gap-3 font-bold shadow-lg shadow-green-500/20"
            >
              <CheckCircle2 className="w-5 h-5" />
              Content posted successfully!
            </motion.div>
          )}

          {activeTab === 'overview' && (
            <div className="grid grid-cols-3 gap-8">
              {[
                { label: 'Total Students', value: '2,450', color: 'bg-blue-500' },
                { label: 'Active Schools', value: '118', color: 'bg-purple-500' },
                { label: 'Resources Posted', value: '42', color: 'bg-orange-500' },
              ].map((stat, i) => (
                <div
                  key={i}
                  className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm"
                >
                  <div className="text-slate-400 text-xs font-bold uppercase tracking-widest mb-2">
                    {stat.label}
                  </div>
                  <div className="text-4xl font-bold font-display text-slate-900">
                    {stat.value}
                  </div>
                  <div className={`h-1 w-12 ${stat.color} mt-4 rounded-full`}></div>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'reports' && (
            <div className="space-y-8 animate-in fade-in duration-500">
              <div className="grid grid-cols-3 gap-8">
                {[
                  { label: 'Emails Sent to Salem', value: '84', color: 'bg-green-500' },
                  { label: 'PDFs Generated', value: '312', color: 'bg-blue-500' },
                  { label: 'Projects Completed', value: '156', color: 'bg-primary' },
                ].map((stat, i) => (
                  <div
                    key={i}
                    className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm"
                  >
                    <div className="text-slate-400 text-[10px] font-black uppercase tracking-[0.2em] mb-2">
                      {stat.label}
                    </div>
                    <div className="text-4xl font-black font-display text-slate-900">
                      {stat.value}
                    </div>
                    <div className={`h-1.5 w-12 ${stat.color} mt-4 rounded-full`}></div>
                  </div>
                ))}
              </div>

              <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm overflow-hidden">
                <div className="p-8 border-b border-slate-50 flex justify-between items-center">
                  <h3 className="font-black font-display text-slate-900 uppercase tracking-tight">
                    Recent Submissions
                  </h3>
                  <button className="text-primary text-xs font-bold uppercase tracking-widest hover:underline">
                    Export CSV
                  </button>
                </div>
                <table className="w-full text-left">
                  <thead className="bg-slate-50 border-b border-slate-100">
                    <tr>
                      <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">
                        UDISE Code
                      </th>
                      <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">
                        School Name
                      </th>
                      <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">
                        Status
                      </th>
                      <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">
                        Last Activity
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    {[
                      {
                        udise: '33080100101',
                        school: 'GHSS Kadayampatti',
                        status: 'Email Sent',
                        date: '2 mins ago',
                      },
                      {
                        udise: '33080100105',
                        school: 'GHS Kanjeri',
                        status: 'ZIP Generated',
                        date: '1 hour ago',
                      },
                      {
                        udise: '33080100203',
                        school: 'PUMS Danishpet',
                        status: 'PDFs Ready',
                        date: '3 hours ago',
                      },
                      {
                        udise: '33080100412',
                        school: 'GHSS Deevattipatti',
                        status: 'Email Sent',
                        date: '5 hours ago',
                      },
                      {
                        udise: '33080100501',
                        school: 'GHS Pannapatti',
                        status: 'In Progress',
                        date: '1 day ago',
                      },
                    ].map((row, i) => (
                      <tr
                        key={i}
                        className="hover:bg-slate-50/50 transition-colors"
                      >
                        <td className="px-8 py-6 font-mono text-xs font-bold text-slate-900">
                          {row.udise}
                        </td>
                        <td className="px-8 py-6 font-bold text-slate-700">
                          {row.school}
                        </td>
                        <td className="px-8 py-6">
                          <span
                            className={`text-[9px] font-black uppercase tracking-widest px-3 py-1 rounded-full ${
                              row.status === 'Email Sent'
                                ? 'bg-green-100 text-green-600'
                                : row.status === 'ZIP Generated'
                                ? 'bg-blue-100 text-blue-600'
                                : 'bg-slate-100 text-slate-500'
                            }`}
                          >
                            {row.status}
                          </span>
                        </td>
                        <td className="px-8 py-6 text-right text-xs font-bold text-slate-400">
                          {row.date}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab !== 'overview' && activeTab !== 'reports' && (
            <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm overflow-hidden">
              <table className="w-full text-left">
                <thead className="bg-slate-50 border-b border-slate-100">
                  <tr>
                    <th className="px-8 py-5 text-xs font-bold text-slate-400 uppercase tracking-widest">
                      Title / Name
                    </th>
                    <th className="px-8 py-5 text-xs font-bold text-slate-400 uppercase tracking-widest">
                      Date Posted
                    </th>
                    <th className="px-8 py-5 text-xs font-bold text-slate-400 uppercase tracking-widest">
                      Status
                    </th>
                    <th className="px-8 py-5 text-xs font-bold text-slate-400 uppercase tracking-widest text-right">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {[1, 2, 3, 4, 5].map((i) => (
                    <tr
                      key={i}
                      className="hover:bg-slate-50/50 transition-colors"
                    >
                      <td className="px-8 py-6">
                        <div className="font-bold text-slate-900">
                          Sample {activeTab.slice(0, -1)} {i}
                        </div>
                        <div className="text-xs text-slate-400">
                          Brief description or snippet goes here...
                        </div>
                      </td>
                      <td className="px-8 py-6 text-sm text-slate-500 font-medium">
                        Oct {10 + i}, 2026
                      </td>
                      <td className="px-8 py-6">
                        <span className="bg-green-100 text-green-600 text-[10px] font-bold uppercase tracking-widest px-3 py-1 rounded-full">
                          Published
                        </span>
                      </td>
                      <td className="px-8 py-6 text-right">
                        <div className="flex justify-end gap-2">
                          <button className="p-2 text-slate-400 hover:text-primary transition-colors">
                            <Edit3 className="w-4 h-4" />
                          </button>
                          <button className="p-2 text-slate-400 hover:text-red-500 transition-colors">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Testimonial Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="bg-white w-full max-w-2xl rounded-[2.5rem] shadow-2xl overflow-hidden"
            >
              <div className="p-8 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                <div>
                  <h2 className="text-2xl font-bold font-display text-slate-900">
                    Post New Testimonial
                  </h2>
                  <p className="text-slate-500 text-sm">
                    Share a student's success story with the community.
                  </p>
                </div>
                <button
                  onClick={() => setIsModalOpen(false)}
                  className="p-2 hover:bg-white rounded-full transition-colors text-slate-400 hover:text-slate-600 shadow-sm"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              <form
                onSubmit={handlePostTestimonial}
                className="p-8 space-y-6"
              >
                <div className="grid grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-slate-700 ml-1 flex items-center gap-2">
                      <User className="w-4 h-4 text-primary" />
                      Student Name
                    </label>
                    <input
                      type="text"
                      required
                      value={testimonialForm.studentName}
                      onChange={(e) =>
                        setTestimonialForm((prev) => ({
                          ...prev,
                          studentName: e.target.value,
                        }))
                      }
                      className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-3.5 focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all"
                      placeholder="e.g. Rahul Kumar"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-slate-700 ml-1 flex items-center gap-2">
                      <GraduationCap className="w-4 h-4 text-primary" />
                      Class
                    </label>
                    <input
                      type="text"
                      required
                      value={testimonialForm.studentClass}
                      onChange={(e) =>
                        setTestimonialForm((prev) => ({
                          ...prev,
                          studentClass: e.target.value,
                        }))
                      }
                      className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-3.5 focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all"
                      placeholder="e.g. Class 9-B"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-700 ml-1 flex items-center gap-2">
                    <School className="w-4 h-4 text-primary" />
                    School Name
                  </label>
                  <input
                    type="text"
                    required
                    value={testimonialForm.schoolName}
                    onChange={(e) =>
                      setTestimonialForm((prev) => ({
                        ...prev,
                        schoolName: e.target.value,
                      }))
                    }
                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-3.5 focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all"
                    placeholder="e.g. Govt Higher Secondary School, Kadayampatti"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-700 ml-1 flex items-center gap-2">
                    <Quote className="w-4 h-4 text-primary" />
                    Student Quote
                  </label>
                  <textarea
                    required
                    rows={4}
                    value={testimonialForm.quote}
                    onChange={(e) =>
                      setTestimonialForm((prev) => ({
                        ...prev,
                        quote: e.target.value,
                      }))
                    }
                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-3.5 focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all resize-none"
                    placeholder="What did the student say about their experience?"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-700 ml-1 flex items-center gap-2">
                    <Upload className="w-4 h-4 text-primary" />
                    Student Image
                  </label>
                  <div
                    onClick={() => fileInputRef.current?.click()}
                    className="w-full h-32 border-2 border-dashed border-slate-200 rounded-2xl flex flex-col items-center justify-center cursor-pointer hover:bg-slate-50 hover:border-primary transition-all group overflow-hidden relative"
                  >
                    {testimonialForm.image ? (
                      <img
                        src={testimonialForm.image}
                        alt="Preview"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <>
                        <Upload className="w-8 h-8 text-slate-300 group-hover:text-primary transition-colors mb-2" />
                        <span className="text-xs font-bold text-slate-400 group-hover:text-primary">
                          Click to upload photo
                        </span>
                      </>
                    )}
                    <input
                      type="file"
                      ref={fileInputRef}
                      onChange={handleImageChange}
                      className="hidden"
                      accept="image/*"
                    />
                  </div>
                </div>

                <div className="pt-4 flex gap-4">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="flex-1 px-8 py-4 rounded-2xl font-bold text-slate-500 hover:bg-slate-50 transition-all"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-[2] bg-primary text-white font-bold py-4 rounded-2xl hover:bg-primary/90 transition-all shadow-xl shadow-primary/20 flex items-center justify-center gap-2"
                  >
                    Post Testimonial
                    <CheckCircle2 className="w-5 h-5" />
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Announcement Modal */}
      <AnimatePresence>
        {isAnnouncementModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="bg-white w-full max-w-2xl rounded-[2.5rem] shadow-2xl overflow-hidden"
            >
              <div className="p-8 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                <div>
                  <h2 className="text-2xl font-bold font-display text-slate-900">
                    Post New Announcement
                  </h2>
                  <p className="text-slate-500 text-sm">
                    Broadcast important updates to the community.
                  </p>
                </div>
                <button
                  onClick={() => setIsAnnouncementModalOpen(false)}
                  className="p-2 hover:bg-white rounded-full transition-colors text-slate-400 hover:text-slate-600 shadow-sm"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              <form
                onSubmit={handlePostAnnouncement}
                className="p-8 space-y-6"
              >
                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-700 ml-1 flex items-center gap-2">
                    <Megaphone className="w-4 h-4 text-primary" />
                    Announcement Title
                  </label>
                  <input
                    type="text"
                    required
                    value={announcementForm.title}
                    onChange={(e) =>
                      setAnnouncementForm((prev) => ({
                        ...prev,
                        title: e.target.value,
                      }))
                    }
                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-3.5 focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all"
                    placeholder="e.g. New AI Curriculum Launch"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-700 ml-1 flex items-center gap-2">
                    <FileText className="w-4 h-4 text-primary" />
                    Content / Message
                  </label>
                  <textarea
                    required
                    rows={4}
                    value={announcementForm.content}
                    onChange={(e) =>
                      setAnnouncementForm((prev) => ({
                        ...prev,
                        content: e.target.value,
                      }))
                    }
                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-3.5 focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all resize-none"
                    placeholder="Describe the announcement in detail..."
                  />
                </div>

                <div className="grid grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-slate-700 ml-1 flex items-center gap-2">
                      <AlertCircle className="w-4 h-4 text-primary" />
                      Priority Level
                    </label>
                    <select
                      value={announcementForm.priority}
                      onChange={(e) =>
                        setAnnouncementForm((prev) => ({
                          ...prev,
                          priority: e.target.value,
                        }))
                      }
                      className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-3.5 focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all appearance-none"
                    >
                      <option value="Low">Low</option>
                      <option value="Medium">Medium</option>
                      <option value="High">High</option>
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-slate-700 ml-1 flex items-center gap-2">
                      <Link className="w-4 h-4 text-primary" />
                      Action Link (Optional)
                    </label>
                    <input
                      type="url"
                      value={announcementForm.link}
                      onChange={(e) =>
                        setAnnouncementForm((prev) => ({
                          ...prev,
                          link: e.target.value,
                        }))
                      }
                      className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-3.5 focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all"
                      placeholder="https://..."
                    />
                  </div>
                </div>

                <div className="pt-4 flex gap-4">
                  <button
                    type="button"
                    onClick={() => setIsAnnouncementModalOpen(false)}
                    className="flex-1 px-8 py-4 rounded-2xl font-bold text-slate-500 hover:bg-slate-50 transition-all"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-[2] bg-primary text-white font-bold py-4 rounded-2xl hover:bg-primary/90 transition-all shadow-xl shadow-primary/20 flex items-center justify-center gap-2"
                  >
                    Post Announcement
                    <CheckCircle2 className="w-5 h-5" />
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Resource Modal */}
      <AnimatePresence>
        {isResourceModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="bg-white w-full max-w-2xl rounded-[2.5rem] shadow-2xl overflow-hidden"
            >
              <div className="p-8 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                <div>
                  <h2 className="text-2xl font-bold font-display text-slate-900">
                    Post New Resource
                  </h2>
                  <p className="text-slate-500 text-sm">
                    Add new learning materials to the repository.
                  </p>
                </div>
                <button
                  onClick={() => setIsResourceModalOpen(false)}
                  className="p-2 hover:bg-white rounded-full transition-colors text-slate-400 hover:text-slate-600 shadow-sm"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              <form
                onSubmit={handlePostResource}
                className="p-8 space-y-6"
              >
                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-700 ml-1 flex items-center gap-2">
                    <BookOpen className="w-4 h-4 text-primary" />
                    Resource Title
                  </label>
                  <input
                    type="text"
                    required
                    value={resourceForm.title}
                    onChange={(e) =>
                      setResourceForm((prev) => ({
                        ...prev,
                        title: e.target.value,
                      }))
                    }
                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-3.5 focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all"
                    placeholder="e.g. Intro to Python Programming"
                  />
                </div>

                <div className="grid grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-slate-700 ml-1 flex items-center gap-2">
                      <Settings className="w-4 h-4 text-primary" />
                      Category
                    </label>
                    <select
                      value={resourceForm.category}
                      onChange={(e) =>
                        setResourceForm((prev) => ({
                          ...prev,
                          category: e.target.value,
                        }))
                      }
                      className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-3.5 focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all appearance-none"
                    >
                      <option value="Curriculum">Curriculum</option>
                      <option value="Tutorial">Tutorial</option>
                      <option value="Hardware">Hardware</option>
                      <option value="Coding">Coding</option>
                      <option value="Training">Training</option>
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-slate-700 ml-1 flex items-center gap-2">
                      <FileText className="w-4 h-4 text-primary" />
                      Resource Type
                    </label>
                    <select
                      value={resourceForm.type}
                      onChange={(e) =>
                        setResourceForm((prev) => ({
                          ...prev,
                          type: e.target.value,
                        }))
                      }
                      className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-3.5 focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all appearance-none"
                    >
                      <option value="PDF">PDF Document</option>
                      <option value="Video">Video Tutorial</option>
                      <option value="Link">External Link</option>
                      <option value="PPT">Presentation</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-700 ml-1 flex items-center gap-2">
                    <Quote className="w-4 h-4 text-primary" />
                    Description
                  </label>
                  <textarea
                    required
                    rows={3}
                    value={resourceForm.description}
                    onChange={(e) =>
                      setResourceForm((prev) => ({
                        ...prev,
                        description: e.target.value,
                      }))
                    }
                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-3.5 focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all resize-none"
                    placeholder="Briefly describe what this resource covers..."
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-700 ml-1 flex items-center gap-2">
                    <Link className="w-4 h-4 text-primary" />
                    Resource URL / Link
                  </label>
                  <input
                    type="url"
                    required
                    value={resourceForm.url}
                    onChange={(e) =>
                      setResourceForm((prev) => ({
                        ...prev,
                        url: e.target.value,
                      }))
                    }
                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-3.5 focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all"
                    placeholder="https://..."
                  />
                </div>

                <div className="pt-4 flex gap-4">
                  <button
                    type="button"
                    onClick={() => setIsResourceModalOpen(false)}
                    className="flex-1 px-8 py-4 rounded-2xl font-bold text-slate-500 hover:bg-slate-50 transition-all"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-[2] bg-primary text-white font-bold py-4 rounded-2xl hover:bg-primary/90 transition-all shadow-xl shadow-primary/20 flex items-center justify-center gap-2"
                  >
                    Post Resource
                    <CheckCircle2 className="w-5 h-5" />
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};