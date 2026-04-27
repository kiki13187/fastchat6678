import React, { useState, useRef } from 'react';
import { Message } from '../lib/mock-data';
import { cn } from '../lib/utils';
import { motion, AnimatePresence } from 'motion/react';
import { Check, CheckCheck, Play, Pause, Trash2, MoreVertical } from 'lucide-react';
import { useChat } from '../context/ChatContext';
import { useAuth } from '../context/AuthContext';
import ReactMarkdown from 'react-markdown';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { StatusIcon } from './StatusIcon';

import { WaveformVisualizer } from './WaveformVisualizer';

interface MessageBubbleProps {
  message: Message;
  showAvatar: boolean;
  compact?: boolean;
}

export const MessageBubble: React.FC<MessageBubbleProps> = ({ message, showAvatar, compact }) => {
  const { user: me } = useAuth();
  console.log("MessageBubble: me =", me);
  const { deleteMessage, socket, users, servers, activeServerId, sendReaction } = useChat();
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [playbackSpeed, setPlaybackSpeed] = useState(1);
  const [showActions, setShowActions] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const isMe = message.senderId === me?.id;
  const isAI = message.senderId === 'fastai';
  const sender = users.find(u => u.id === message.senderId);

  const activeServer = servers.find(s => s.id === activeServerId);
  const senderRoles = activeServer && sender ? (activeServer.memberRoles?.[sender.id] || []) : [];
  const roles = activeServer ? activeServer.roles
    .filter(r => senderRoles.includes(r.id) || r.id === 'role_everyone')
    .sort((a, b) => b.position - a.position) : [];
  const highestRole = roles[0];
  const nameColor = highestRole?.color && highestRole.color !== '#99AAB5' ? highestRole.color : 'inherit';

  const avatar = isAI 
    ? "https://api.dicebear.com/7.x/bottts/svg?seed=FastAI" 
    : (sender?.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${message.senderId}`);

  const togglePlay = () => {
    if (!audioRef.current) return;
    
    if (isPlaying) {
      audioRef.current.pause();
    } else {
      audioRef.current.play();
    }
    setIsPlaying(!isPlaying);
  };

  const handleTimeUpdate = () => {
    if (audioRef.current) {
      setCurrentTime(audioRef.current.currentTime);
    }
  };

  const handleSeek = (time: number) => {
    if (audioRef.current) {
      audioRef.current.currentTime = time;
      setCurrentTime(time);
    }
  };

  const toggleSpeed = () => {
    const speeds = [1, 1.5, 2];
    const nextSpeed = speeds[(speeds.indexOf(playbackSpeed) + 1) % speeds.length];
    setPlaybackSpeed(nextSpeed);
    if (audioRef.current) {
      audioRef.current.playbackRate = nextSpeed;
    }
  };

  const renderContent = () => {
    if (message.isDeleted) {
      return <span className="italic text-white/20 text-xs font-medium tracking-tight">Ce message a été supprimé</span>;
    }

    switch (message.type) {
      case 'voice':
        return (
          <div className="flex items-center gap-4 min-w-[280px] bg-[#0a0a1a]/80 backdrop-blur-2xl p-4 rounded-3xl mt-1 border border-white/10 shadow-2xl group/voice relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-transparent pointer-events-none" />
            <audio 
              ref={audioRef} 
              src={message.mediaUrl} 
              onEnded={() => {
                setIsPlaying(false);
                setCurrentTime(0);
              }}
              onPause={() => setIsPlaying(false)}
              onPlay={() => setIsPlaying(true)}
              onTimeUpdate={handleTimeUpdate}
              className="hidden"
            />
            <motion.button 
              whileHover={{ scale: 1.1, rotate: 5 }}
              whileTap={{ scale: 0.9 }}
              onClick={togglePlay}
              className="w-12 h-12 flex items-center justify-center bg-blue-600 text-white rounded-2xl shadow-lg shadow-blue-600/30 transition-all duration-300 border border-blue-400/30 relative z-10"
            >
              {isPlaying ? <Pause className="w-5 h-5 fill-current" /> : <Play className="w-5 h-5 fill-current ml-1" />}
            </motion.button>
            
            <div className="flex-1 flex flex-col gap-1 relative z-10">
              <WaveformVisualizer 
                audioUrl={message.mediaUrl || ''}
                isPlaying={isPlaying}
                currentTime={currentTime}
                duration={message.duration || 0}
                onSeek={handleSeek}
                progressColor="#3b82f6"
                color="rgba(255, 255, 255, 0.1)"
                barCount={30}
              />
              <div className="flex justify-between items-center mt-1">
                <span className="text-[10px] text-white/40 font-black tracking-widest uppercase font-mono">
                  {Math.floor(currentTime / 60)}:{(Math.floor(currentTime % 60)).toString().padStart(2, '0')} / {Math.floor((message.duration || 0) / 60)}:{(Math.floor((message.duration || 0) % 60)).toString().padStart(2, '0')}
                </span>
                <button 
                  onClick={toggleSpeed}
                  className="text-[10px] bg-white/5 hover:bg-white/10 text-white/60 hover:text-white px-2 py-0.5 rounded-lg font-black transition-all border border-white/5"
                >
                  {playbackSpeed}x
                </button>
              </div>
            </div>
          </div>
        );
      case 'image':
        return (
          <motion.div 
            whileHover={{ scale: 1.02 }}
            className="max-w-sm rounded-2xl overflow-hidden mt-2 border border-white/10 shadow-2xl bg-white/5 p-1 backdrop-blur-xl"
          >
            <img src={message.mediaUrl} alt="Shared" className="max-h-80 w-full object-cover rounded-xl" />
            {message.content && <p className="mt-3 px-2 pb-2 text-white/80 text-sm font-medium leading-relaxed">{message.content}</p>}
          </motion.div>
        );
      default:
        return (
          <div 
            className={cn(
              "markdown-body prose prose-invert prose-sm max-w-none text-white/90 p-3 md:p-4 rounded-2xl inline-block backdrop-blur-3xl border border-white/10 shadow-xl",
              isMe ? "bg-blue-600/20 border-blue-500/30" : "bg-white/5",
              compact ? "p-1.5 md:p-2" : ""
            )}
            style={isMe && me?.bubbleColor ? { backgroundColor: `${me.bubbleColor}33`, borderColor: `${me.bubbleColor}66` } : {}}
          >
            <div className="font-medium tracking-tight leading-relaxed text-sm md:text-base">
              <ReactMarkdown>
                {message.content}
              </ReactMarkdown>
            </div>
          </div>
        );
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: -10, scale: 0.95 }}
      animate={{ opacity: 1, x: 0, scale: 1 }}
      transition={{ type: "spring", stiffness: 400, damping: 30 }}
      className={cn(
        "flex gap-3 md:gap-5 px-3 md:px-6 py-1.5 md:py-2 hover:bg-white/5 group transition-all duration-500 relative",
        showAvatar ? "mt-4 md:mt-6" : "mt-0",
        compact ? "py-0.5 md:py-1" : ""
      )}
      onMouseEnter={() => setShowActions(true)}
      onMouseLeave={() => setShowActions(false)}
      onClick={() => setShowActions(!showActions)}
    >
      {showAvatar ? (
        <div className="relative flex-shrink-0 mt-1">
          <motion.div
            whileHover={{ scale: 1.15, rotate: 5 }}
            className="relative"
          >
            <img 
              src={avatar} 
              alt="" 
              className="w-9 h-9 md:w-11 md:h-11 rounded-xl md:rounded-2xl cursor-pointer shadow-2xl transition-all border border-white/10 object-cover bg-white/5 backdrop-blur-xl" 
            />
            {!isAI && (
              <div className="absolute -bottom-1 -right-1">
                <StatusIcon status={sender?.status || 'offline'} size={14} className="border-[#0a0a1a] shadow-lg" />
              </div>
            )}
          </motion.div>
        </div>
      ) : (
        <div className="w-9 md:w-11 flex-shrink-0 flex items-center justify-center">
          <span className="text-[9px] md:text-[10px] text-white/20 font-black tracking-widest uppercase opacity-0 group-hover:opacity-100 transition-all duration-300 font-mono">
            {format(new Date(message.timestamp), 'HH:mm')}
          </span>
        </div>
      )}

      <div className="flex-1 min-w-0">
        {showAvatar && (
          <div className="flex items-center gap-3 mb-1.5">
            <span 
              className="font-black hover:text-blue-400 cursor-pointer text-sm uppercase tracking-wider italic font-serif transition-colors"
              style={{ color: nameColor === 'inherit' ? 'white' : nameColor }}
            >
              {isAI ? "FastAI" : (sender?.name || message.senderId.split('@')[0])}
            </span>
            {isAI && (
              <span className="text-[9px] bg-blue-600 text-white px-2 py-0.5 rounded-md font-black uppercase tracking-[0.15em] shadow-lg shadow-blue-600/20 border border-blue-400/30">AI</span>
            )}
            <span className="text-[10px] text-white/20 font-black uppercase tracking-widest font-mono">
              {format(new Date(message.timestamp), "HH:mm", { locale: fr })}
            </span>
          </div>
        )}
        <div className="relative group/content">
          {renderContent()}
          
          <AnimatePresence>
            {showActions && !message.isDeleted && (
              <motion.div 
                initial={{ opacity: 0, scale: 0.9, x: 10 }}
                animate={{ opacity: 1, scale: 1, x: 0 }}
                exit={{ opacity: 0, scale: 0.9, x: 10 }}
                className="absolute -top-10 right-0 bg-[#0a0a1a]/90 backdrop-blur-2xl border border-white/10 rounded-xl shadow-2xl flex items-center p-1.5 z-20 gap-1"
              >
                {isMe && (
                  <button 
                    onClick={() => deleteMessage(message.id)}
                    className="p-2 text-white/30 hover:text-red-400 hover:bg-red-400/10 rounded-lg transition-all duration-300"
                    title="Supprimer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
                <div className="flex gap-1">
                  {['👍', '❤️', '😂', '😮', '😢', '🙏'].map(emoji => (
                    <motion.button 
                      key={emoji}
                      whileHover={{ scale: 1.2, rotate: 10 }}
                      whileTap={{ scale: 0.9 }}
                      onClick={() => sendReaction(message.id, emoji)}
                      className="p-2 text-lg hover:bg-white/10 rounded-lg transition-all duration-300"
                      title={`Réagir ${emoji}`}
                    >
                      {emoji}
                    </motion.button>
                  ))}
                </div>
                <button className="p-2 text-white/30 hover:text-white hover:bg-white/10 rounded-lg transition-all duration-300">
                  <MoreVertical className="w-4 h-4" />
                </button>
              </motion.div>
            )}
          </AnimatePresence>
          
          {message.reactions && message.reactions.length > 0 && (
            <div className="flex flex-wrap gap-1 mt-2">
              {Object.entries(message.reactions.reduce((acc, r) => {
                acc[r.emoji] = (acc[r.emoji] || { count: 0, userIds: [] });
                acc[r.emoji].count += 1;
                acc[r.emoji].userIds.push(r.userId);
                return acc;
              }, {} as Record<string, { count: number; userIds: string[] }>)).map(([emoji, data]) => (
                <button
                  key={emoji}
                  onClick={() => sendReaction(message.id, emoji)}
                  className={cn(
                    "flex items-center gap-1 bg-[#0a0a1a]/60 backdrop-blur-sm px-2 py-1 rounded-lg text-xs border transition-all",
                    data.userIds.includes(me?.id || '') ? "border-blue-500/50 bg-blue-500/10" : "border-white/5 hover:border-white/20"
                  )}
                  title={data.userIds.map(uid => users.find(u => u.id === uid)?.name || 'Utilisateur').join(', ')}
                >
                  <span>{emoji}</span>
                  <span className="font-bold text-white/70">{data.count}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
};
