import { useState, useEffect } from 'react';
import { doc, getDoc, collection, query, where, orderBy, onSnapshot } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType, auth } from '../firebase';
import { User, signOut } from 'firebase/auth';
import { motion } from 'motion/react';
import { Settings, Grid, Bookmark, Tag, LogOut, MessageCircle } from 'lucide-react';

interface ProfileProps {
  user: User;
}

export default function Profile({ user }: ProfileProps) {
  const [profile, setProfile] = useState<any>(null);
  const [posts, setPosts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const userRef = doc(db, 'users', user.uid);
    const unsubscribeProfile = onSnapshot(userRef, (doc) => {
      if (doc.exists()) setProfile(doc.data());
    });

    const q = query(collection(db, 'posts'), where('authorId', '==', user.uid), orderBy('createdAt', 'desc'));
    const unsubscribePosts = onSnapshot(q, (snapshot) => {
      const postsData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setPosts(postsData);
      setLoading(false);
    });

    return () => {
      unsubscribeProfile();
      unsubscribePosts();
    };
  }, [user.uid]);

  const handleSignOut = () => {
    signOut(auth);
  };

  if (loading) return <div className="animate-pulse h-screen bg-black" />;

  return (
    <div className="space-y-12 pb-20">
      {/* Profile Header */}
      <header className="space-y-8 px-4">
        <div className="flex items-center justify-between">
          <h2 className="text-3xl font-black italic tracking-tighter uppercase">PROFILE</h2>
          <div className="flex items-center gap-4">
            <button className="p-2 bg-white/5 rounded-full border border-white/10 text-zinc-400 hover:text-white transition-colors">
              <Settings className="w-5 h-5" />
            </button>
            <button 
              onClick={handleSignOut}
              className="p-2 bg-red-500/10 rounded-full border border-red-500/20 text-red-400 hover:bg-red-500/20 transition-all"
            >
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="flex items-center gap-8">
          <div className="relative">
            <img
              src={profile?.photoURL || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.uid}`}
              alt={profile?.displayName}
              className="w-24 h-24 rounded-[2.5rem] border-2 border-white/10 p-1 bg-zinc-900"
              referrerPolicy="no-referrer"
            />
            <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-emerald-500 border-4 border-black rounded-full" />
          </div>
          <div className="flex-1 space-y-4">
            <div>
              <h3 className="text-xl font-black tracking-tight">{profile?.displayName}</h3>
              <p className="text-xs text-zinc-500 font-mono uppercase tracking-widest">@swing_creator</p>
            </div>
            <div className="flex items-center gap-8">
              <Stat label="Posts" value={posts.length} />
              <Stat label="Followers" value={profile?.followersCount || 0} />
              <Stat label="Following" value={profile?.followingCount || 0} />
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <p className="text-sm text-zinc-400 leading-relaxed font-medium italic">
            {profile?.bio || "No bio yet. Swing into action and add one!"}
          </p>
          <div className="flex items-center gap-3">
            <button className="flex-1 bg-white text-black py-3 rounded-2xl font-bold text-sm hover:bg-zinc-200 transition-colors">
              Edit Profile
            </button>
            <button className="p-3 bg-white/5 border border-white/10 rounded-2xl text-zinc-400 hover:text-white transition-colors">
              <MessageCircle className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Profile Grid */}
      <div className="space-y-6">
        <div className="flex items-center justify-center gap-12 border-t border-white/5 pt-6">
          <Tab icon={Grid} active />
          <Tab icon={Bookmark} />
          <Tab icon={Tag} />
        </div>

        <div className="grid grid-cols-3 gap-1">
          {posts.map((post) => (
            <motion.div
              key={post.id}
              whileHover={{ scale: 0.98 }}
              className="aspect-square bg-zinc-900 overflow-hidden relative group cursor-pointer"
            >
              <img
                src={post.imageUrl}
                alt={post.caption}
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-4">
                <div className="flex items-center gap-1 text-white font-bold text-xs">
                  <Grid className="w-4 h-4" />
                  {post.likesCount}
                </div>
              </div>
            </motion.div>
          ))}
          {posts.length === 0 && (
            <div className="col-span-3 py-20 text-center space-y-4">
              <p className="text-zinc-600 font-bold uppercase tracking-widest text-xs">No Visual Pulses yet</p>
              <button className="text-emerald-400 font-bold uppercase tracking-widest text-[10px] hover:text-emerald-300 transition-colors">
                Create First Post
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="text-left">
      <p className="text-lg font-black tracking-tighter">{value}</p>
      <p className="text-[10px] text-zinc-600 font-bold uppercase tracking-widest">{label}</p>
    </div>
  );
}

function Tab({ icon: Icon, active = false }: { icon: any; active?: boolean }) {
  return (
    <button className={`p-2 transition-colors ${active ? 'text-white' : 'text-zinc-600 hover:text-zinc-400'}`}>
      <Icon className="w-6 h-6" />
    </button>
  );
}
