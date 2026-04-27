import React, { useState, useEffect, useRef } from 'react';
import { useChat } from '../context/ChatContext';
import { Mic, MicOff, Headphones, Monitor, Camera, Phone, PhoneOff, MoreVertical, Grid, Volume2, VolumeX, Music, MessageSquare, X, Pause, Play, Signal, Shield, Youtube, Search, Smile, Send, Maximize2, Minimize2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useAuth } from '../context/AuthContext';
import { cn } from '../lib/utils';
import { VoiceWaveform } from './VoiceWaveform';
import { extractYoutubeId } from '../lib/youtube';
import { Message } from '../lib/mock-data';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

interface LocalStreamPreviewProps {
  stream: MediaStream | null;
}

const LocalStreamPreview: React.FC<LocalStreamPreviewProps> = ({ stream }) => {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (videoRef.current && stream) {
      videoRef.current.srcObject = stream;
      videoRef.current.play().catch(err => console.error("Local video play error:", err));
    }
  }, [stream]);

  if (!stream) return (
    <div className="w-full h-full flex items-center justify-center bg-[#1E1F22]">
      <div className="w-8 h-8 border-2 border-[#5865F2] border-t-transparent rounded-full animate-spin" />
    </div>
  );

  return (
    <video
      ref={videoRef}
      autoPlay
      muted
      playsInline
      className="w-full h-full object-contain bg-black transition-opacity duration-500"
      onLoadedData={(e) => (e.currentTarget.style.opacity = '1')}
      style={{ opacity: 0 }}
    />
  );
};

const YoutubePlayer: React.FC<{ videoId: string }> = ({ videoId }) => {
  return (
    <div className="w-full h-full bg-black rounded-2xl overflow-hidden relative group">
      <iframe
        width="100%"
        height="100%"
        src={`https://www.youtube.com/embed/${videoId}?autoplay=1&mute=0&controls=1`}
        title="YouTube video player"
        frameBorder="0"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
        allowFullScreen
        className="w-full h-full"
      />
      <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity">
        <div className="bg-black/60 backdrop-blur-md px-3 py-1.5 rounded-full text-white text-xs font-bold flex items-center gap-2 border border-white/10">
          <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse" />
          EN DIRECT DE YOUTUBE
        </div>
      </div>
    </div>
  );
};

interface VoiceCallViewProps {
  channelId: string;
}

