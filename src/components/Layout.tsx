import { ReactNode } from 'react';
import { motion } from 'motion/react';
import { Home, MessageSquare, User as UserIcon, PlusSquare, Search, Bell } from 'lucide-react';
import { View } from '../App';
import { User } from 'firebase/auth';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface LayoutProps {
  children: ReactNode;
  currentView: View;
  setView: (view: View) => void;
  user: User;
}

export default function Layout({ children, currentView, setView, user }: LayoutProps) {
  const navItems = [
    { id: 'feed', icon: Home, label: 'Feed' },
    { id: 'messenger', icon: MessageSquare, label: 'Messages' },
    { id: 'profile', icon: UserIcon, label: 'Profile' },
  ];

  return (
    <div className="flex flex-col min-h-screen">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-black/80 backdrop-blur-xl border-b border-white/5 px-6 py-4 flex items-center justify-between">
        <h1 className="text-2xl font-black italic tracking-tighter">SWING</h1>
        
        <div className="flex items-center gap-6">
          <button className="text-zinc-400 hover:text-white transition-colors">
            <Search className="w-6 h-6" />
          </button>
          <button className="text-zinc-400 hover:text-white transition-colors">
            <Bell className="w-6 h-6" />
          </button>
          <button className="text-zinc-400 hover:text-white transition-colors">
            <PlusSquare className="w-6 h-6" />
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto">
        {children}
      </main>

      {/* Bottom Navigation / Swing Toggle */}
      <nav className="fixed bottom-0 left-0 right-0 z-50 bg-black/80 backdrop-blur-2xl border-t border-white/5 px-8 py-6">
        <div className="max-w-md mx-auto flex items-center justify-between relative">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentView === item.id;
            
            return (
              <button
                key={item.id}
                onClick={() => setView(item.id as View)}
                className={cn(
                  "relative flex flex-col items-center gap-1 transition-all duration-300",
                  isActive ? "text-white scale-110" : "text-zinc-600 hover:text-zinc-400"
                )}
              >
                <Icon className={cn("w-7 h-7", isActive && "fill-white/10")} />
                {isActive && (
                  <motion.div
                    layoutId="nav-indicator"
                    className="absolute -bottom-2 w-1 h-1 bg-white rounded-full"
                  />
                )}
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
