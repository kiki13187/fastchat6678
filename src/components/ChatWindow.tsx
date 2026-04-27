import React, { useEffect, useRef, useState } from 'react';
import { useChat } from '../context/ChatContext';
import { useAuth } from '../context/AuthContext';
import { MessageBubble } from './MessageBubble';
import { InputBar } from './InputBar';
import { ProfileModal } from './ProfileModal';
import { VoiceCallView } from './VoiceCallView';
import { ForumChannel } from './ForumChannel';
import { BotTicketView } from './BotTicketView';
import { Phone, Video, Info, ArrowLeft, Hash, Bell, Pin, Users, Search, Inbox, HelpCircle, Volume2, LayoutGrid, MessageSquare as MessageSquareIcon, BadgeCheck, Gem } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useCall } from '../context/CallContext';
import { cn } from '../lib/utils';
import { AppLauncher } from './AppLauncher';
import { MemberList } from './MemberList';
import { StatusIcon } from './StatusIcon';

interface ChatWindowProps {
  onOpenAppLauncher?: () => void;
  onOpenShop?: () => void;
}

export const ChatWindow: React.FC<ChatWindowProps> = ({ onOpenAppLauncher, onOpenShop }) => {
  const { 
    activeDiscussionId, 
    activeChannelId, 
    activeServerId, 
    servers, 
    discussions, 
    messages, 
    isTyping, 
    users,
    setActiveDiscussionId, 
    setActiveChannelId,
    addFriend, 
    socket 
  } = useChat();
  const { user: me } = useAuth();
  const { callUser } = useCall();
  const [showProfile, setShowProfile] = useState(false);
  const [showMembers, setShowMembers] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (activeDiscussionId || activeChannelId) {
      setIsLoading(true);
      const timer = setTimeout(() => setIsLoading(false), 800);
      return () => clearTimeout(timer);
    }
  }, [activeDiscussionId, activeChannelId]);

  const activeServer = servers.find(s => s.id === activeServerId);
  const activeChannel = activeServer?.categories.flatMap(c => c.channels).find(ch => ch.id === activeChannelId);
  const activeDiscussion = discussions.find(d => d.id === activeDiscussionId);
  
  const isChannel = !!activeChannel;
  const isTicket = activeChannel?.name.startsWith('ticket-');
  const participant = activeDiscussion?.participants[0];
  const isFriend = me?.friends?.includes(participant?.id || '');

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isTyping, isLoading]);

  if (!activeDiscussionId && !activeChannelId) {
    return (
      <div className="hidden md:flex flex-1 flex-col items-center justify-center bg-transparent text-white/40">
        <div className="text-center max-w-md px-8">
          <div className="w-32 h-32 bg-white/5 rounded-3xl flex items-center justify-center mx-auto mb-10 border border-white/10 shadow-2xl animate-float">
            <Users className="w-16 h-16 text-white/20" />
          </div>
          <h2 className="text-4xl font-black text-white mb-4 tracking-tighter uppercase">FastChat Premium</h2>
          <p className="text-lg font-medium leading-relaxed opacity-60">Sélectionnez une discussion ou un serveur pour commencer à discuter avec vos amis dans un environnement d'exception.</p>
        </div>
      </div>
    );
  }

  const MessageSkeleton = () => (
    <div className="flex gap-4 px-6 py-4 animate-pulse">
      <div className="w-12 h-12 bg-white/5 rounded-2xl flex-shrink-0" />
      <div className="flex-1 space-y-3">
        <div className="h-4 bg-white/5 rounded-lg w-1/4" />
        <div className="h-4 bg-white/5 rounded-lg w-3/4" />
      </div>
    </div>
  );

  return (
    <div className="flex flex-1 flex-col h-full bg-transparent relative overflow-hidden">
      {/* Header */}
      <div className="h-14 md:h-16 px-3 md:px-6 border-b border-white/5 flex items-center justify-between z-10 bg-white/5 backdrop-blur-3xl sticky top-0">
        <div className="flex items-center gap-2 md:gap-4 min-w-0 flex-1">
          <button 
            onClick={() => {
              setActiveDiscussionId(null);
              setActiveChannelId(null);
            }}
            className="md:hidden p-1.5 text-white/50 hover:text-white transition-colors flex-shrink-0"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          
          {isChannel ? (
            <>
              <div className="w-8 h-8 md:w-10 md:h-10 bg-white/5 rounded-lg md:rounded-xl flex items-center justify-center border border-white/10 shadow-lg flex-shrink-0">
                {activeChannel.type === 'text' ? (
                  <Hash className="w-4 h-4 md:w-5 md:h-5 text-blue-400" />
                ) : activeChannel.type === 'forum' ? (
                  <MessageSquareIcon className="w-4 h-4 md:w-5 md:h-5 text-blue-400" />
                ) : (
                  <Volume2 className="w-4 h-4 md:w-5 md:h-5 text-blue-400" />
                )}
              </div>
              <div className="flex flex-col min-w-0">
                <div className="flex items-center gap-2">
                  <h2 className="font-black text-sm md:text-lg text-white truncate tracking-tight uppercase italic font-serif leading-none">{activeChannel.name}</h2>
                  {activeServer?.isOfficial && (
                    <BadgeCheck className="w-4 h-4 text-blue-400 fill-blue-400/20 flex-shrink-0" />
                  )}
                </div>
                {activeChannel.topic && <p className="text-[9px] md:text-[10px] text-white/40 truncate font-bold tracking-tight mt-0.5 md:mt-1">{activeChannel.topic}</p>}
              </div>
            </>
          ) : participant ? (
            <>
              <div className="relative flex-shrink-0">
                <img src={participant?.avatar} alt={participant?.name} className="w-8 h-8 md:w-10 md:h-10 rounded-lg md:rounded-xl bg-white/10 object-cover border border-white/10 shadow-lg" />
                <div className="absolute -bottom-1 -right-1">
                  <StatusIcon status={participant?.status || 'offline'} size={12} className="border-[#0a0a1a]" />
                </div>
              </div>
              <div className="flex flex-col min-w-0">
                <h2 className="font-black text-sm md:text-lg text-white truncate tracking-tight uppercase italic font-serif leading-none">{participant?.name}</h2>
                <p className="text-[9px] md:text-[10px] text-white/40 truncate font-bold tracking-tight mt-0.5 md:mt-1">
                  {participant.status === 'online' ? 'En ligne' : 
                   participant.status === 'busy' ? 'Occupé' : 
                   participant.status === 'away' ? 'Absent' : 'Hors ligne'}
                </p>
              </div>
            </>
          ) : null}
        </div>

        <div className="flex items-center gap-1.5 md:gap-3">
          {/* Diamond Balance */}
          <button 
            onClick={() => onOpenShop?.()}
            className="flex items-center gap-1.5 bg-blue-500/10 hover:bg-blue-500/20 px-2.5 py-1.5 rounded-xl border border-blue-500/20 transition-all group"
          >
            <Gem className="w-4 h-4 text-blue-400 group-hover:scale-110 transition-transform" />
            <span className="text-xs font-black text-blue-400 tracking-tighter">{me?.diamonds || 0}</span>
          </button>

          {isChannel ? (
            <>
              <button className="hidden sm:block p-2 text-white/40 hover:text-white transition-all hover:bg-white/5 rounded-xl border border-transparent hover:border-white/5"><Bell className="w-5 h-5" /></button>
              <button className="hidden sm:block p-2 text-white/40 hover:text-white transition-all hover:bg-white/5 rounded-xl border border-transparent hover:border-white/5"><Pin className="w-5 h-5" /></button>
              <button 
                onClick={() => setShowMembers(!showMembers)}
                className={cn(
                  "p-2 transition-all rounded-xl border",
                  showMembers 
                    ? "bg-blue-600 text-white border-blue-400/30 shadow-[0_0_15px_rgba(37,99,235,0.3)]" 
                    : "text-white/40 hover:text-white hover:bg-white/5 border-transparent hover:border-white/5"
                )}
              >
                <Users className="w-5 h-5" />
              </button>
              <button 
                onClick={() => onOpenAppLauncher?.()}
                className="p-2 text-white/40 hover:text-white transition-all hover:bg-white/5 rounded-xl border border-transparent hover:border-white/5"
              >
                <LayoutGrid className="w-5 h-5" />
              </button>
            </>
          ) : participant && (
            <>
              <button 
                onClick={() => callUser(participant.id, false)}
                className="p-2 bg-blue-600 text-white rounded-xl shadow-[0_0_15px_rgba(37,99,235,0.3)] border border-blue-400/30 hover:bg-blue-500 transition-all"
              >
                <Phone className="w-4 h-4 md:w-5 md:h-5" />
              </button>
              <button 
                onClick={() => onOpenAppLauncher?.()}
                className="p-2 bg-white/5 text-white/60 rounded-xl border border-white/10 hover:bg-white/10 transition-all"
              >
                <LayoutGrid className="w-4 h-4 md:w-5 md:h-5" />
              </button>
              <button 
                onClick={() => callUser(participant.id, true)}
                className="hidden sm:block p-2 bg-white/5 text-white/60 rounded-xl border border-white/10 hover:bg-white/10 transition-all"
              >
                <Video className="w-5 h-5" />
              </button>
              <button className="p-2 text-white/40 hover:text-white transition-all hover:bg-white/5 rounded-xl border border-transparent hover:border-white/5"><Info className="w-4 h-4 md:w-5 md:h-5" /></button>
            </>
          )}
        </div>
      </div>

      {/* Content Area */}
      <div className="flex-1 flex min-h-0">
        <div className="flex-1 flex flex-col min-h-0">
          {activeChannel?.type === 'voice' ? (
            <VoiceCallView channelId={activeChannelId!} />
          ) : activeChannel?.type === 'forum' ? (
            <ForumChannel channel={activeChannel} />
          ) : isTicket ? (
            <BotTicketView channel={activeChannel!} />
          ) : (
            <>
              {/* Messages Area */}
              <div 
                ref={scrollRef}
                className="flex-1 overflow-y-auto p-4 md:p-6 space-y-2 scroll-smooth no-scrollbar"
              >
                {isLoading ? (
                  <div className="space-y-6 py-10">
                    <MessageSkeleton />
                    <MessageSkeleton />
                    <MessageSkeleton />
                    <MessageSkeleton />
                  </div>
                ) : (
                  <>
                    {!isChannel && participant && (
                      <div className="flex flex-col items-start py-24 px-6 space-y-4">
                        <img src={participant?.avatar} alt={participant?.name} className="w-24 h-24 rounded-3xl bg-white/5 object-cover border border-white/10 shadow-2xl" />
                        <h3 className="text-5xl font-black text-white tracking-tighter uppercase">{participant?.name}</h3>
                        <p className="text-white/50 text-lg max-w-md leading-relaxed">
                          C'est le début de votre historique de messages directs avec <span className="text-white font-bold">@{participant?.id}</span>.
                        </p>
                        <div className="flex gap-4 pt-4">
                          {!isFriend && participant?.id !== 'fastai' && (
                            <button 
                              onClick={() => addFriend(participant!.id)}
                              className="px-8 py-3 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-sm font-bold transition-all shadow-lg shadow-blue-600/20"
                            >
                              Ajouter en ami
                            </button>
                          )}
                          <button 
                            onClick={() => setShowProfile(true)}
                            className="px-8 py-3 bg-white/5 hover:bg-white/10 text-white rounded-xl text-sm font-bold transition-all border border-white/10"
                          >
                            Voir le profil
                          </button>
                        </div>
                      </div>
                    )}

                    {isChannel && activeChannel && (
                      <div className="flex flex-col items-start py-24 px-6 space-y-4">
                        <div className="w-20 h-20 bg-white/5 rounded-3xl flex items-center justify-center mb-6 border border-white/10 shadow-2xl">
                          <Hash className="w-10 h-10 text-white/40" />
                        </div>
                        <h3 className="text-5xl font-black text-white tracking-tighter uppercase">#{activeChannel.name}</h3>
                        <p className="text-white/50 text-lg max-w-md leading-relaxed">
                          Bienvenue dans le salon <span className="text-white font-bold">#{activeChannel.name}</span>. C'est ici que tout commence.
                        </p>
                      </div>
                    )}

                    <AnimatePresence initial={false}>
                      {messages.map((message, index) => (
                        <MessageBubble 
                          key={message.id} 
                          message={message} 
                          showAvatar={index === 0 || messages[index - 1].senderId !== message.senderId}
                          compact={me?.compactMode}
                        />
                      ))}
                    </AnimatePresence>
                  </>
                )}

                {isTyping && (
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex items-end gap-2 px-6 py-4"
                  >
                    <div className="flex gap-1.5 bg-white/5 px-3 py-2 rounded-full border border-white/5">
                      <span className="w-1.5 h-1.5 bg-white/40 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                      <span className="w-1.5 h-1.5 bg-white/40 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                      <span className="w-1.5 h-1.5 bg-white/40 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                    </div>
                  </motion.div>
                )}
              </div>

              {/* Input Bar */}
              <div className="px-3 pb-3 md:px-6 md:pb-6">
                <InputBar />
              </div>
            </>
          )}
        </div>

        {/* Member List */}
        <AnimatePresence>
          {isChannel && showMembers && activeServer && (
            <motion.div 
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: 280, opacity: 1 }}
              exit={{ width: 0, opacity: 0 }}
              className="hidden lg:flex flex-col bg-white/5 backdrop-blur-3xl border-l border-white/5 overflow-hidden"
            >
              <MemberList server={activeServer} users={users} />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <AnimatePresence>
        {showProfile && participant && (
          <ProfileModal user={participant} onClose={() => setShowProfile(false)} />
        )}
      </AnimatePresence>
    </div>
  );
};