export const VoiceCallView: React.FC<VoiceCallViewProps> = ({ channelId }) => {
  const { 
    voiceParticipants, 
    speakingParticipants, 
    joinVoice,
    leaveVoice, 
    activeServerId, 
    activeChannelId,
    servers,
    startScreenShare,
    stopScreenShare,
    startCamera,
    stopCamera,
    isScreenSharing,
    isCameraOn,
    remoteScreens,
    remoteCameras,
    screenStream,
    cameraStream,
    participantVolumes,
    audioVolumes,
    setAudioVolume,
    isMuted,
    toggleMute,
    isDeafened,
    toggleDeafen,
    isHeld,
    toggleHold,
    playSound,
    users,
    availableBots,
    melodyStreaming,
    youtubeVideoId,
    playYoutube,
    stopYoutube,
    skipYoutube,
    messages,
    sendMessage,
    sendVoiceReaction,
    audioQuality,
    setAudioQuality,
    currentBitrate,
    noiseSuppression,
    setNoiseSuppression,
    echoCancellation,
    setEchoCancellation,
    autoGainControl,
    setAutoGainControl,
    musicMode,
    setMusicMode
  } = useChat();
  const { user } = useAuth();
  const participants = voiceParticipants[channelId] || [];
  const server = servers.find(s => s.id === activeServerId);

  const [showSoundboard, setShowSoundboard] = useState(false);
  const [soundboardTab, setSoundboardTab] = useState<'sounds' | 'youtube'>('sounds');
  const [showYoutubeInput, setShowYoutubeInput] = useState(false);
  const [ytInput, setYtInput] = useState('');
  const [showSettings, setShowSettings] = useState(false);
  const [showParticipants, setShowParticipants] = useState(false);
  const [callDuration, setCallDuration] = useState(0);
  const [isRecording, setIsRecording] = useState(false);
  const [showChat, setShowChat] = useState(false);
  const [viewMode, setViewMode] = useState<'grid' | 'focus'>('grid');
  const [focusId, setFocusId] = useState<string | null>(null);
  const [reactions, setReactions] = useState<{ id: string; emoji: string; x: number; y: number; userId: string }[]>([]);
  const [showReactionPicker, setShowReactionPicker] = useState(false);
  const [chatInput, setChatInput] = useState('');

  const sendReaction = (emoji: string) => {
    if (activeServerId && activeChannelId) {
      sendVoiceReaction(activeServerId, activeChannelId, emoji);
    }
    // Also show locally immediately
    const id = Math.random().toString(36).substr(2, 9);
    const x = 20 + Math.random() * 60;
    setReactions(prev => [...prev, { id, emoji, x, y: 100, userId: user?.id || '' }]);
    setTimeout(() => {
      setReactions(prev => prev.filter(r => r.id !== id));
    }, 3000);
  };

  useEffect(() => {
    const handleVoiceReaction = (e: any) => {
      const { userId, emoji } = e.detail;
      const id = Math.random().toString(36).substr(2, 9);
      const x = 20 + Math.random() * 60;
      setReactions(prev => [...prev, { id, emoji, x, y: 100, userId }]);
      setTimeout(() => {
        setReactions(prev => prev.filter(r => r.id !== id));
      }, 3000);
    };

    window.addEventListener('voice_reaction', handleVoiceReaction);
    return () => window.removeEventListener('voice_reaction', handleVoiceReaction);
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      setCallDuration(prev => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const formatDuration = (seconds: number) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    return [h > 0 ? h : null, m, s]
      .filter(x => x !== null)
      .map(x => x!.toString().padStart(2, '0'))
      .join(':');
  };

  const isMeInCall = participants.includes(user?.id || '');

  if (!isMeInCall) {
    return (
      <div className="flex-1 bg-[#1E1F22] flex flex-col items-center justify-center relative overflow-hidden">
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-[-20%] left-[-10%] w-[60%] h-[60%] bg-[#5865F2]/5 blur-[120px] rounded-full" />
          <div className="absolute bottom-[-20%] right-[-10%] w-[60%] h-[60%] bg-[#23A559]/5 blur-[120px] rounded-full" />
        </div>
        <div className="z-10 text-center flex flex-col items-center">
          <div className="w-24 h-24 bg-[#2B2D31] rounded-full flex items-center justify-center mb-6 shadow-2xl border border-white/5">
            <Phone className="w-10 h-10 text-[#5865F2]" />
          </div>
          <h2 className="text-2xl font-bold text-white mb-2">Salon Vocal</h2>
          <p className="text-[#B5BAC1] mb-8 max-w-md">
            Rejoignez ce salon pour discuter avec les autres membres du serveur.
          </p>
          <button
            onClick={() => activeServerId && joinVoice(activeServerId, channelId)}
            className="bg-[#23A559] hover:bg-[#1A7C43] text-white font-bold py-3 px-8 rounded-xl transition-all active:scale-95 shadow-lg shadow-green-500/20 flex items-center gap-3"
          >
            <Phone className="w-5 h-5" />
            Rejoindre l'appel
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 bg-[#1E1F22] flex flex-col relative overflow-hidden">
      {/* Background Ambient Glow */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-20%] left-[-10%] w-[60%] h-[60%] bg-[#5865F2]/5 blur-[120px] rounded-full" />
        <div className="absolute bottom-[-20%] right-[-10%] w-[60%] h-[60%] bg-[#23A559]/5 blur-[120px] rounded-full" />
      </div>

      {/* Top Info Bar */}
      <div className="h-14 px-4 sm:px-6 flex items-center justify-between bg-black/20 backdrop-blur-md border-b border-white/5 relative z-20">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse shadow-[0_0_10px_rgba(34,197,94,0.8)]" />
            <span className="text-xs font-black text-white uppercase tracking-widest">Appel en cours</span>
          </div>
          <div className="h-4 w-[1px] bg-white/10" />
          <span className="text-xs font-mono text-white/60 tracking-widest">{formatDuration(callDuration)}</span>
        </div>

        <div className="flex items-center gap-4">
          {isRecording && (
            <motion.div 
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              className="flex items-center gap-2 px-3 py-1 bg-red-500/10 border border-red-500/20 rounded-full"
            >
              <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse" />
              <span className="text-[10px] font-black text-red-500 uppercase tracking-widest">Enregistrement</span>
            </motion.div>
          )}
          <div className="flex items-center gap-3 bg-white/5 px-3 py-1.5 rounded-xl border border-white/5">
            <div className="flex items-center gap-1.5">
              <Signal className={cn(
                "w-3.5 h-3.5",
                currentBitrate > 128 ? "text-purple-400" : currentBitrate > 64 ? "text-green-400" : "text-yellow-400"
              )} />
              <div className="flex flex-col">
                <span className="text-[9px] font-black text-white/40 uppercase tracking-widest leading-none">14ms</span>
                <span className={cn(
                  "text-[8px] font-mono uppercase tracking-tighter leading-none mt-1 font-bold",
                  currentBitrate > 128 ? "text-purple-400" : currentBitrate > 64 ? "text-green-400" : "text-yellow-400"
                )}>{currentBitrate}kbps</span>
              </div>
            </div>
            {currentBitrate >= 128 && (
              <div className="px-1.5 py-0.5 bg-purple-500/20 border border-purple-500/30 rounded text-[7px] font-black text-purple-400 uppercase tracking-widest">
                Hi-Fi
              </div>
            )}
          </div>
          <button 
            onClick={() => setViewMode(viewMode === 'grid' ? 'focus' : 'grid')}
            className={cn(
              "p-2 rounded-xl transition-all duration-300 border",
              viewMode === 'focus' ? "bg-purple-600 border-purple-400/30 text-white" : "bg-white/5 border-white/5 text-white/40 hover:text-white hover:bg-white/10"
            )}
            title="Changer de vue"
          >
            {viewMode === 'grid' ? <Maximize2 className="w-4 h-4" /> : <Minimize2 className="w-4 h-4" />}
          </button>
          <button 
            onClick={() => {
              setShowChat(!showChat);
              if (!showChat) setShowParticipants(false);
            }}
            className={cn(
              "p-2 rounded-xl transition-all duration-300 border",
              showChat ? "bg-blue-600 border-blue-400/30 text-white" : "bg-white/5 border-white/5 text-white/40 hover:text-white hover:bg-white/10"
            )}
          >
            <MessageSquare className="w-4 h-4" />
          </button>
          <button 
            onClick={() => {
              setShowParticipants(!showParticipants);
              if (!showParticipants) setShowChat(false);
            }}
            className={cn(
              "p-2 rounded-xl transition-all duration-300 border",
              showParticipants ? "bg-blue-600 border-blue-400/30 text-white" : "bg-white/5 border-white/5 text-white/40 hover:text-white hover:bg-white/10"
            )}
          >
            <Grid className="w-4 h-4" />
          </button>
          <button 
            onClick={() => setShowSettings(!showSettings)}
            className={cn(
              "p-2 rounded-xl transition-all duration-300 border",
              showSettings ? "bg-white/10 border-white/20 text-white" : "bg-white/5 border-white/5 text-white/40 hover:text-white hover:bg-white/10"
            )}
          >
            <MoreVertical className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="flex-1 flex flex-col lg:flex-row overflow-hidden relative z-10">
        {/* Participants Grid */}
        <div className="flex-1 p-2 sm:p-4 overflow-y-auto relative custom-scrollbar flex flex-col items-center justify-center">
          <div className={cn(
            "grid gap-2 sm:gap-4 w-full transition-all duration-500",
            viewMode === 'focus' ? "grid-cols-1 lg:grid-cols-4 h-full" : 
            (participants.length === 1 && !youtubeVideoId) ? "grid-cols-1 max-w-5xl mx-auto" : 
            (participants.length === 2 && !youtubeVideoId) ? "grid-cols-1 sm:grid-cols-2 max-w-6xl mx-auto" :
            (participants.length <= 4 && !youtubeVideoId) ? "grid-cols-1 sm:grid-cols-2 max-w-6xl mx-auto" :
            youtubeVideoId ? "grid-cols-1 lg:grid-cols-3 max-w-full" :
            "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
          )}>
            {/* YouTube Player if active */}
            {youtubeVideoId && (
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className={cn(
                  "aspect-video w-full",
                  viewMode === 'focus' ? "lg:col-span-3" : "lg:col-span-2"
                )}
              >
                <YoutubePlayer videoId={youtubeVideoId} />
              </motion.div>
            )}

            {participants
              .filter(pId => viewMode === 'grid' || pId === focusId || (focusId === null && pId === participants[0]))
              .map(participantId => {
                const isMe = participantId === user?.id;
                const isSpeaking = speakingParticipants[participantId];
                const hasRemoteScreen = !!remoteScreens[participantId];
                const hasRemoteCamera = !!remoteCameras[participantId];

                return (
                  <motion.div 
                    key={participantId}
                    layout
                    initial={{ scale: 0.8, opacity: 0, rotate: -5 }}
                    animate={{ scale: 1, opacity: 1, rotate: 0 }}
                    exit={{ scale: 0.8, opacity: 0, rotate: 5 }}
                    transition={{ type: "spring", stiffness: 300, damping: 25 }}
                    onClick={() => setFocusId(participantId)}
                    className={cn(
                      "aspect-video w-full bg-[#313338] rounded-xl flex flex-col items-center justify-center relative group overflow-hidden border-2 transition-all duration-300 cursor-pointer",
                      isSpeaking ? "border-[#23A559] shadow-[0_0_30px_rgba(35,165,89,0.3)] scale-[1.02]" : "border-transparent hover:border-[#5865F2]/50",
                      viewMode === 'focus' && !youtubeVideoId ? "lg:col-span-3 h-full" : ""
                    )}
                  >
                    {/* Reactions Layer */}
                    <div className="absolute inset-0 z-40 pointer-events-none overflow-hidden">
                      <AnimatePresence>
                        {reactions.filter(r => r.userId === participantId).map(reaction => (
                          <motion.div
                            key={reaction.id}
                            initial={{ y: 100, opacity: 0, scale: 0.5, x: `${reaction.x}%` }}
                            animate={{ y: -200, opacity: [0, 1, 1, 0], scale: [0.5, 1.5, 1.5, 1] }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 3, ease: "easeOut" }}
                            className="absolute bottom-0 text-4xl"
                          >
                            {reaction.emoji}
                          </motion.div>
                        ))}
                      </AnimatePresence>
                    </div>

                    {participantId === 'bot_music' && melodyStreaming && (
                  <div className="absolute inset-0 z-30 pointer-events-none">
                    <div className="absolute inset-0 bg-[#5865F2]/10 animate-pulse" />
                    <div className="absolute top-4 right-4 flex items-center gap-2 px-3 py-1.5 bg-[#5865F2] border border-white/20 rounded-full shadow-[0_0_20px_rgba(88,101,242,0.5)] animate-bounce">
                      <div className="w-2 h-2 bg-white rounded-full animate-ping" />
                      <span className="text-[10px] font-black text-white uppercase tracking-widest flex items-center gap-1">
                        <motion.span
                          animate={{ opacity: [1, 0.5, 1] }}
                          transition={{ duration: 1, repeat: Infinity }}
                        >
                          Streaming Skyrock
                        </motion.span>
                      </span>
                    </div>
                    <div className="absolute bottom-4 left-4 right-4 flex justify-center">
                      <div className="flex gap-1 items-end h-4">
                        {[1, 2, 3, 4, 5].map((i) => (
                          <motion.div
                            key={i}
                            animate={{ height: [4, 16, 4] }}
                            transition={{ duration: 0.5, repeat: Infinity, delay: i * 0.1 }}
                            className="w-1 bg-[#5865F2] rounded-full"
                          />
                        ))}
                      </div>
                    </div>
                  </div>
                )}
                <div className="relative w-full h-full flex items-center justify-center">
                  {isMe && isHeld && (
                    <div className="absolute inset-0 z-20 bg-[#1E1F22]/90 backdrop-blur-sm flex flex-col items-center justify-center">
                      <Pause className="w-16 h-16 text-[#F23F42] mb-4 animate-pulse" />
                      <span className="text-xl font-bold text-white uppercase tracking-widest">En Attente</span>
                    </div>
                  )}
                  
                  {/* Remote Media Rendering */}
                  {participantId === 'melody' && melodyStreaming ? (
                    <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-purple-900/40 to-blue-900/40 backdrop-blur-md">
                      <div className="relative">
                        <motion.div
                          animate={{ 
                            scale: [1, 1.2, 1],
                            rotate: [0, 10, -10, 0]
                          }}
                          transition={{ duration: 2, repeat: Infinity }}
                          className="w-32 h-32 rounded-full bg-gradient-to-tr from-purple-500 to-blue-500 flex items-center justify-center shadow-[0_0_30px_rgba(168,85,247,0.5)]"
                        >
                          <Music className="w-16 h-16 text-white" />
                        </motion.div>
                        {/* Pulse rings */}
                        {[1, 2, 3].map((i) => (
                          <motion.div
                            key={i}
                            initial={{ scale: 1, opacity: 0.5 }}
                            animate={{ scale: 2, opacity: 0 }}
                            transition={{ duration: 2, repeat: Infinity, delay: i * 0.6 }}
                            className="absolute inset-0 rounded-full border-2 border-purple-500/30"
                          />
                        ))}
                      </div>
                      <div className="mt-8 flex items-end gap-1 h-12">
                        {[...Array(12)].map((_, i) => (
                          <motion.div
                            key={i}
                            animate={{ height: [8, 48, 8] }}
                            transition={{ 
                              duration: 0.5 + Math.random() * 0.5, 
                              repeat: Infinity, 
                              delay: i * 0.05 
                            }}
                            className="w-1.5 bg-gradient-to-t from-purple-500 to-blue-400 rounded-full"
                          />
                        ))}
                      </div>
                      <div className="mt-4 px-4 py-1.5 bg-white/5 backdrop-blur-md rounded-full border border-white/10">
                        <span className="text-[10px] font-black text-white/60 uppercase tracking-[0.2em] animate-pulse">Streaming Hi-Fi Audio</span>
                      </div>
                    </div>
                  ) : hasRemoteScreen ? (
                    <div className="w-full h-full relative bg-black">
                      <img 
                        src={remoteScreens[participantId]} 
                        alt="Remote Screen" 
                        className="w-full h-full object-contain"
                      />
                      {hasRemoteCamera && (
                        <div className="absolute bottom-2 right-2 w-1/4 aspect-video rounded-lg overflow-hidden border border-white/20 shadow-xl z-10">
                          <img 
                            src={remoteCameras[participantId]} 
                            alt="Remote Camera" 
                            className="w-full h-full object-cover"
                          />
                        </div>
                      )}
                    </div>
                  ) : hasRemoteCamera ? (
                    <img 
                      src={remoteCameras[participantId]} 
                      alt="Remote Camera" 
                      className="w-full h-full object-contain bg-black"
                    />
                  ) : isMe && (isScreenSharing || isCameraOn) ? (
                    <div className="w-full h-full bg-[#1E1F22] relative">
                      {isScreenSharing && isCameraOn ? (
                        <div className="w-full h-full relative bg-black">
                          <LocalStreamPreview stream={screenStream} />
                          <div className="absolute bottom-2 right-2 w-1/4 aspect-video rounded-lg overflow-hidden border border-white/20 shadow-xl z-10">
                            <LocalStreamPreview stream={cameraStream} />
                          </div>
                        </div>
                      ) : (
                        <LocalStreamPreview stream={isScreenSharing ? screenStream : cameraStream} />
                      )}
                      <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none bg-black/20">
                        {isScreenSharing ? (
                          <Monitor className="w-12 h-12 text-[#5865F2] mb-2 animate-pulse" />
                        ) : (
                          <Camera className="w-12 h-12 text-[#23A559] mb-2 animate-pulse" />
                        )}
                        <span className="text-xs font-bold text-white drop-shadow-md">
                          {isScreenSharing && isCameraOn ? "Écran + Caméra" : isScreenSharing ? "Vous partagez votre écran" : "Votre caméra est activée"}
                        </span>
                      </div>
                    </div>
                  ) : (
                    <motion.img 
                      animate={{ 
                        scale: isSpeaking ? [1, 1.1, 1] : 1,
                      }}
                      transition={{ 
                        repeat: isSpeaking ? Infinity : 0, 
                        duration: 0.5 
                      }}
                      src={users.find(u => u.id === participantId)?.avatar || availableBots.find(b => b.id === participantId)?.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${participantId}`} 
                      alt="" 
                      className={cn(
                        "w-24 h-24 rounded-full shadow-2xl transition-all duration-300 object-cover",
                        isSpeaking && "ring-4 ring-[#23A559]"
                      )}
                    />
                  )}
                  
                  {isSpeaking && !hasRemoteScreen && !hasRemoteCamera && (
                    <motion.div 
                      initial={{ scale: 0.8, opacity: 0.5 }}
                      animate={{ scale: 1.5, opacity: 0 }}
                      transition={{ repeat: Infinity, duration: 1 }}
                      className="absolute inset-0 rounded-full border-4 border-[#23A559]"
                    />
                  )}
                </div>
                
                <div className="mt-4 flex flex-col items-center">
                  <span className="text-white font-bold text-lg">{users.find(u => u.id === participantId)?.name || availableBots.find(b => b.id === participantId)?.name || participantId.split('@')[0]}</span>
                  <div className="flex items-center gap-2 mt-1">
                    {isMe && isMuted && <MicOff className="w-4 h-4 text-[#F23F42]" />}
                    {isMe && isDeafened && <Headphones className="w-4 h-4 text-[#F23F42]" />}
                  </div>
                </div>
                
                <div className="absolute bottom-4 left-4 flex items-center gap-2">
                  <div className="bg-black/60 backdrop-blur-md px-2 py-0.5 rounded text-white text-xs font-bold flex items-center gap-1.5">
                    {isSpeaking && <div className="w-2 h-2 bg-[#23A559] rounded-full animate-pulse" />}
                    {users.find(u => u.id === participantId)?.name || availableBots.find(b => b.id === participantId)?.name || participantId.split('@')[0]}
                    <VoiceWaveform 
                      volume={participantVolumes[participantId] || 0} 
                      isSpeaking={isSpeaking} 
                    />
                  </div>
                </div>

                {/* Participant Controls Overlay */}
                {!isMe && (
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3">
                    <div className="bg-[#313338] p-3 rounded-xl border border-[#1e1f22] flex items-center gap-3 shadow-2xl transform translate-y-4 group-hover:translate-y-0 transition-all">
                      <Volume2 className="w-4 h-4 text-[#b5bac1]" />
                      <input 
                        type="range" 
                        min="0" 
                        max="100" 
                        value={audioVolumes[participantId] ?? 100}
                        onChange={(e) => setAudioVolume(participantId, parseInt(e.target.value))}
                        className="w-24 h-1 bg-[#1e1f22] rounded-lg appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-3 [&::-webkit-slider-thumb]:h-3 [&::-webkit-slider-thumb]:bg-white [&::-webkit-slider-thumb]:rounded-full"
                      />
                    </div>
                    <button className="p-3 bg-[#313338] hover:bg-[#4E5058] text-white rounded-xl transition-colors shadow-2xl transform translate-y-4 group-hover:translate-y-0">
                      <MoreVertical className="w-5 h-5" />
                    </button>
                  </div>
                )}
              </motion.div>
            );
          })}
        </div>

        {/* Sidebar for other participants in focus mode */}
        {viewMode === 'focus' && participants.length > 1 && (
          <div className="lg:col-span-1 flex lg:flex-col gap-4 overflow-x-auto lg:overflow-y-auto custom-scrollbar p-2">
            {participants
              .filter(pId => pId !== (focusId || participants[0]))
              .map(participantId => {
                const p = users.find(u => u.id === participantId);
                const bot = availableBots.find(b => b.id === participantId);
                const name = p?.name || bot?.name || participantId.split('@')[0];
                const avatar = p?.avatar || bot?.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${participantId}`;
                const isSpeaking = speakingParticipants[participantId];

                return (
                  <motion.div
                    key={participantId}
                    layout
                    onClick={() => setFocusId(participantId)}
                    className={cn(
                      "flex-shrink-0 w-48 lg:w-full aspect-video bg-[#2B2D31] rounded-xl border-2 transition-all cursor-pointer relative overflow-hidden",
                      isSpeaking ? "border-green-500" : "border-transparent hover:border-white/10"
                    )}
                  >
                    <img src={avatar} className="w-full h-full object-cover opacity-40" alt={name} />
                    <div className="absolute inset-0 flex items-center justify-center">
                      <img src={avatar} className="w-12 h-12 rounded-full border-2 border-white/20" alt={name} />
                    </div>
                    <div className="absolute bottom-2 left-2 bg-black/60 px-2 py-0.5 rounded text-[10px] font-bold text-white">
                      {name}
                    </div>
                  </motion.div>
                );
              })}
          </div>
        )}
      </div>

      {/* Chat Sidebar */}
      <AnimatePresence>
        {showChat && (
          <motion.div
            initial={{ x: 300, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: 300, opacity: 0 }}
            className="fixed inset-y-0 right-0 w-full sm:w-80 bg-[#2B2D31] border-l border-white/5 flex flex-col shadow-2xl z-[60]"
          >
            <div className="p-4 border-b border-white/5 flex items-center justify-between bg-black/20">
              <div className="flex items-center gap-2">
                <MessageSquare className="w-4 h-4 text-blue-400" />
                <span className="text-xs font-black text-white uppercase tracking-widest">Chat du salon</span>
              </div>
              <button onClick={() => setShowChat(false)} className="text-white/40 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>
            
            <div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar">
              {messages.map((msg: Message) => {
                const sender = users.find(u => u.id === msg.senderId);
                return (
                  <div key={msg.id} className="flex gap-3 group">
                    <img src={sender?.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${msg.senderId}`} className="w-8 h-8 rounded-lg flex-shrink-0" alt="" />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-baseline gap-2">
                        <span className="text-xs font-bold text-white">{sender?.name || msg.senderId}</span>
                        <span className="text-[10px] text-white/20">{format(new Date(msg.timestamp), 'HH:mm', { locale: fr })}</span>
                      </div>
                      <p className="text-sm text-white/80 break-words">{msg.content}</p>
                    </div>
                  </div>
                );
              })}
              {messages.length === 0 && (
                <div className="h-full flex flex-col items-center justify-center text-center p-8">
                  <div className="w-12 h-12 bg-white/5 rounded-full flex items-center justify-center mb-4">
                    <MessageSquare className="w-6 h-6 text-white/20" />
                  </div>
                  <p className="text-xs text-white/40 font-medium">Aucun message pour le moment. Soyez le premier à parler !</p>
                </div>
              )}
            </div>

            <div className="p-4 bg-black/20">
              <form 
                onSubmit={(e) => {
                  e.preventDefault();
                  if (chatInput.trim()) {
                    sendMessage(chatInput);
                    setChatInput('');
                  }
                }}
                className="relative"
              >
                <input 
                  type="text"
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  placeholder="Envoyer un message..."
                  className="w-full bg-[#1E1F22] border border-white/5 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500/50 transition-all pr-10"
                />
                <button type="submit" className="absolute right-2 top-1/2 -translate-y-1/2 text-blue-400 hover:text-blue-300">
                  <Send className="w-4 h-4" />
                </button>
              </form>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Participants Sidebar */}
        <AnimatePresence>
          {showParticipants && (
            <motion.div
              initial={{ x: 300, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: 300, opacity: 0 }}
              className="fixed inset-y-0 right-0 w-full sm:w-80 bg-[#2B2D31] border-l border-white/5 flex flex-col shadow-2xl z-[60]"
            >
              <div className="p-4 border-b border-white/5 flex items-center justify-between">
                <span className="text-xs font-black text-white uppercase tracking-widest">Participants ({participants.length})</span>
                <button onClick={() => setShowParticipants(false)} className="text-white/40 hover:text-white">
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto p-4 space-y-3 custom-scrollbar">
                {participants.map(participantId => {
                  const p = users.find(u => u.id === participantId);
                  const bot = availableBots.find(b => b.id === participantId);
                  const name = p?.name || bot?.name || participantId.split('@')[0];
                  const avatar = p?.avatar || bot?.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${participantId}`;
                  const isSpeaking = speakingParticipants[participantId];
                  
                  return (
                    <div key={participantId} className="flex items-center gap-3 group">
                      <div className="relative">
                        <img 
                          src={avatar} 
                          className={cn(
                            "w-10 h-10 rounded-xl transition-all duration-300 object-cover",
                            isSpeaking ? "ring-2 ring-green-500 ring-offset-2 ring-offset-black/40 scale-105" : "opacity-80"
                          )}
                          alt={name}
                        />
                        {isSpeaking && (
                          <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-500 rounded-full border-2 border-black flex items-center justify-center">
                            <Volume2 className="w-2 h-2 text-white" />
                          </div>
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-bold text-white truncate">{name}</div>
                        <div className="text-[10px] text-white/40 uppercase font-black tracking-widest">
                          {isSpeaking ? 'En train de parler' : 'Connecté'}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Settings Sidebar */}
        <AnimatePresence>
          {showSettings && (
            <motion.div
              initial={{ x: 300, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: 300, opacity: 0 }}
              className="fixed inset-y-0 right-0 w-full sm:w-80 bg-[#2B2D31] border-l border-white/5 flex flex-col shadow-2xl z-[60]"
            >
              <div className="p-4 border-b border-white/5 flex items-center justify-between">
                <span className="text-xs font-black text-white uppercase tracking-widest">Paramètres Vocaux</span>
                <button onClick={() => setShowSettings(false)} className="text-white/40 hover:text-white">
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="p-6 space-y-8 overflow-y-auto custom-scrollbar">
                <div className="space-y-4">
                  <label className="text-[10px] font-black text-white/40 uppercase tracking-widest">Qualité Audio (Bitrate)</label>
                  <div className="flex items-center gap-4">
                    <div className="flex-1 h-1.5 bg-white/10 rounded-full overflow-hidden">
                      <motion.div 
                        initial={{ width: 0 }}
                        animate={{ width: `${(currentBitrate / 256) * 100}%` }}
                        className="h-full bg-gradient-to-r from-blue-500 to-purple-500 shadow-[0_0_10px_rgba(59,130,246,0.5)]"
                      />
                    </div>
                    <span className="text-xs font-mono text-white w-12 text-right">{currentBitrate}k</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {['low', 'medium', 'high', 'ultra'].map((q) => (
                      <button
                        key={q}
                        onClick={() => setAudioQuality(q as any)}
                        className={cn(
                          "px-3 py-2 rounded-lg text-[10px] font-bold uppercase tracking-widest transition-all border",
                          audioQuality === q 
                            ? "bg-blue-600 border-blue-400 text-white shadow-lg" 
                            : "bg-white/5 border-white/5 text-white/40 hover:bg-white/10"
                        )}
                      >
                        {q}
                      </button>
                    ))}
                  </div>
                  <p className="text-[10px] text-white/30 italic">Le bitrate s'adapte dynamiquement pour une qualité optimale.</p>
                </div>

                <div className="space-y-4">
                  <label className="text-[10px] font-black text-white/40 uppercase tracking-widest">Suppression de bruit</label>
                  <button 
                    onClick={() => setNoiseSuppression(!noiseSuppression)}
                    className={cn(
                      "w-full flex items-center justify-between p-3 rounded-xl border transition-all duration-300",
                      noiseSuppression ? "bg-blue-600/10 border-blue-600/30 text-blue-400" : "bg-white/5 border-white/5 text-white/40"
                    )}
                  >
                    <span className="text-sm font-bold">Activée</span>
                    <div className={cn(
                      "w-10 h-5 rounded-full relative transition-all duration-300",
                      noiseSuppression ? "bg-blue-600" : "bg-white/10"
                    )}>
                      <div className={cn(
                        "absolute top-1 w-3 h-3 bg-white rounded-full transition-all duration-300",
                        noiseSuppression ? "left-6" : "left-1"
                      )} />
                    </div>
                  </button>
                </div>

                <div className="space-y-4">
                  <label className="text-[10px] font-black text-white/40 uppercase tracking-widest">Mode de capture</label>
                  <div className="grid grid-cols-2 gap-2">
                    <button className="p-3 bg-blue-600 border border-blue-400/30 rounded-xl text-white text-xs font-bold">Voix</button>
                    <button className="p-3 bg-white/5 border border-white/5 rounded-xl text-white/40 text-xs font-bold hover:bg-white/10">Appuyer (PTT)</button>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* YouTube Input Overlay */}
      <AnimatePresence>
        {showYoutubeInput && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className="absolute bottom-28 left-1/2 -translate-x-1/2 w-96 bg-[#2B2D31]/95 backdrop-blur-xl border border-white/10 rounded-2xl p-4 shadow-2xl z-50"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Youtube className="w-5 h-5 text-[#FF0000]" />
                <span className="text-white font-bold uppercase text-xs tracking-wider">YouTube Music Bot</span>
              </div>
              <button onClick={() => setShowYoutubeInput(false)} className="text-[#B5BAC1] hover:text-white"><X className="w-4 h-4" /></button>
            </div>
            
            <div className="space-y-4">
              <div className="relative">
                <input 
                  type="text"
                  value={ytInput}
                  onChange={(e) => setYtInput(e.target.value)}
                  placeholder="URL ou ID de la vidéo..."
                  className="w-full bg-[#1E1F22] border border-white/5 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-[#5865F2]/50 transition-all pl-10"
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && ytInput) {
                      playYoutube(ytInput);
                      setYtInput('');
                      setShowYoutubeInput(false);
                    }
                  }}
                />
                <Search className="w-4 h-4 text-white/20 absolute left-3 top-1/2 -translate-y-1/2" />
              </div>

              <div className="flex gap-2">
                <button 
                  onClick={() => {
                    if (ytInput) {
                      playYoutube(ytInput);
                      setYtInput('');
                      setShowYoutubeInput(false);
                    }
                  }}
                  className="flex-1 bg-[#5865F2] hover:bg-[#4752C4] text-white font-bold py-2 rounded-xl transition-all active:scale-95 flex items-center justify-center gap-2"
                >
                  <Play className="w-4 h-4" />
                  Jouer
                </button>
                {youtubeVideoId && (
                  <div className="flex gap-2">
                    <button 
                      onClick={() => skipYoutube()}
                      className="bg-[#313338] hover:bg-[#4E5058] text-white font-bold px-4 py-2 rounded-xl transition-all active:scale-95"
                    >
                      Suivant
                    </button>
                    <button 
                      onClick={() => stopYoutube()}
                      className="bg-[#F23F42] hover:bg-[#D83033] text-white font-bold px-4 py-2 rounded-xl transition-all active:scale-95"
                    >
                      Arrêter
                    </button>
                  </div>
                )}
              </div>

              <div className="p-3 bg-white/5 rounded-xl border border-white/5">
                <p className="text-[10px] text-white/40 leading-relaxed">
                  Collez un lien YouTube pour le partager avec tout le monde dans le salon vocal.
                </p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Soundboard Overlay */}
      <AnimatePresence>
        {showSoundboard && (
          <motion.div 
            initial={{ y: 100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 100, opacity: 0 }}
            className="absolute bottom-24 left-1/2 -translate-x-1/2 bg-[#2B2D31] border border-[#1F2023] rounded-xl p-4 shadow-2xl z-50 w-[400px]"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-4">
                <button 
                  onClick={() => setSoundboardTab('sounds')}
                  className={cn(
                    "text-xs font-black uppercase tracking-widest transition-colors",
                    soundboardTab === 'sounds' ? "text-white" : "text-white/40 hover:text-white/60"
                  )}
                >
                  Sons
                </button>
                <button 
                  onClick={() => setSoundboardTab('youtube')}
                  className={cn(
                    "text-xs font-black uppercase tracking-widest transition-colors flex items-center gap-1.5",
                    soundboardTab === 'youtube' ? "text-red-500" : "text-white/40 hover:text-white/60"
                  )}
                >
                  <Youtube className="w-3.5 h-3.5" />
                  YouTube
                </button>
              </div>
              <button onClick={() => setShowSoundboard(false)} className="text-[#B5BAC1] hover:text-white"><X className="w-4 h-4" /></button>
            </div>

            {soundboardTab === 'sounds' ? (
              <div className="grid grid-cols-4 gap-2 max-h-[200px] overflow-y-auto pr-1 custom-scrollbar">
                {server?.soundboard?.map(sound => (
                  <button 
                    key={sound.id} 
                    onClick={() => {
                      playSound(server!.id, sound.id);
                    }}
                    className="aspect-square bg-[#313338] hover:bg-[#3F4147] rounded-lg flex flex-col items-center justify-center transition-all hover:scale-110 active:scale-95 p-2"
                  >
                    <span className="text-2xl mb-1">{sound.emoji}</span>
                    <span className="text-[10px] text-[#B5BAC1] truncate w-full text-center">{sound.name}</span>
                  </button>
                ))}
                {(!server?.soundboard || server.soundboard.length === 0) && (
                  <div className="col-span-4 py-8 text-center text-[#B5BAC1] text-xs">
                    Aucun son disponible sur ce serveur.
                  </div>
                )}
              </div>
            ) : (
              <div className="space-y-4">
                <div className="relative">
                  <input 
                    type="text"
                    value={ytInput}
                    onChange={(e) => setYtInput(e.target.value)}
                    placeholder="URL ou ID de la vidéo..."
                    className="w-full bg-[#1E1F22] border border-white/5 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-[#5865F2]/50 transition-all pl-10"
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && ytInput) {
                        playYoutube(ytInput);
                        setYtInput('');
                        setShowSoundboard(false);
                      }
                    }}
                  />
                  <Search className="w-4 h-4 text-white/20 absolute left-3 top-1/2 -translate-y-1/2" />
                </div>

                <div className="flex gap-2">
                  <button 
                    onClick={() => {
                      if (ytInput) {
                        playYoutube(ytInput);
                        setYtInput('');
                        setShowSoundboard(false);
                      }
                    }}
                    className="flex-1 bg-[#FF0000] hover:bg-[#CC0000] text-white font-bold py-2 rounded-xl transition-all active:scale-95 flex items-center justify-center gap-2"
                  >
                    <Play className="w-4 h-4" />
                    Lancer
                  </button>
                  {youtubeVideoId && (
                    <div className="flex gap-2">
                      <button 
                        onClick={() => skipYoutube()}
                        className="bg-[#313338] hover:bg-[#4E5058] text-white font-bold px-4 py-2 rounded-xl transition-all active:scale-95"
                        title="Passer à la suivante"
                      >
                        Suivant
                      </button>
                      <button 
                        onClick={() => stopYoutube()}
                        className="bg-[#313338] hover:bg-[#4E5058] text-white font-bold px-4 py-2 rounded-xl transition-all active:scale-95"
                      >
                        Stop
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Controls Bar */}
      <div className="h-auto sm:h-24 bg-[#1E1F22]/80 backdrop-blur-xl border-t border-[#1F2023] flex items-center justify-center gap-2 sm:gap-4 px-4 sm:px-6 py-4 sm:py-0 relative z-20 overflow-x-auto no-scrollbar">
        <div className="flex items-center gap-2 sm:gap-3">
          <div className="flex items-center bg-[#2B2D31] rounded-full p-1 gap-1">
            <button 
              onClick={toggleMute}
              className={cn(
                "w-10 h-10 sm:w-12 sm:h-12 rounded-full flex items-center justify-center transition-all",
                isMuted ? "bg-[#F23F42] text-white" : "bg-transparent text-[#DBDEE1] hover:bg-[#3F4147]"
              )}
            >
              {isMuted ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
            </button>
            <button 
              onClick={toggleDeafen}
              className={cn(
                "w-10 h-10 sm:w-12 sm:h-12 rounded-full flex items-center justify-center transition-all",
                isDeafened ? "bg-[#F23F42] text-white" : "bg-transparent text-[#DBDEE1] hover:bg-[#3F4147]"
              )}
            >
              {isDeafened ? <VolumeX className="w-5 h-5" /> : <Headphones className="w-5 h-5" />}
            </button>
          </div>

          <div className="w-[1px] h-6 sm:h-8 bg-[#3F4147] mx-1 sm:mx-2" />

          <button 
            onClick={() => {
              if (isScreenSharing) {
                activeServerId && stopScreenShare(activeServerId, channelId);
              } else {
                activeServerId && startScreenShare(activeServerId, channelId);
              }
            }}
            className={cn(
              "w-10 h-10 sm:w-12 sm:h-12 rounded-full flex items-center justify-center transition-all hover:scale-110",
              isScreenSharing ? "bg-[#23A559] text-white" : "bg-[#313338] text-white hover:bg-[#4E5058]"
            )}
            title={isScreenSharing ? "Arrêter le partage d'écran" : "Partager l'écran"}
          >
            <Monitor className="w-5 h-5" />
          </button>
          <button 
            onClick={() => {
              if (isCameraOn) {
                activeServerId && stopCamera(activeServerId, channelId);
              } else {
                activeServerId && startCamera(activeServerId, channelId);
              }
            }}
            className={cn(
              "w-10 h-10 sm:w-12 sm:h-12 rounded-full flex items-center justify-center transition-all hover:scale-110",
              isCameraOn ? "bg-[#23A559] text-white" : "bg-[#313338] text-white hover:bg-[#4E5058]"
            )}
            title={isCameraOn ? "Désactiver la caméra" : "Activer la caméra"}
          >
            <Camera className="w-5 h-5" />
          </button>
          
          <button 
            onClick={() => setShowSoundboard(!showSoundboard)}
            className={cn(
              "w-10 h-10 sm:w-12 sm:h-12 rounded-full flex items-center justify-center transition-all hover:scale-110",
              showSoundboard ? "bg-[#5865F2] text-white" : "bg-[#313338] text-white hover:bg-[#4E5058]"
            )}
          >
            <Music className="w-5 h-5" />
          </button>

          <button 
            onClick={() => setShowYoutubeInput(!showYoutubeInput)}
            className={cn(
              "w-10 h-10 sm:w-12 sm:h-12 rounded-full flex items-center justify-center transition-all hover:scale-110",
              showYoutubeInput ? "bg-[#FF0000] text-white" : "bg-[#313338] text-white hover:bg-[#4E5058]"
            )}
            title="YouTube Bot"
          >
            <Youtube className="w-5 h-5" />
          </button>

          <div className="relative">
            <button 
              onClick={() => setShowReactionPicker(!showReactionPicker)}
              className={cn(
                "w-10 h-10 sm:w-12 sm:h-12 rounded-full flex items-center justify-center transition-all hover:scale-110",
                showReactionPicker ? "bg-yellow-500 text-white" : "bg-[#313338] text-white hover:bg-[#4E5058]"
              )}
              title="Réactions"
            >
              <Smile className="w-5 h-5" />
            </button>
            <AnimatePresence>
              {showReactionPicker && (
                <motion.div
                  initial={{ opacity: 0, y: 10, scale: 0.9 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 10, scale: 0.9 }}
                  className="absolute bottom-16 left-1/2 -translate-x-1/2 bg-[#2B2D31] border border-white/10 rounded-2xl p-2 shadow-2xl flex gap-1 z-50"
                >
                  {['❤️', '🔥', '😂', '😮', '😢', '👍', '🎉', '🚀'].map(emoji => (
                    <button
                      key={emoji}
                      onClick={() => {
                        sendReaction(emoji);
                        setShowReactionPicker(false);
                      }}
                      className="w-10 h-10 flex items-center justify-center text-xl hover:bg-white/10 rounded-xl transition-colors active:scale-90"
                    >
                      {emoji}
                    </button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <button 
            onClick={toggleHold}
            className={cn(
              "w-10 h-10 sm:w-12 sm:h-12 rounded-full flex items-center justify-center transition-all hover:scale-110",
              isHeld ? "bg-[#F23F42] text-white" : "bg-[#313338] text-white hover:bg-[#4E5058]"
            )}
            title={isHeld ? "Reprendre l'appel" : "Mettre en attente"}
          >
            {isHeld ? <Play className="w-5 h-5" /> : <Pause className="w-5 h-5" />}
          </button>

          <button 
            onClick={() => setIsRecording(!isRecording)}
            className={cn(
              "w-10 h-10 sm:w-12 sm:h-12 rounded-full flex items-center justify-center transition-all hover:scale-110",
              isRecording ? "bg-red-500 text-white animate-pulse" : "bg-[#313338] text-white hover:bg-[#4E5058]"
            )}
            title={isRecording ? "Arrêter l'enregistrement" : "Enregistrer l'appel"}
          >
            <div className={cn("w-3 h-3 rounded-full bg-current", isRecording && "animate-pulse")} />
          </button>

          <button 
            onClick={() => setNoiseSuppression(!noiseSuppression)}
            className={cn(
              "w-10 h-10 sm:w-12 sm:h-12 rounded-full flex items-center justify-center transition-all hover:scale-110",
              noiseSuppression ? "bg-[#23A559] text-white" : "bg-[#313338] text-white hover:bg-[#4E5058]"
            )}
            title={noiseSuppression ? "Désactiver la suppression de bruit" : "Activer la suppression de bruit"}
          >
            <Shield className="w-5 h-5" />
          </button>

          <button 
            onClick={() => activeServerId && leaveVoice(activeServerId, channelId)}
            className="w-14 h-10 sm:w-16 sm:h-12 bg-[#F23F42] hover:bg-[#D83538] text-white rounded-full flex items-center justify-center transition-all hover:scale-110 group"
          >
            <PhoneOff className="w-5 h-5 sm:w-6 sm:h-6 group-hover:rotate-12 transition-transform" />
          </button>

          <div className="w-[1px] h-6 sm:h-8 bg-[#3F4147] mx-1 sm:mx-2" />

          <button 
            onClick={() => {
              setShowParticipants(!showParticipants);
              if (!showParticipants) setShowChat(false);
            }}
            className={cn(
              "w-10 h-10 sm:w-12 sm:h-12 rounded-full flex items-center justify-center transition-all hover:scale-110",
              showParticipants ? "bg-[#5865F2] text-white" : "bg-[#313338] text-white hover:bg-[#4E5058]"
            )}
            title="Participants"
          >
            <Grid className="w-5 h-5" />
          </button>
          <button 
            onClick={() => {
              setShowChat(!showChat);
              if (!showChat) setShowParticipants(false);
            }}
            className={cn(
              "w-10 h-10 sm:w-12 sm:h-12 rounded-full flex items-center justify-center transition-all hover:scale-110",
              showChat ? "bg-[#5865F2] text-white" : "bg-[#313338] text-white hover:bg-[#4E5058]"
            )}
            title="Chat"
          >
            <MessageSquare className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Audio Quality Settings Overlay */}
      <AnimatePresence>
        {showSettings && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="absolute top-20 right-6 w-72 bg-[#1E1F22]/95 backdrop-blur-xl border border-white/10 rounded-2xl p-4 shadow-2xl z-50"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Shield className="w-4 h-4 text-blue-400" />
                <span className="text-xs font-black text-white uppercase tracking-widest">Qualité Audio</span>
              </div>
              <button onClick={() => setShowSettings(false)} className="text-white/40 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-4">
              {/* Audio Quality Section */}
              <div className="space-y-2">
                <div className="flex items-center gap-2 mb-1">
                  <Volume2 className="w-3.5 h-3.5 text-blue-400" />
                  <span className="text-[10px] font-black text-white/40 uppercase tracking-widest">Qualité Audio</span>
                </div>
                {[
                  { id: 'auto', label: 'Automatique', desc: 'S\'adapte au réseau' },
                  { id: 'low', label: 'Basse', desc: '32kbps' },
                  { id: 'medium', label: 'Moyenne', desc: '64kbps' },
                  { id: 'high', label: 'Haute', desc: '128kbps' },
                  { id: 'ultra', label: 'Ultra', desc: '256kbps' },
                ].map((q) => (
                  <button
                    key={q.id}
                    onClick={() => setAudioQuality(q.id as any)}
                    className={cn(
                      "w-full flex items-center justify-between p-2.5 rounded-xl transition-all border",
                      audioQuality === q.id 
                        ? "bg-blue-500/10 border-blue-500/50 text-white" 
                        : "bg-white/5 border-transparent text-white/60 hover:bg-white/10"
                    )}
                  >
                    <div className="text-left">
                      <div className="text-[11px] font-bold">{q.label}</div>
                      <div className="text-[9px] opacity-40">{q.desc}</div>
                    </div>
                    {audioQuality === q.id && <div className="w-1.5 h-1.5 bg-blue-500 rounded-full shadow-[0_0_8px_rgba(59,130,246,0.8)]" />}
                  </button>
                ))}
              </div>

              {/* Advanced Processing Section */}
              <div className="space-y-2 pt-2 border-t border-white/5">
                <div className="flex items-center gap-2 mb-1">
                  <Shield className="w-3.5 h-3.5 text-green-400" />
                  <span className="text-[10px] font-black text-white/40 uppercase tracking-widest">Traitement Audio</span>
                </div>
                
                <button
                  onClick={() => setMusicMode(!musicMode)}
                  className={cn(
                    "w-full flex items-center justify-between p-2.5 rounded-xl transition-all border",
                    musicMode 
                      ? "bg-purple-500/10 border-purple-500/50 text-white" 
                      : "bg-white/5 border-transparent text-white/60 hover:bg-white/10"
                  )}
                >
                  <div className="text-left">
                    <div className="text-[11px] font-bold">Mode Musique</div>
                    <div className="text-[9px] opacity-40">Désactive tout traitement (Hi-Fi)</div>
                  </div>
                  <div className={cn(
                    "w-8 h-4 rounded-full relative transition-colors",
                    musicMode ? "bg-purple-500" : "bg-white/10"
                  )}>
                    <motion.div 
                      animate={{ x: musicMode ? 16 : 2 }}
                      className="absolute top-1 w-2 h-2 bg-white rounded-full"
                    />
                  </div>
                </button>

                {!musicMode && (
                  <>
                    <button
                      onClick={() => setNoiseSuppression(!noiseSuppression)}
                      className="w-full flex items-center justify-between p-2.5 rounded-xl bg-white/5 text-white/60 hover:bg-white/10 transition-all"
                    >
                      <span className="text-[11px] font-bold">Suppression du bruit</span>
                      <div className={cn(
                        "w-8 h-4 rounded-full relative transition-colors",
                        noiseSuppression ? "bg-green-500" : "bg-white/10"
                      )}>
                        <motion.div 
                          animate={{ x: noiseSuppression ? 16 : 2 }}
                          className="absolute top-1 w-2 h-2 bg-white rounded-full"
                        />
                      </div>
                    </button>

                    <button
                      onClick={() => setEchoCancellation(!echoCancellation)}
                      className="w-full flex items-center justify-between p-2.5 rounded-xl bg-white/5 text-white/60 hover:bg-white/10 transition-all"
                    >
                      <span className="text-[11px] font-bold">Annulation d'écho</span>
                      <div className={cn(
                        "w-8 h-4 rounded-full relative transition-colors",
                        echoCancellation ? "bg-green-500" : "bg-white/10"
                      )}>
                        <motion.div 
                          animate={{ x: echoCancellation ? 16 : 2 }}
                          className="absolute top-1 w-2 h-2 bg-white rounded-full"
                        />
                      </div>
                    </button>

                    <button
                      onClick={() => setAutoGainControl(!autoGainControl)}
                      className="w-full flex items-center justify-between p-2.5 rounded-xl bg-white/5 text-white/60 hover:bg-white/10 transition-all"
                    >
                      <span className="text-[11px] font-bold">Contrôle du gain</span>
                      <div className={cn(
                        "w-8 h-4 rounded-full relative transition-colors",
                        autoGainControl ? "bg-green-500" : "bg-white/10"
                      )}>
                        <motion.div 
                          animate={{ x: autoGainControl ? 16 : 2 }}
                          className="absolute top-1 w-2 h-2 bg-white rounded-full"
                        />
                      </div>
                    </button>
                  </>
                )}
              </div>
            </div>

            <div className="mt-4 p-3 bg-black/20 rounded-xl border border-white/5">
              <div className="flex items-center justify-between mb-1">
                <span className="text-[10px] font-bold text-white/40 uppercase tracking-wider">Bitrate Actuel</span>
                <span className="text-[10px] font-mono text-blue-400">{currentBitrate} kbps</span>
              </div>
              <div className="w-full h-1 bg-white/5 rounded-full overflow-hidden">
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: `${(currentBitrate / 256) * 100}%` }}
                  className="h-full bg-blue-500"
                />
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default VoiceCallView;
