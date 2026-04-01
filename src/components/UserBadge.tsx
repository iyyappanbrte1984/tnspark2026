// src/components/UserBadge.tsx
import React, { useEffect, useState } from 'react';
import { auth, db } from '../firebase';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { LogOut, User as UserIcon } from 'lucide-react';

type UserBadgeProps = {
  onLogout: () => void;
};

export const UserBadge: React.FC<UserBadgeProps> = ({ onLogout }) => {
  const [name, setName] = useState<string | null>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const user = auth.currentUser;
    if (!user) return;

    const load = async () => {
      const q = query(collection(db, 'users'), where('uid', '==', user.uid));
      const snap = await getDocs(q);
      if (!snap.empty) {
        const data = snap.docs[0].data() as { name?: string };
        if (data.name) setName(data.name);
      }
    };

    load();
  }, []);

  if (!name) return null;

  return (
    <div className="relative">
      {/* button with name */}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-2 text-sm font-semibold text-slate-800 hover:text-primary"
      >
        <span className="px-3 py-1 rounded-full bg-slate-100">
          Hi, {name}
        </span>
      </button>

      {/* dropdown */}
      {open && (
        <div className="absolute right-0 mt-2 w-40 bg-white shadow-lg rounded-xl border border-slate-100 py-2 z-50">
          <button
            type="button"
            className="w-full flex items-center gap-2 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50"
          >
            <UserIcon className="w-4 h-4" />
            Profile
          </button>
          <button
            type="button"
            onClick={onLogout}
            className="w-full flex items-center gap-2 px-4 py-2 text-sm text-red-600 hover:bg-red-50"
          >
            <LogOut className="w-4 h-4" />
            Logout
          </button>
        </div>
      )}
    </div>
  );
};