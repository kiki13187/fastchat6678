import React, { useState } from 'react';
import { useChat } from '../context/ChatContext';
import { Hash, Volume2, ChevronDown, Settings, Mic, Headphones, MicOff, UserPlus, Shield, Bell, LogOut, X, Plus, PhoneOff, Monitor, Camera, Trash2, VolumeX, MessageSquare, BadgeCheck, Gem } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';
import { useAuth } from '../context/AuthContext';
import { ServerPermission } from '../lib/mock-data';
import { VoiceWaveform } from './VoiceWaveform';
import { ServerSettingsModal } from './ServerSettingsModal';
import { CreateChannelModal } from './CreateChannelModal';
import { InviteModal } from './InviteModal';

export const ChannelSidebar: React.FC = () => {
  const { 
    servers, 
    activeServerId, 
    activeChannelId, 
    setActiveChannelId, 
    setActiveServerId,
    setActiveDiscussionId,
    voiceParticipants, 
    speakingParticipants,
    joinVoice, 
    leaveVoice, 
    deleteChannel,
    deleteCategory,
    deleteServer,
    isScreenSharing,
    isCameraOn,
    startScreenShare,
    stopScreenShare,
    startCamera,
    stopCamera,
    isMuted,
    toggleMute,
    isDeafened,
    toggleDeafen,
    participantVolumes,
    users,
    availableBots,
    hasPermission
  } = useChat();
  const { user } = useAuth();
  const [showServerMenu, setShowServerMenu] = useState(false);
  const [showInviteModal, setShowInviteModal] = useState(false);

  const server = servers.find(s => s.id === activeServerId);
  if (!server) return null;

  const isOwner = server.ownerId === user?.id;

  const activeVoiceChannel = servers.flatMap(s => s.categories.flatMap(c => c.channels))
    .find(c => c.type === 'voice' && voiceParticipants[c.id]?.includes(user?.id || ''));

  return (
    <div className="w-full md:w-80 bg-[#0a0a1a]/40 backdrop-blur-3xl flex flex-col h-full relative border-r border-white/5">
      <InviteModal 
        isOpen={showInviteModal} 
        onClose={() => setShowInviteModal(false)} 
        serverId={activeServerId || ''} 
      />
      {/* Server Header */}
      <div className="relative">
        {server.settings?.premiumProgressBarEnabled && (
          <div className="px-4 pt-4 pb-2">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[10px] font-black text-white/40 uppercase tracking-widest">Boost de serveur</span>
              <span className="text-[10px] font-black text-blue-400">Niveau 2</span>
            </div>
            <div className="h-1.5 bg-white/5 rounded-full overflow-hidden border border-white/5">
              <motion.div 
                initial={{ width: 0 }}
                animate={{ width: '65%' }}
                className="h-full bg-gradient-to-r from-blue-600 to-indigo-600 shadow-[0_0_10px_rgba(37,99,235,0.5)]"
              />
            </div>
          </div>
        )}
        <div 
          onClick={() => setShowServerMenu(!showServerMenu)}
          className={cn(
            "h-14 w-full px-4 flex items-center justify-between hover:bg-white/5 transition-all duration-300 border-b border-white/5 cursor-pointer",
            showServerMenu && "bg-white/10"
          )}
        >
          <div className="flex items-center gap-2 truncate">
            <span className="font-black text-white truncate tracking-tight text-lg uppercase italic font-serif">{server.name}</span>
            {server.isOfficial && (
              <BadgeCheck className="w-5 h-5 text-blue-400 fill-blue-400/20" />
            )}
            {server.settings?.discoverable && (
              <div className="w-4 h-4 bg-green-500 rounded-full flex items-center justify-center shadow-lg shadow-green-500/20" title="Public">
                <Shield className="w-2.5 h-2.5 text-white" />
              </div>
            )}
          </div>
          <div className="flex items-center gap-2">
            <button 
              onClick={(e) => {
                e.stopPropagation();
                (window as any).openCreateServer?.();
              }}
              className="md:hidden p-1.5 text-green-500 hover:bg-white/5 rounded-lg transition-all"
              title="Créer un serveur"
            >
              <Plus className="w-5 h-5" />
            </button>
            {showServerMenu ? <X className="w-5 h-5 text-white" /> : <ChevronDown className="w-5 h-5 text-white/40 group-hover:text-white transition-colors" />}
          </div>
        </div>

        <AnimatePresence>
          {showServerMenu && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: -10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: -10 }}
              className="absolute top-[60px] left-2 right-2 bg-[#0a0a1a]/90 backdrop-blur-2xl rounded-2xl shadow-2xl p-2 z-50 border border-white/10 space-y-1"
            >
              {server.description && (
                <div className="px-3 py-3 mb-2 bg-white/5 rounded-xl border border-white/5">
                  <p className="text-[11px] text-white/60 italic leading-relaxed font-serif">{server.description}</p>
                </div>
              )}
              <button className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-white/60 hover:bg-blue-600 hover:text-white transition-all duration-300 group border border-transparent hover:border-blue-400/30">
                <span className="text-sm font-bold tracking-tight">Boost de serveur</span>
                <Shield className="w-4 h-4 opacity-40 group-hover:opacity-100" />
              </button>
              <div className="h-[1px] bg-white/5 my-1 mx-2" />
              <button 
                onClick={() => {
                  setShowInviteModal(true);
                  setShowServerMenu(false);
                }}
                className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-white/60 hover:bg-blue-600 hover:text-white transition-all duration-300 group border border-transparent hover:border-blue-400/30"
              >
                <span className="text-sm font-bold tracking-tight">Inviter des gens</span>
                <UserPlus className="w-4 h-4 opacity-40 group-hover:opacity-100" />
              </button>
              {(isOwner || hasPermission(server.id, ServerPermission.MANAGE_SERVER)) && (
                <button 
                  onClick={() => {
                    (window as any).openServerSettings?.();
                    setShowServerMenu(false);
                  }}
                  className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-white/60 hover:bg-blue-600 hover:text-white transition-all duration-300 group border border-transparent hover:border-blue-400/30"
                >
                  <span className="text-sm font-bold tracking-tight">Paramètres du serveur</span>
                  <Settings className="w-4 h-4 opacity-40 group-hover:opacity-100" />
                </button>
              )}
              {isOwner && (
                <button 
                  onClick={() => {
                    if (window.confirm(`Supprimer le serveur ${server.name} ? Cette action est irréversible.`)) {
                      deleteServer(server.id);
                    }
                    setShowServerMenu(false);
                  }}
                  className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-red-400 hover:bg-red-500 hover:text-white transition-all duration-300 group border border-transparent hover:border-red-400/30"
                >
                  <span className="text-sm font-bold tracking-tight">Supprimer le serveur</span>
                  <Trash2 className="w-4 h-4 opacity-40 group-hover:opacity-100" />
                </button>
              )}
              <button className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-white/60 hover:bg-blue-600 hover:text-white transition-all duration-300 group border border-transparent hover:border-blue-400/30">
                <span className="text-sm font-bold tracking-tight">Créer un salon</span>
                <Plus className="w-4 h-4 opacity-40 group-hover:opacity-100" />
              </button>
              <div className="h-[1px] bg-white/5 my-1 mx-2" />
              <button className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-red-400 hover:bg-red-500 hover:text-white transition-all duration-300 group border border-transparent hover:border-red-400/30">
                <span className="text-sm font-bold tracking-tight">Quitter le serveur</span>
                <LogOut className="w-4 h-4 opacity-40 group-hover:opacity-100" />
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Channels List */}
      <div className="flex-1 overflow-y-auto py-6 px-3 space-y-6 no-scrollbar">
        {server.categories.map(category => (
          <div key={category.id} className="space-y-2">
            <div className="px-2 flex items-center justify-between group cursor-pointer">
              <div className="flex items-center gap-1 text-white/30 hover:text-white transition-all duration-300">
                <ChevronDown className="w-3 h-3" />
                <span className="text-[11px] font-black uppercase tracking-[0.2em] italic font-serif">{category.name}</span>
              </div>
              <div className="flex items-center gap-2">
                {(isOwner || hasPermission(server.id, ServerPermission.MANAGE_CHANNELS)) && (
                  <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-all duration-300">
                    <button 
                      onClick={(e) => {
                        e.stopPropagation();
                        (window as any).openCreateChannel?.(server.id, category.id);
                      }}
                      className="text-white/20 hover:text-white transition-all duration-300"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                    <button 
                      onClick={(e) => {
                        e.stopPropagation();
                        if (window.confirm(`Supprimer la catégorie ${category.name} et tous ses salons ?`)) {
                          deleteCategory(server.id, category.id);
                        }
                      }}
                      className="text-white/20 hover:text-red-400 transition-all duration-300"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>
            </div>

            <div className="space-y-1">
              {category.channels.map(channel => (
                <div key={channel.id}>
                  <motion.div
                    whileHover={{ x: 4 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => {
                      setActiveServerId(server.id);
                      setActiveChannelId(channel.id);
                      setActiveDiscussionId(null);
                      if (channel.type === 'voice') {
                        const isInVoice = voiceParticipants[channel.id]?.includes(user?.id || '');
                        if (!isInVoice) {
                          joinVoice(server.id, channel.id);
                        }
                      }
                    }}
                    className={cn(
                      "w-full px-3 py-2 rounded-xl flex items-center justify-between group transition-all duration-300 cursor-pointer border border-transparent",
                      activeChannelId === channel.id 
                        ? "bg-blue-600/20 text-white border-blue-500/30 shadow-[0_0_15px_rgba(37,99,235,0.1)]" 
                        : "text-white/40 hover:bg-white/5 hover:text-white hover:border-white/5"
                    )}
                  >
                    <div className="flex items-center gap-3 truncate">
                      {channel.type === 'text' ? (
                        <Hash className={cn("w-5 h-5", activeChannelId === channel.id ? "text-blue-400" : "text-white/20")} />
                      ) : channel.type === 'voice' ? (
                        <Volume2 className={cn("w-5 h-5", activeChannelId === channel.id ? "text-blue-400" : "text-white/20")} />
                      ) : (
                        <MessageSquare className={cn("w-5 h-5", activeChannelId === channel.id ? "text-blue-400" : "text-white/20")} />
                      )}
                      <span className="font-bold tracking-tight truncate">{channel.name}</span>
                    </div>
                    {(isOwner || hasPermission(server.id, ServerPermission.MANAGE_CHANNELS)) && (
                      <button 
                        onClick={(e) => {
                          e.stopPropagation();
                          if (window.confirm(`Supprimer le salon #${channel.name} ?`)) {
                            deleteChannel(server.id, channel.id);
                          }
                        }}
                        className="opacity-0 group-hover:opacity-100 p-1 hover:text-red-400 transition-all duration-300"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </motion.div>

                  {/* Voice Participants */}
                  {channel.type === 'voice' && voiceParticipants[channel.id]?.length > 0 && (
                    <div className="ml-10 mt-2 space-y-2">
                      <AnimatePresence>
                        {voiceParticipants[channel.id].map(participantId => {
                          const participant = users.find(u => u.id === participantId);
                          const bot = availableBots.find(b => b.id === participantId);
                          const name = participant?.name || bot?.name || participantId.split('@')[0];
                          const avatar = participant?.avatar || bot?.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${participantId}`;
                          
                          return (
                            <motion.div 
                              key={participantId}
                              initial={{ opacity: 0, x: -10 }}
                              animate={{ opacity: 1, x: 0 }}
                              exit={{ opacity: 0, x: -10 }}
                              className="flex items-center gap-3 py-1.5 group/participant"
                            >
                              <div className="relative">
                                <img 
                                  src={avatar} 
                                  alt="" 
                                  className={cn(
                                    "w-7 h-7 rounded-full transition-all duration-300 border border-white/10",
                                    speakingParticipants[participantId] 
                                      ? 'ring-2 ring-green-500 scale-110 shadow-[0_0_10px_rgba(34,197,94,0.5)]' 
                                      : ''
                                  )}
                                />
                                {speakingParticipants[participantId] && (
                                  <motion.div 
                                    layoutId={`speaking-${participantId}`}
                                    className="absolute -inset-1 rounded-full border-2 border-green-500 animate-pulse"
                                  />
                                )}
                              </div>
                              <span className={cn(
                                "text-sm transition-all duration-300 truncate tracking-tight",
                                speakingParticipants[participantId] ? 'text-white font-black' : 'text-white/40'
                              )}>
                                {name}
                              </span>
                              {speakingParticipants[participantId] && (
                                <div className="ml-auto">
                                  <VoiceWaveform 
                                    volume={participantVolumes[participantId] || 0} 
                                    isSpeaking={true} 
                                  />
                                </div>
                              )}
                            </motion.div>
                          );
                        })}
                      </AnimatePresence>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Voice Status Panel */}
      <AnimatePresence>
        {activeVoiceChannel && (
          <motion.div 
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="bg-[#0a0a1a]/80 backdrop-blur-2xl border-t border-white/5 px-4 py-4 space-y-3"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-green-400">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse shadow-[0_0_10px_rgba(34,197,94,0.8)]" />
                <span className="text-[12px] font-black uppercase tracking-widest">Connecté</span>
              </div>
              <button 
                onClick={() => leaveVoice(server.id, activeVoiceChannel.id)}
                className="p-2 text-white/40 hover:bg-red-500 hover:text-white rounded-xl transition-all duration-300 border border-transparent hover:border-red-400/30"
                title="Déconnexion"
              >
                <PhoneOff className="w-4 h-4" />
              </button>
            </div>
            <div className="text-[11px] text-white/40 truncate font-bold tracking-tight">
              {activeVoiceChannel.name} / {server.name}
            </div>
            
            <div className="flex items-center gap-2">
              <button 
                onClick={() => isScreenSharing ? stopScreenShare(server.id, activeVoiceChannel.id) : startScreenShare(server.id, activeVoiceChannel.id)}
                className={cn(
                  "flex-1 flex items-center justify-center gap-2 py-2 text-[11px] font-black uppercase tracking-widest rounded-xl transition-all duration-300 border",
                  isScreenSharing 
                    ? "bg-green-500 text-white border-green-400/30 shadow-[0_0_15px_rgba(34,197,94,0.3)]" 
                    : "bg-white/5 hover:bg-white/10 text-white border-white/5 hover:border-white/10"
                )}
              >
                <Monitor className="w-4 h-4" />
                Écran
              </button>
              <button 
                onClick={() => isCameraOn ? stopCamera(server.id, activeVoiceChannel.id) : startCamera(server.id, activeVoiceChannel.id)}
                className={cn(
                  "flex-1 flex items-center justify-center gap-2 py-2 text-[11px] font-black uppercase tracking-widest rounded-xl transition-all duration-300 border",
                  isCameraOn 
                    ? "bg-green-500 text-white border-green-400/30 shadow-[0_0_15px_rgba(34,197,94,0.3)]" 
                    : "bg-white/5 hover:bg-white/10 text-white border-white/5 hover:border-white/10"
                )}
              >
                <Camera className="w-4 h-4" />
                Vidéo
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* User Control Panel */}
      <motion.div 
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="h-16 bg-[#0a0a1a]/90 backdrop-blur-2xl px-3 flex items-center gap-2 border-t border-white/5"
      >
        <div className="flex items-center gap-3 p-1.5 hover:bg-white/5 rounded-xl flex-1 cursor-pointer transition-all duration-300 group min-w-0 border border-transparent hover:border-white/5">
          <div className="relative flex-shrink-0">
            <img 
              src={user?.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user?.id}`} 
              alt="" 
              className={cn(
                "w-9 h-9 rounded-full transition-all duration-300 border border-white/10",
                speakingParticipants[user?.id || ''] ? 'ring-2 ring-green-500 scale-105 shadow-[0_0_10px_rgba(34,197,94,0.5)]' : ''
              )} 
            />
            <div className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 bg-green-500 border-[3px] border-[#0a0a1a] rounded-full shadow-lg" />
          </div>
          <div className="flex flex-col min-w-0">
            <span className="text-sm font-black text-white truncate leading-none tracking-tight">{user?.name}</span>
            <div className="flex items-center gap-2 mt-1">
              <span className="text-[10px] text-white/40 truncate leading-none font-bold tracking-tight">
                {speakingParticipants[user?.id || ''] ? 'Parle...' : (
                  user?.customStatus?.text ? (
                    <span className="flex items-center gap-1">
                      <span>{user.customStatus.emoji}</span>
                      <span className="truncate">{user.customStatus.text}</span>
                    </span>
                  ) : 'En ligne'
                )}
              </span>
              <div className="flex items-center gap-0.5 bg-blue-500/10 px-1 rounded border border-blue-500/20">
                <Gem className="w-2.5 h-2.5 text-blue-400" />
                <span className="text-[10px] font-black text-blue-400 tracking-tighter">{user?.diamonds || 0}</span>
              </div>
            </div>
          </div>
        </div>
        
        <div className="flex items-center gap-1">
          <button 
            onClick={toggleMute}
            className={cn(
              "p-2 rounded-xl transition-all duration-300 hover:scale-110 active:scale-95 border border-transparent",
              isMuted 
                ? "text-red-400 bg-red-500/10 border-red-500/20" 
                : "text-white/40 hover:bg-white/5 hover:text-white hover:border-white/5"
            )}
            title={isMuted ? "Réactiver le micro" : "Couper le micro"}
          >
            {isMuted ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
          </button>
          <button 
            onClick={toggleDeafen}
            className={cn(
              "p-2 rounded-xl transition-all duration-300 hover:scale-110 active:scale-95 border border-transparent",
              isDeafened 
                ? "text-red-400 bg-red-500/10 border-red-500/20" 
                : "text-white/40 hover:bg-white/5 hover:text-white hover:border-white/5"
            )}
            title={isDeafened ? "Désactiver le mode sourd" : "Mode sourd"}
          >
            {isDeafened ? <VolumeX className="w-5 h-5" /> : <Headphones className="w-5 h-5" />}
          </button>
        </div>
      </motion.div>
    </div>
  );
};
