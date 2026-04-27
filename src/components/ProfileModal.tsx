import React from 'react';
import { User } from '../lib/mock-data';
import { X, Mail, MapPin, Calendar, ShieldCheck, BadgeCheck, Star, UserPlus, MessageSquare, Phone, Video, MoreHorizontal, Zap, Clock, Shield, Award, Mic, Square, Send, Trash2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useChat } from '../context/ChatContext';
import { useAuth } from '../context/AuthContext';
import { useCall } from '../context/CallContext';
import { cn } from '../lib/utils';

interface ProfileModalProps {
  user: User;
  onClose: () => void;
}

export const ProfileModal: React.FC<ProfileModalProps> = ({ user: profileUser, onClose }) => {
  const { addFriend, sendMessage } = useChat();
  const { user: me } = useAuth();
  const { callUser } = useCall();
  
  const [isRecording, setIsRecording] = React.useState(false);
  const [recordingTime, setRecordingTime] = React.useState(0);
  const [audioBlob, setAudioBlob] = React.useState<Blob | null>(null);
  const mediaRecorderRef = React.useRef<MediaRecorder | null>(null);
  const timerRef = React.useRef<NodeJS.Timeout | null>(null);

  const isMe = me?.id === profileUser.id;
  const isFriend = me?.friends?.includes(profileUser.id);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      const chunks: BlobPart[] = [];

      mediaRecorder.ondataavailable = (e) => chunks.push(e.data);
      mediaRecorder.onstop = () => {
        const blob = new Blob(chunks, { type: 'audio/ogg; codecs=opus' });
        setAudioBlob(blob);
        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorder.start();
      setIsRecording(true);
      setRecordingTime(0);
      timerRef.current = setInterval(() => {
        setRecordingTime(prev => prev + 1);
      }, 1000);
    } catch (err) {
      console.error("Failed to start recording", err);
      alert("Accès au microphone refusé ou non disponible.");
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      if (timerRef.current) clearInterval(timerRef.current);
    }
  };

  const sendVoiceMessage = async () => {
    if (audioBlob) {
      try {
        const formData = new FormData();
        formData.append('file', audioBlob, 'voice-message.ogg');
        
        const response = await fetch('/api/upload', {
          method: 'POST',
          body: formData,
        });
        
        if (!response.ok) throw new Error('Upload failed');
        
        const { url } = await response.json();
        sendMessage("Message vocal", "voice", url, recordingTime, profileUser.id);
        setAudioBlob(null);
        onClose();
      } catch (err) {
        console.error("Failed to send voice message", err);
        alert("Erreur lors de l'envoi du message vocal.");
      }
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const getBadgeIcon = (badge: string) => {
    switch (badge) {
      case 'DEV': return <Zap className="w-3 h-3" />;
      case 'PREMIUM': return <Star className="w-3 h-3" />;
      case 'ADMIN': return <Shield className="w-3 h-3" />;
      case 'VERIFIED': return <BadgeCheck className="w-3 h-3" />;
      case 'EARLY': return <Clock className="w-3 h-3" />;
      case 'STAFF': return <ShieldCheck className="w-3 h-3" />;
      default: return <Award className="w-3 h-3" />;
    }
  };

  const getBadgeColor = (badge: string) => {
    switch (badge) {
      case 'DEV': return 'bg-emerald-500/10 text-emerald-600 border-emerald-200';
      case 'PREMIUM': return 'bg-amber-500/10 text-amber-600 border-amber-200';
      case 'ADMIN': return 'bg-red-500/10 text-red-600 border-red-200';
      case 'VERIFIED': return 'bg-blue-500/10 text-blue-600 border-blue-200';
      case 'EARLY': return 'bg-indigo-500/10 text-indigo-600 border-indigo-200';
      case 'STAFF': return 'bg-purple-500/10 text-purple-600 border-purple-200';
      default: return 'bg-gray-500/10 text-gray-600 border-gray-200';
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-[#E5E7F0]/60 backdrop-blur-md"
      onClick={onClose}
    >
      <motion.div 
        initial={{ scale: 0.9, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.9, opacity: 0, y: 20 }}
        className="bg-white rounded-[3rem] w-full max-w-md overflow-hidden shadow-2xl border border-white/20"
        onClick={e => e.stopPropagation()}
      >
        {/* Banner */}
        <div 
          className="relative h-40 group"
          style={{ 
            background: profileUser.banner?.type === 'image' 
              ? `url(${profileUser.banner.value}) center/cover` 
              : (profileUser.banner?.value || 'linear-gradient(135deg, #5865F2, #4752C4)') 
          }}
        >
          <div className="absolute inset-0 bg-black/10 group-hover:bg-black/0 transition-all" />
          <button 
            onClick={onClose}
            className="absolute top-6 right-6 p-3 bg-white/20 backdrop-blur-md text-white hover:bg-white/40 rounded-2xl transition-all hover:rotate-90"
          >
            <X className="w-6 h-6" />
          </button>
        </div>
        
        <div className="px-10 pb-10 -mt-16 relative">
          {/* Avatar */}
          <div className="relative inline-block">
            <div className="p-1.5 bg-white rounded-[2.5rem] shadow-xl">
              <img 
                src={profileUser.avatar} 
                alt={profileUser.name} 
                className="w-28 h-28 rounded-[2.2rem] object-cover bg-gray-50"
              />
            </div>
            <div className={cn(
              "absolute bottom-2 right-2 w-7 h-7 border-4 border-white rounded-full shadow-lg",
              profileUser.status === 'online' ? "bg-[#23A559]" : "bg-[#80848E]"
            )} />
          </div>
          
          {/* Actions Header */}
          <div className="flex justify-end gap-3 -mt-6 mb-8">
            <button className="p-3 bg-gray-50 hover:bg-gray-100 text-gray-400 hover:text-gray-600 rounded-2xl transition-all border border-gray-100 shadow-sm">
              <MoreHorizontal className="w-6 h-6" />
            </button>
            {!isMe && !isFriend && profileUser.id !== 'fastai' && (
              <button 
                onClick={() => addFriend(profileUser.id)}
                className="px-6 py-3 bg-[#5865F2] hover:bg-[#4752C4] text-white rounded-2xl font-black uppercase tracking-widest text-[10px] shadow-lg shadow-blue-500/20 transition-all hover:scale-105 active:scale-95 flex items-center gap-2"
              >
                <UserPlus className="w-4 h-4" />
                Ajouter
              </button>
            )}
          </div>

          {/* User Info */}
          <div className="space-y-6">
            <div>
              <div className="flex items-center gap-3">
                <h3 className="text-3xl font-black text-gray-900 tracking-tighter uppercase leading-none">
                  {profileUser.name}
                </h3>
                {profileUser.badges?.includes('VERIFIED') && (
                  <div className="bg-blue-500 p-1 rounded-lg shadow-lg shadow-blue-500/20">
                    <BadgeCheck className="w-4 h-4 text-white" />
                  </div>
                )}
              </div>
              <div className="flex items-center gap-2 mt-1">
                <p className="text-sm text-gray-400 font-bold tracking-tight">@{profileUser.id}</p>
                {profileUser.pronouns && (
                  <span className="text-[10px] font-black uppercase tracking-widest bg-gray-100 text-gray-500 px-2 py-0.5 rounded-md">
                    {profileUser.pronouns}
                  </span>
                )}
              </div>
            </div>

            {/* Custom Status */}
            {profileUser.customStatus?.text && (
              <div className="p-4 bg-[#F3F4F9] rounded-2xl border border-gray-100 shadow-sm flex items-center gap-3">
                <span className="text-2xl">{profileUser.customStatus.emoji}</span>
                <p className="text-sm font-bold text-gray-700 leading-tight">
                  {profileUser.customStatus.text}
                </p>
              </div>
            )}

            {/* Badges */}
            {profileUser.badges && profileUser.badges.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {profileUser.badges.map(badge => (
                  <div 
                    key={badge} 
                    className={cn(
                      "px-3 py-1.5 rounded-xl border text-[10px] font-black uppercase tracking-widest flex items-center gap-2 shadow-sm",
                      getBadgeColor(badge)
                    )}
                  >
                    {getBadgeIcon(badge)}
                    {badge}
                  </div>
                ))}
              </div>
            )}

            {/* Bio */}
            <div className="space-y-2">
              <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-400 ml-1">À propos de moi</h4>
              <p className="text-sm text-gray-600 font-medium leading-relaxed bg-gray-50 p-4 rounded-2xl border border-gray-100">
                {profileUser.bio || "Cet utilisateur n'a pas encore rédigé de bio."}
              </p>
            </div>

            {/* Meta Info */}
            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 bg-gray-50 rounded-2xl border border-gray-100">
                <p className="text-[9px] font-black uppercase tracking-widest text-gray-400 mb-1">Membre depuis</p>
                <div className="flex items-center gap-2 text-gray-700">
                  <Calendar className="w-4 h-4 text-gray-400" />
                  <span className="text-xs font-bold">Mars 2024</span>
                </div>
              </div>
              <div className="p-4 bg-gray-50 rounded-2xl border border-gray-100">
                <p className="text-[9px] font-black uppercase tracking-widest text-gray-400 mb-1">Contact</p>
                <div className="flex items-center gap-2 text-gray-700">
                  <Mail className="w-4 h-4 text-gray-400" />
                  <span className="text-xs font-bold truncate">{profileUser.id}</span>
                </div>
              </div>
            </div>

            {/* Primary Actions */}
            {!isMe && (
              <div className="space-y-4 pt-4">
                {isRecording ? (
                  <div className="flex items-center gap-3 p-4 bg-red-50 rounded-2xl border border-red-100 animate-pulse">
                    <div className="w-3 h-3 bg-red-500 rounded-full animate-ping" />
                    <span className="text-sm font-black text-red-600 uppercase tracking-widest flex-1">Enregistrement... {formatTime(recordingTime)}</span>
                    <button 
                      onClick={stopRecording}
                      className="p-2 bg-red-500 text-white rounded-xl hover:bg-red-600 transition-all"
                    >
                      <Square className="w-4 h-4" />
                    </button>
                  </div>
                ) : audioBlob ? (
                  <div className="flex items-center gap-3 p-4 bg-blue-50 rounded-2xl border border-blue-100">
                    <div className="w-10 h-10 bg-blue-500/10 rounded-xl flex items-center justify-center text-blue-600">
                      <Mic className="w-5 h-5" />
                    </div>
                    <span className="text-sm font-black text-blue-600 uppercase tracking-widest flex-1">Message vocal prêt</span>
                    <div className="flex gap-2">
                      <button 
                        onClick={() => setAudioBlob(null)}
                        className="p-2 text-gray-400 hover:text-red-500 transition-all"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                      <button 
                        onClick={sendVoiceMessage}
                        className="p-2 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-all"
                      >
                        <Send className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex gap-3">
                    <button 
                      onClick={onClose}
                      className="flex-1 py-4 bg-gray-900 text-white rounded-2xl font-black uppercase tracking-widest text-[10px] shadow-xl hover:bg-black transition-all flex items-center justify-center gap-2"
                    >
                      <MessageSquare className="w-4 h-4" />
                      Message
                    </button>
                    <button 
                      onClick={startRecording}
                      className="px-4 py-4 bg-emerald-500 text-white rounded-2xl font-black uppercase tracking-widest text-[10px] shadow-lg shadow-emerald-500/20 hover:bg-emerald-600 transition-all flex items-center justify-center gap-2"
                      title="Envoyer un message vocal"
                    >
                      <Mic className="w-4 h-4" />
                    </button>
                    <button 
                      onClick={() => {
                        callUser(profileUser.id, false);
                        onClose();
                      }}
                      className="flex-1 py-4 bg-[#F3F4F9] text-gray-900 rounded-2xl font-black uppercase tracking-widest text-[10px] border border-gray-200 hover:bg-gray-100 transition-all flex items-center justify-center gap-2"
                    >
                      <Phone className="w-4 h-4" />
                      Appeler
                    </button>
                    <button 
                      onClick={() => {
                        callUser(profileUser.id, true);
                        onClose();
                      }}
                      className="flex-1 py-4 bg-[#F3F4F9] text-gray-900 rounded-2xl font-black uppercase tracking-widest text-[10px] border border-gray-200 hover:bg-gray-100 transition-all flex items-center justify-center gap-2"
                    >
                      <Video className="w-4 h-4" />
                      Vidéo
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};
