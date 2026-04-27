import React, { useState } from 'react';
import { useChat } from '../context/ChatContext';
import { cn } from '../lib/utils';
import { formatDistanceToNow } from 'date-fns';
import { fr } from 'date-fns/locale';
import { Search, Settings, Edit, X, UserPlus, Users as UsersIcon, Plus, BadgeCheck, Mic, MicOff, Phone, PhoneOff, Headphones, VolumeX, Moon, CircleOff, MinusCircle, Facebook, Twitter, Youtube, Bell } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCall } from '../context/CallContext';
import { motion, AnimatePresence } from 'motion/react';
import { StatusIcon } from './StatusIcon';
import { NotificationService } from '../services/NotificationService';

export const Sidebar: React.FC<{ onOpenSettings: () => void }> = ({ onOpenSettings }) => {
  const { discussions, activeDiscussionId, setActiveDiscussionId, setActiveServerId, setActiveChannelId, createGroup } = useChat();
  const { user, updateStatus } = useAuth();
  const { callAccepted, isCalling, receivingCall, leaveCall, isDeafened, setIsDeafened } = useCall();
  const [showStatusMenu, setShowStatusMenu] = useState(false);
  const [isMuted, setIsMuted] = useState(false);

  const statuses: { id: 'online' | 'away' | 'busy' | 'invisible', label: string, color: string }[] = [
    { id: 'online', label: 'En ligne', color: '#23A559' },
    { id: 'away', label: 'Inactif', color: '#F0B232' },
    { id: 'busy', label: 'Ne pas déranger', color: '#F23F43' },
    { id: 'invisible', label: 'Invisible', color: '#80848E' },
  ];
  const [showCreateGroup, setShowCreateGroup] = useState(false);
  const [groupName, setGroupName] = useState('');

  const handleCreateGroup = () => {
    if (groupName.trim()) {
      createGroup(groupName.trim(), []);
      setGroupName('');
      setShowCreateGroup(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-transparent w-full md:w-80 relative overflow-hidden border-r border-white/5">
      {/* Mobile Header with Server Toggle */}
      <div className="md:hidden h-14 px-4 flex items-center justify-between border-b border-white/5 bg-[#0a0a1a]/60 backdrop-blur-xl">
        <h1 className="text-lg font-black uppercase tracking-tighter italic">FastChat</h1>
        <div className="flex items-center gap-2">
          <button 
            onClick={() => (window as any).openCreateServer?.()} 
            className="p-2 text-green-500 hover:text-green-400 hover:bg-white/5 rounded-xl transition-all"
            title="Créer un serveur"
          >
            <Plus className="w-5 h-5" />
          </button>
          <button 
            onClick={() => onOpenSettings()} 
            className="p-2 text-white/40 hover:text-white rounded-xl transition-colors"
          >
            <Settings className="w-5 h-5" />
          </button>
        </div>
      </div>
      {/* Create Group Modal Overlay */}
      <AnimatePresence>
        {showCreateGroup && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <motion.div 
              initial={{ scale: 0.95, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              className="glass-card rounded-3xl p-8 w-full max-w-md shadow-2xl border border-white/10"
            >
              <div className="flex justify-between items-center mb-8">
                <h3 className="text-2xl font-black text-white uppercase tracking-tight">Créer un groupe</h3>
                <button onClick={() => setShowCreateGroup(false)} className="p-2 text-white/40 hover:text-white rounded-xl transition-colors hover:bg-white/5">
                  <X className="w-6 h-6" />
                </button>
              </div>
              <div className="space-y-6">
                <div>
                  <label className="text-[10px] font-bold text-white/30 uppercase tracking-[0.2em] mb-3 block">Nom du groupe</label>
                  <input 
                    type="text" 
                    value={groupName}
                    onChange={(e) => setGroupName(e.target.value)}
                    placeholder="Ex: Team FastChat"
                    className="w-full px-5 py-3.5 bg-white/5 text-white rounded-2xl border border-white/5 focus:outline-none focus:border-blue-500/50 transition-all placeholder:text-white/10"
                  />
                </div>
                <div className="flex justify-end gap-4 mt-8">
                  <button 
                    onClick={() => setShowCreateGroup(false)}
                    className="px-6 py-3 text-white/50 text-sm font-bold hover:text-white transition-colors"
                  >
                    Annuler
                  </button>
                  <button 
                    onClick={handleCreateGroup}
                    className="px-8 py-3 bg-blue-600 text-white font-bold rounded-xl hover:bg-blue-500 transition-all shadow-lg shadow-blue-600/20"
                  >
                    Créer le groupe
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Search Header */}
      <div className="h-14 md:h-16 px-4 flex items-center z-10 bg-transparent">
        <div className="relative w-full group">
          <input 
            type="text"
            placeholder="Rechercher..."
            className="w-full bg-white/5 border border-white/5 text-white text-sm py-2 md:py-2.5 pl-10 pr-4 rounded-xl focus:outline-none focus:border-white/10 transition-all placeholder:text-white/20"
          />
          <Search className="w-4 h-4 text-white/20 absolute left-3.5 top-1/2 -translate-y-1/2 group-focus-within:text-white/40 transition-colors" />
        </div>
      </div>

      {/* Navigation & Discussions List */}
      <div className="flex-1 overflow-y-auto px-3 py-2 space-y-1 custom-scrollbar">
        <div className="grid grid-cols-4 gap-1 mb-4 md:mb-6">
          <button className="flex flex-col items-center justify-center gap-1.5 md:gap-2 p-2 md:p-3 rounded-2xl text-white/40 hover:bg-white/5 hover:text-white transition-all border border-transparent hover:border-white/5">
            <UsersIcon className="w-4 h-4 md:w-5 md:h-5" />
            <span className="text-[9px] md:text-[10px] font-bold uppercase tracking-wider">Amis</span>
          </button>
          <button className="flex flex-col items-center justify-center gap-1.5 md:gap-2 p-2 md:p-3 rounded-2xl text-white/40 hover:bg-white/5 hover:text-white transition-all border border-transparent hover:border-white/5">
            <Plus className="w-4 h-4 md:w-5 md:h-5" />
            <span className="text-[9px] md:text-[10px] font-bold uppercase tracking-wider">Nitro</span>
          </button>
          <button className="flex flex-col items-center justify-center gap-1.5 md:gap-2 p-2 md:p-3 rounded-2xl text-white/40 hover:bg-white/5 hover:text-white transition-all border border-transparent hover:border-white/5">
            <Edit className="w-4 h-4 md:w-5 md:h-5" />
            <span className="text-[9px] md:text-[10px] font-bold uppercase tracking-wider">Shop</span>
          </button>
          <button 
            onClick={() => {
              const serverId = (window as any).activeServerId || 'default';
              (window as any).createTicket?.(serverId);
            }}
            className="flex flex-col items-center justify-center gap-1.5 md:gap-2 p-2 md:p-3 rounded-2xl text-blue-400 hover:bg-blue-400/10 transition-all border border-transparent hover:border-blue-400/20"
          >
            <Phone className="w-4 h-4 md:w-5 md:h-5" />
            <span className="text-[9px] md:text-[10px] font-bold uppercase tracking-wider">Ticket</span>
          </button>
        </div>
        
        <div className="pt-1 pb-3 md:pt-2 md:pb-4 px-3 flex items-center justify-between group">
          <span className="text-[10px] font-bold text-white/30 uppercase tracking-[0.2em]">Messages directs</span>
          <button 
            onClick={() => setShowCreateGroup(true)}
            className="p-1.5 text-white/30 hover:text-white hover:bg-white/5 rounded-lg transition-all"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>

        <motion.div
          initial="hidden"
          animate="visible"
          variants={{
            visible: { transition: { staggerChildren: 0.05 } }
          }}
          className="space-y-1"
        >
          {discussions.map((discussion) => {
            const chatPartner = discussion.participants?.[0];
            const isActive = activeDiscussionId === discussion.id;
            const isGroup = discussion.type === 'group';
            
            if (!isGroup && !chatPartner) return null;

            return (
              <motion.div
                key={discussion.id}
                variants={{
                  hidden: { opacity: 0, x: -10 },
                  visible: { opacity: 1, x: 0 }
                }}
                onClick={() => {
                  setActiveDiscussionId(discussion.id);
                  setActiveServerId(null);
                  setActiveChannelId(null);
                }}
                className={cn(
                  "w-full px-3 py-2.5 flex items-center gap-4 rounded-2xl group transition-all relative cursor-pointer border border-transparent",
                  isActive 
                    ? "bg-white/10 text-white border-white/10 shadow-xl" 
                    : "text-white/50 hover:bg-white/5 hover:text-white hover:border-white/5"
                )}
              >
                <div className="relative flex-shrink-0">
                  {isGroup ? (
                    <div className="w-11 h-11 bg-white/5 rounded-xl flex items-center justify-center border border-white/5">
                      <UsersIcon className="w-5 h-5 text-white/50" />
                    </div>
                  ) : (
                    <img 
                      src={chatPartner?.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${chatPartner?.id}`} 
                      alt={chatPartner?.name} 
                      className="w-11 h-11 rounded-xl bg-white/10 object-cover border border-white/5" 
                    />
                  )}
                  {!isGroup && (
                    <div className="absolute -bottom-1 -right-1">
                      <StatusIcon status={chatPartner?.status || 'offline'} size={14} className="border-[#1a1a2e]" />
                    </div>
                  )}
                </div>
                
                <div className="flex-1 text-left min-w-0">
                  <div className="flex justify-between items-center mb-0.5">
                    <h3 className="font-bold text-sm truncate flex items-center gap-1.5 tracking-tight">
                      {isGroup ? discussion.name : chatPartner?.name}
                      {!isGroup && chatPartner?.badges?.includes('VERIFIED') && <BadgeCheck className="w-3.5 h-3.5 text-blue-500" />}
                    </h3>
                    {discussion.unreadCount > 0 && (
                      <span className="bg-blue-600 text-white text-[10px] font-black px-2 py-0.5 rounded-full shadow-lg shadow-blue-600/20">
                        {discussion.unreadCount}
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-white/30 truncate font-medium">
                    {discussion.lastMessage?.content || "Aucun message"}
                  </p>
                </div>

                {isActive && (
                  <button 
                    onClick={(e) => {
                      e.stopPropagation();
                      setActiveDiscussionId(null);
                    }}
                    className="opacity-0 group-hover:opacity-100 p-1.5 hover:text-white transition-all"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </motion.div>
            );
          })}
        </motion.div>

        {/* Social Links */}
        <div className="mt-4 md:mt-8 mb-4 px-3 hidden md:block">
          <div className="bg-white/5 rounded-2xl p-4 border border-white/5">
            <p className="text-[10px] font-black text-white/20 uppercase tracking-[0.2em] mb-4 text-center">Suivez-nous</p>
            <div className="flex justify-around items-center">
              <a href="https://facebook.com" target="_blank" rel="noopener noreferrer" className="p-2 text-white/30 hover:text-[#1877F2] hover:bg-white/5 rounded-xl transition-all">
                <Facebook className="w-5 h-5" />
              </a>
              <a href="https://twitter.com" target="_blank" rel="noopener noreferrer" className="p-2 text-white/30 hover:text-[#1DA1F2] hover:bg-white/5 rounded-xl transition-all">
                <Twitter className="w-5 h-5" />
              </a>
              <a href="https://tiktok.com" target="_blank" rel="noopener noreferrer" className="p-2 text-white/30 hover:text-white hover:bg-white/5 rounded-xl transition-all">
                <Youtube className="w-5 h-5" />
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* User Panel */}
      <div className="p-2 md:p-4 bg-[#0a0a1a]/40 backdrop-blur-3xl border-t border-white/5">
        {(callAccepted || isCalling || receivingCall) && (
          <div className="mb-3 p-3 bg-green-500/10 border border-green-500/20 rounded-2xl flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-green-500 rounded-lg flex items-center justify-center">
                <Phone className="w-4 h-4 text-white" />
              </div>
              <div>
                <p className="text-[10px] font-black text-green-500 uppercase tracking-widest">Voix connectée</p>
                <p className="text-[9px] text-white/40 font-bold uppercase tracking-tighter">RTC / Stable</p>
              </div>
            </div>
            <button 
              onClick={leaveCall}
              className="p-2 hover:bg-red-500/20 text-red-500 rounded-lg transition-colors"
            >
              <PhoneOff className="w-4 h-4" />
            </button>
          </div>
        )}
        <div className="relative">
          <div 
            className="flex items-center gap-2 md:gap-3 hover:bg-white/5 p-1.5 md:p-2 rounded-2xl cursor-pointer transition-all group border border-transparent hover:border-white/5"
            onClick={() => setShowStatusMenu(!showStatusMenu)}
          >
            <div className="relative flex-shrink-0">
              <img 
                src={user?.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user?.id}`} 
                alt="" 
                className="w-9 h-9 md:w-11 md:h-11 rounded-xl bg-white/10 object-cover border border-white/5" 
              />
              <div className="absolute -bottom-1 -right-1">
                <StatusIcon status={user?.status || 'online'} size={14} className="border-[#1a1a2e]" />
              </div>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs md:text-sm font-bold text-white truncate tracking-tight">{user?.name}</p>
              <p className="text-[9px] md:text-[10px] text-white/30 font-bold uppercase tracking-widest">#{user?.id?.slice(0, 4)}</p>
            </div>
            <div className="flex items-center gap-0.5 md:gap-1">
              <button 
                onClick={(e) => {
                  e.stopPropagation();
                  setIsMuted(!isMuted);
                }}
                className={cn(
                  "p-1.5 md:p-2 transition-all rounded-lg",
                  isMuted ? "text-red-500 bg-red-500/10" : "text-white/30 hover:text-white hover:bg-white/5"
                )}
              >
                {isMuted ? <MicOff className="w-3.5 h-3.5 md:w-4 md:h-4" /> : <Mic className="w-3.5 h-3.5 md:w-4 md:h-4" />}
              </button>
              <button 
                onClick={(e) => {
                  e.stopPropagation();
                  setIsDeafened(!isDeafened);
                }}
                className={cn(
                  "p-1.5 md:p-2 transition-all rounded-lg",
                  isDeafened ? "text-red-500 bg-red-500/10" : "text-white/30 hover:text-white hover:bg-white/5"
                )}
              >
                {isDeafened ? <VolumeX className="w-3.5 h-3.5 md:w-4 md:h-4" /> : <Headphones className="w-3.5 h-3.5 md:w-4 md:h-4" />}
              </button>
              <button 
                onClick={(e) => {
                  e.stopPropagation();
                  onOpenSettings();
                }}
                className="p-1.5 md:p-2 text-white/30 hover:text-white transition-colors rounded-lg hover:bg-white/5"
              >
                <Settings className="w-3.5 h-3.5 md:w-4 md:h-4" />
              </button>
            </div>
          </div>

          <AnimatePresence>
            {showStatusMenu && (
              <motion.div 
                initial={{ opacity: 0, y: 10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 10, scale: 0.95 }}
                className="absolute bottom-full left-0 w-full mb-3 glass-card rounded-2xl p-2 shadow-2xl border border-white/10 z-50 overflow-hidden"
              >
                <div className="p-2 mb-2 border-b border-white/5">
                  <p className="text-[10px] font-bold text-white/30 uppercase tracking-[0.2em]">Définir le statut</p>
                </div>
                {!NotificationService.isGranted && (
                  <button
                    onClick={async (e) => {
                      e.stopPropagation();
                      const granted = await NotificationService.requestPermission();
                      if (granted) setShowStatusMenu(false);
                    }}
                    className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl bg-blue-600/20 text-blue-400 hover:bg-blue-600/30 transition-all mb-2 group border border-blue-500/20"
                  >
                    <Bell className="w-4 h-4" />
                    <span className="text-xs font-bold tracking-tight">Activer les notifications</span>
                  </button>
                )}
                {statuses.map((s) => (
                  <button
                    key={s.id}
                    onClick={(e) => {
                      e.stopPropagation();
                      updateStatus?.(s.id);
                      setShowStatusMenu(false);
                    }}
                    className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-white/5 transition-all text-white/70 hover:text-white group"
                  >
                    <StatusIcon status={s.id} size={12} />
                    <span className="text-xs font-bold capitalize tracking-tight">{s.label}</span>
                  </button>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};
