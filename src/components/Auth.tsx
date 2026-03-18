import { motion } from 'motion/react';
import { LogIn } from 'lucide-react';

interface AuthProps {
  onLogin: () => void;
}

export default function Auth({ onLogin }: AuthProps) {
  return (
    <div className="flex flex-col items-center justify-center h-screen bg-black text-white p-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center space-y-8"
      >
        <div className="space-y-2">
          <h1 className="text-7xl font-black tracking-tighter italic italic-small">SWING</h1>
          <p className="text-zinc-500 font-medium uppercase tracking-widest text-xs">Visual Pulse & Direct Bridge</p>
        </div>

        <button
          onClick={onLogin}
          className="flex items-center gap-3 bg-white text-black px-8 py-4 rounded-full font-bold hover:bg-zinc-200 transition-colors"
        >
          <LogIn className="w-5 h-5" />
          Connect with Google
        </button>

        <div className="pt-12 grid grid-cols-2 gap-4 text-left max-w-sm">
          <div className="p-4 border border-white/10 rounded-2xl bg-white/5">
            <p className="text-xs font-bold uppercase text-emerald-400 mb-1">Visual Pulse</p>
            <p className="text-xs text-zinc-400">Immersive feed for high-performance visual storytelling.</p>
          </div>
          <div className="p-4 border border-white/10 rounded-2xl bg-white/5">
            <p className="text-xs font-bold uppercase text-indigo-400 mb-1">Direct Bridge</p>
            <p className="text-xs text-zinc-400">Real-time messaging with smart AI integration.</p>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
