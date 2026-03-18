/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { onAuthStateChanged, User, signInWithPopup, signOut } from 'firebase/auth';
import { auth, googleProvider, db, handleFirestoreError, OperationType } from './firebase';
import { doc, getDoc, setDoc, collection, onSnapshot, query, orderBy, limit } from 'firebase/firestore';
import { motion, AnimatePresence } from 'motion/react';
import { Layout, Feed, Messenger, Profile, Auth } from './components';
import { LucideIcon, Home, MessageSquare, User as UserIcon, LogOut, PlusSquare } from 'lucide-react';

export type View = 'feed' | 'messenger' | 'profile';

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [currentView, setCurrentView] = useState<View>('feed');
  const [isAuthReady, setIsAuthReady] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      if (currentUser) {
        // Ensure user document exists
        const userRef = doc(db, 'users', currentUser.uid);
        try {
          const userDoc = await getDoc(userRef);
          if (!userDoc.exists()) {
            await setDoc(userRef, {
              uid: currentUser.uid,
              displayName: currentUser.displayName || 'User',
              photoURL: currentUser.photoURL || '',
              bio: '',
              followersCount: 0,
              followingCount: 0,
              role: 'user'
            });
          }
        } catch (error) {
          handleFirestoreError(error, OperationType.WRITE, `users/${currentUser.uid}`);
        }
      }
      setUser(currentUser);
      setLoading(false);
      setIsAuthReady(true);
    });
    return () => unsubscribe();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-black text-white">
        <motion.div
          animate={{ scale: [1, 1.2, 1] }}
          transition={{ repeat: Infinity, duration: 1.5 }}
          className="text-4xl font-bold tracking-tighter italic"
        >
          SWING
        </motion.div>
      </div>
    );
  }

  if (!user) {
    return <Auth onLogin={() => signInWithPopup(auth, googleProvider)} />;
  }

  return (
    <div className="min-h-screen bg-black text-white selection:bg-emerald-500/30">
      <Layout 
        currentView={currentView} 
        setView={setCurrentView}
        user={user}
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={currentView}
            initial={{ opacity: 0, x: currentView === 'messenger' ? 50 : -50 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: currentView === 'messenger' ? -50 : 50 }}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            className="w-full max-w-2xl mx-auto pt-4 pb-24 px-4"
          >
            {currentView === 'feed' && <Feed user={user} />}
            {currentView === 'messenger' && <Messenger user={user} />}
            {currentView === 'profile' && <Profile user={user} />}
          </motion.div>
        </AnimatePresence>
      </Layout>
    </div>
  );
}
