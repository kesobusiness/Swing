import { useState, useEffect, useRef } from 'react';
import { collection, onSnapshot, query, orderBy, limit, addDoc, serverTimestamp, doc, getDoc, where } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { User } from 'firebase/auth';
import { motion, AnimatePresence } from 'motion/react';
import { Send, MessageSquare, ChevronLeft, MoreVertical, Mic, Image as ImageIcon } from 'lucide-react';
import { generateSmartReplies } from '../services/geminiService';

interface MessengerProps {
  user: User;
}

interface Chat {
  id: string;
  participants: string[];
  lastMessage?: string;
  lastMessageAt?: any;
}

interface Message {
  id: string;
  senderId: string;
  text: string;
  createdAt: any;
}

export default function Messenger({ user }: MessengerProps) {
  const [chats, setChats] = useState<Chat[]>([]);
  const [activeChat, setActiveChat] = useState<Chat | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const q = query(collection(db, 'chats'), where('participants', 'array-contains', user.uid), orderBy('lastMessageAt', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const chatsData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Chat));
      setChats(chatsData);
      setLoading(false);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'chats');
    });
    return () => unsubscribe();
  }, [user.uid]);

  if (activeChat) {
    return <ChatView user={user} chat={activeChat} onBack={() => setActiveChat(null)} />;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between px-2">
        <h2 className="text-3xl font-black italic tracking-tighter">MESSAGES</h2>
        <button className="p-2 bg-white/5 rounded-full border border-white/10 text-zinc-400 hover:text-white transition-colors">
          <MessageSquare className="w-5 h-5" />
        </button>
      </div>

      <div className="space-y-2">
        {chats.map((chat) => (
          <ChatListItem key={chat.id} chat={chat} currentUser={user} onClick={() => setActiveChat(chat)} />
        ))}
        {chats.length === 0 && !loading && (
          <div className="text-center py-20 space-y-4">
            <p className="text-zinc-500 font-medium">No conversations yet.</p>
            <button className="text-indigo-400 font-bold uppercase tracking-widest text-xs hover:text-indigo-300 transition-colors">
              Start a Swing
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

function ChatListItem({ chat, currentUser, onClick }: { chat: Chat; currentUser: User; onClick: () => void }) {
  const [otherUser, setOtherUser] = useState<any>(null);
  const otherUserId = chat.participants.find(id => id !== currentUser.uid);

  useEffect(() => {
    if (otherUserId) {
      getDoc(doc(db, 'users', otherUserId)).then(doc => {
        if (doc.exists()) setOtherUser(doc.data());
      });
    }
  }, [otherUserId]);

  return (
    <button
      onClick={onClick}
      className="w-full flex items-center gap-4 p-4 rounded-3xl bg-white/5 border border-white/5 hover:bg-white/10 hover:border-white/10 transition-all group"
    >
      <div className="relative">
        <img
          src={otherUser?.photoURL || `https://api.dicebear.com/7.x/avataaars/svg?seed=${otherUserId}`}
          alt={otherUser?.displayName}
          className="w-14 h-14 rounded-2xl border border-white/10"
          referrerPolicy="no-referrer"
        />
        <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-emerald-500 border-2 border-black rounded-full" />
      </div>
      <div className="flex-1 text-left">
        <div className="flex items-center justify-between mb-1">
          <p className="font-bold text-sm tracking-tight">{otherUser?.displayName || 'Loading...'}</p>
          <p className="text-[10px] text-zinc-600 font-mono uppercase">
            {chat.lastMessageAt?.toDate?.()?.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) || 'Now'}
          </p>
        </div>
        <p className="text-xs text-zinc-500 line-clamp-1 font-medium italic">
          {chat.lastMessage || 'Start a conversation...'}
        </p>
      </div>
    </button>
  );
}

function ChatView({ user, chat, onBack }: { user: User; chat: Chat; onBack: () => void }) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState('');
  const [smartReplies, setSmartReplies] = useState<string[]>([]);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const q = query(collection(db, 'chats', chat.id, 'messages'), orderBy('createdAt', 'asc'), limit(50));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const msgs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Message));
      setMessages(msgs);
      
      // Generate smart replies based on last few messages
      if (msgs.length > 0 && msgs[msgs.length - 1].senderId !== user.uid) {
        const lastMsgs = msgs.slice(-5).map(m => m.text);
        generateSmartReplies(lastMsgs).then(setSmartReplies);
      } else {
        setSmartReplies([]);
      }
    });
    return () => unsubscribe();
  }, [chat.id, user.uid]);

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = async (text: string) => {
    if (!text.trim()) return;
    const msgData = {
      chatId: chat.id,
      senderId: user.uid,
      text: text.trim(),
      createdAt: serverTimestamp()
    };
    try {
      await addDoc(collection(db, 'chats', chat.id, 'messages'), msgData);
      // Update chat last message
      await addDoc(collection(db, 'chats'), { ...chat, lastMessage: text.trim(), lastMessageAt: serverTimestamp() });
      setInputText('');
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `chats/${chat.id}/messages`);
    }
  };

  return (
    <div className="fixed inset-0 z-[60] bg-black flex flex-col">
      {/* Chat Header */}
      <header className="p-6 flex items-center justify-between border-b border-white/5 bg-black/80 backdrop-blur-xl">
        <div className="flex items-center gap-4">
          <button onClick={onBack} className="p-2 hover:bg-white/5 rounded-full transition-colors">
            <ChevronLeft className="w-6 h-6" />
          </button>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-zinc-800 border border-white/10 overflow-hidden">
              <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${chat.participants.find(id => id !== user.uid)}`} alt="User" />
            </div>
            <div>
              <p className="font-bold text-sm tracking-tight">Direct Bridge</p>
              <p className="text-[10px] text-emerald-400 font-bold uppercase tracking-widest">Active Now</p>
            </div>
          </div>
        </div>
        <button className="p-2 hover:bg-white/5 rounded-full transition-colors">
          <MoreVertical className="w-5 h-5 text-zinc-500" />
        </button>
      </header>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-6 space-y-6 custom-scrollbar">
        {messages.map((msg) => {
          const isMe = msg.senderId === user.uid;
          return (
            <motion.div
              key={msg.id}
              initial={{ opacity: 0, y: 10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              className={cn(
                "flex flex-col max-w-[80%]",
                isMe ? "ml-auto items-end" : "mr-auto items-start"
              )}
            >
              <div className={cn(
                "px-5 py-3 rounded-[2rem] text-sm font-medium leading-relaxed",
                isMe 
                  ? "bg-white text-black rounded-tr-none" 
                  : "bg-zinc-900 text-zinc-200 rounded-tl-none border border-white/5"
              )}>
                {msg.text}
              </div>
              <p className="text-[9px] text-zinc-600 font-mono uppercase mt-1 px-2">
                {msg.createdAt?.toDate?.()?.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </p>
            </motion.div>
          );
        })}
        <div ref={scrollRef} />
      </div>

      {/* Input Area */}
      <div className="p-6 bg-black border-t border-white/5 space-y-4">
        {/* Smart Replies */}
        <AnimatePresence>
          {smartReplies.length > 0 && (
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              className="flex gap-2 overflow-x-auto pb-2 no-scrollbar"
            >
              {smartReplies.map((reply, i) => (
                <button
                  key={i}
                  onClick={() => sendMessage(reply)}
                  className="whitespace-nowrap px-4 py-2 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-xs font-bold hover:bg-indigo-500/20 transition-all"
                >
                  {reply}
                </button>
              ))}
            </motion.div>
          )}
        </AnimatePresence>

        <div className="flex items-center gap-3 bg-zinc-900 rounded-[2.5rem] p-2 border border-white/5">
          <button className="p-3 text-zinc-500 hover:text-white transition-colors">
            <ImageIcon className="w-5 h-5" />
          </button>
          <button className="p-3 text-zinc-500 hover:text-white transition-colors">
            <Mic className="w-5 h-5" />
          </button>
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && sendMessage(inputText)}
            placeholder="Swing a message..."
            className="flex-1 bg-transparent border-none focus:ring-0 text-sm font-medium placeholder:text-zinc-600"
          />
          <button
            onClick={() => sendMessage(inputText)}
            disabled={!inputText.trim()}
            className="p-3 bg-white text-black rounded-full disabled:opacity-50 transition-opacity"
          >
            <Send className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
}

function cn(...inputs: any[]) {
  return inputs.filter(Boolean).join(' ');
}
