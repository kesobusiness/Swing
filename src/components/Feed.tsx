import { useState, useEffect } from 'react';
import { collection, onSnapshot, query, orderBy, limit, doc, updateDoc, increment } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { User } from 'firebase/auth';
import { motion, AnimatePresence } from 'motion/react';
import { Heart, MessageCircle, Share2, MoreHorizontal } from 'lucide-react';

interface FeedProps {
  user: User;
}

interface Post {
  id: string;
  authorId: string;
  authorName: string;
  authorPhoto: string;
  imageUrl: string;
  caption: string;
  likesCount: number;
  createdAt: any;
}

export default function Feed({ user }: FeedProps) {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const q = query(collection(db, 'posts'), orderBy('createdAt', 'desc'), limit(20));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const postsData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Post));
      setPosts(postsData);
      setLoading(false);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'posts');
    });
    return () => unsubscribe();
  }, []);

  const handleLike = async (postId: string) => {
    const postRef = doc(db, 'posts', postId);
    try {
      await updateDoc(postRef, {
        likesCount: increment(1)
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `posts/${postId}`);
    }
  };

  if (loading) {
    return (
      <div className="space-y-8">
        {[1, 2, 3].map((i) => (
          <div key={i} className="animate-pulse space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-zinc-800 rounded-full" />
              <div className="w-32 h-4 bg-zinc-800 rounded" />
            </div>
            <div className="aspect-square bg-zinc-900 rounded-3xl" />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-12 pb-12">
      {posts.map((post) => (
        <PostCard key={post.id} post={post} onLike={() => handleLike(post.id)} />
      ))}
      {posts.length === 0 && (
        <div className="text-center py-20 space-y-4">
          <p className="text-zinc-500 font-medium">No posts in your feed yet.</p>
          <button className="text-emerald-400 font-bold uppercase tracking-widest text-xs hover:text-emerald-300 transition-colors">
            Explore Creators
          </button>
        </div>
      )}
    </div>
  );
}

function PostCard({ post, onLike }: { post: Post; onLike: () => void }) {
  const [showHeart, setShowHeart] = useState(false);
  const [lastTap, setLastTap] = useState(0);

  const handleDoubleTap = () => {
    const now = Date.now();
    if (now - lastTap < 300) {
      onLike();
      setShowHeart(true);
      setTimeout(() => setShowHeart(false), 800);
    }
    setLastTap(now);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-4"
    >
      {/* Post Header */}
      <div className="flex items-center justify-between px-2">
        <div className="flex items-center gap-3">
          <img
            src={post.authorPhoto || `https://api.dicebear.com/7.x/avataaars/svg?seed=${post.authorId}`}
            alt={post.authorName}
            className="w-10 h-10 rounded-full border border-white/10"
            referrerPolicy="no-referrer"
          />
          <div>
            <p className="font-bold text-sm tracking-tight">{post.authorName}</p>
            <p className="text-[10px] text-zinc-500 font-mono uppercase tracking-widest">
              {post.createdAt?.toDate?.()?.toLocaleDateString() || 'Just now'}
            </p>
          </div>
        </div>
        <button className="text-zinc-500 hover:text-white transition-colors">
          <MoreHorizontal className="w-5 h-5" />
        </button>
      </div>

      {/* Post Image */}
      <div 
        className="relative aspect-square rounded-[2.5rem] overflow-hidden bg-zinc-900 border border-white/5 cursor-pointer"
        onClick={handleDoubleTap}
      >
        <img
          src={post.imageUrl}
          alt={post.caption}
          className="w-full h-full object-cover"
          referrerPolicy="no-referrer"
        />
        <AnimatePresence>
          {showHeart && (
            <motion.div
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1.5, opacity: 1 }}
              exit={{ scale: 0, opacity: 0 }}
              className="absolute inset-0 flex items-center justify-center pointer-events-none"
            >
              <Heart className="w-24 h-24 text-white fill-white drop-shadow-2xl" />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Post Actions */}
      <div className="px-4 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-6">
            <button 
              onClick={onLike}
              className="flex items-center gap-2 group"
            >
              <Heart className="w-7 h-7 text-zinc-400 group-hover:text-red-500 transition-colors" />
              <span className="text-sm font-bold font-mono tracking-tighter">{post.likesCount}</span>
            </button>
            <button className="flex items-center gap-2 group">
              <MessageCircle className="w-7 h-7 text-zinc-400 group-hover:text-white transition-colors" />
            </button>
            <button className="flex items-center gap-2 group">
              <Share2 className="w-7 h-7 text-zinc-400 group-hover:text-white transition-colors" />
            </button>
          </div>
        </div>

        {post.caption && (
          <p className="text-sm leading-relaxed text-zinc-300">
            <span className="font-bold text-white mr-2">{post.authorName}</span>
            {post.caption}
          </p>
        )}
      </div>
    </motion.div>
  );
}
