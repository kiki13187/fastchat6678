import React, { useState, useRef } from 'react';
import { useChat } from '../context/ChatContext';
import { PlusCircle, Image as ImageIcon, StickyNote, Gift, Send, Smile, Mic, X, StopCircle, Terminal } from 'lucide-react';
import { cn } from '../lib/utils';
import { motion, AnimatePresence } from 'motion/react';

export const InputBar: React.FC = () => {
  const [content, setContent] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [showMentions, setShowMentions] = useState(false);
  const [mentionSearch, setMentionSearch] = useState('');
  const [mentionIndex, setMentionIndex] = useState(0);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const { sendMessage, sendTyping, activeChannelId, activeDiscussionId, servers, activeServerId, discussions, availableBots, users } = useChat();

  const activeServer = servers.find(s => s.id === activeServerId);
  const activeChannel = activeServer?.categories.flatMap(c => c.channels).find(ch => ch.id === activeChannelId);
  const activeDiscussion = discussions.find(d => d.id === activeDiscussionId);
  const participant = activeDiscussion?.participants[0];

  const allCommands = availableBots.flatMap(b => b.commands?.map(c => ({ ...c, botName: b.name, botAvatar: b.avatar })) || []);
  
  const filteredCommands = content.startsWith('/') 
    ? allCommands.filter(c => c && c.name && c.name.toLowerCase().includes(content.slice(1).split(' ')[0].toLowerCase()))
    : [];

  const mentionableUsers = activeServer 
    ? users.filter(u => activeServer.members.includes(u.id))
    : participant ? [participant] : [];

  const mentionableRoles = activeServer?.roles || [];

  const filteredMentions = showMentions
    ? [
        ...mentionableUsers.filter(u => (u.name?.toLowerCase() || '').includes(mentionSearch.toLowerCase())).map(u => ({ ...u, type: 'user' })),
        ...mentionableRoles.filter(r => (r.name?.toLowerCase() || '').includes(mentionSearch.toLowerCase())).map(r => ({ ...r, type: 'role' }))
      ]
    : [];

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (showMentions && filteredMentions.length > 0) {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setMentionIndex(prev => (prev + 1) % filteredMentions.length);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setMentionIndex(prev => (prev - 1 + filteredMentions.length) % filteredMentions.length);
      } else if (e.key === 'Enter' || e.key === 'Tab') {
        e.preventDefault();
        insertMention(filteredMentions[mentionIndex]);
      } else if (e.key === 'Escape') {
        setShowMentions(false);
      }
    } else if (content.startsWith('/') && filteredCommands.length > 0) {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setMentionIndex(prev => (prev + 1) % filteredCommands.length);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setMentionIndex(prev => (prev - 1 + filteredCommands.length) % filteredCommands.length);
      } else if (e.key === 'Enter' || e.key === 'Tab') {
        e.preventDefault();
        const cmd = filteredCommands[mentionIndex];
        setContent(`/${cmd.name} `);
      }
    } else if (e.key === 'Enter' && !e.shiftKey) {
      handleSend();
    }
  };

  const placeholder = activeChannel 
    ? `Envoyer un message dans #${activeChannel.name}` 
    : participant 
    ? `Envoyer un message à @${participant.name}`
    : "Écrivez un message...";

  const handleSend = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (content.trim() && !isSending) {
      setIsSending(true);
      await sendMessage(content.trim());
      setContent('');
      sendTyping(false);
      setShowMentions(false);
      setMentionIndex(0);
      setTimeout(() => setIsSending(false), 500);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    const cursorPosition = e.target.selectionStart || 0;
    setContent(value);
    sendTyping(value.length > 0);

    // Mention detection logic
    const textBeforeCursor = value.slice(0, cursorPosition);
    const lastAtSymbol = textBeforeCursor.lastIndexOf('@');
    
    if (lastAtSymbol !== -1 && (lastAtSymbol === 0 || textBeforeCursor[lastAtSymbol - 1] === ' ')) {
      const search = textBeforeCursor.slice(lastAtSymbol + 1);
      if (!search.includes(' ')) {
        setMentionSearch(search);
        setShowMentions(true);
        setMentionIndex(0);
      } else {
        setShowMentions(false);
      }
    } else {
      setShowMentions(false);
    }
  };

  const insertMention = (mention: any) => {
    const cursorPosition = inputRef.current?.selectionStart || 0;
    const textBeforeCursor = content.slice(0, cursorPosition);
    const textAfterCursor = content.slice(cursorPosition);
    const lastAtSymbol = textBeforeCursor.lastIndexOf('@');
    
    const prefix = content.slice(0, lastAtSymbol);
    const mentionText = mention.type === 'user' ? `@${mention.name}` : `@${mention.name}`;
    const newContent = `${prefix}${mentionText} ${textAfterCursor}`;
    
    setContent(newContent);
    setShowMentions(false);
    inputRef.current?.focus();
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        const duration = recordingTime;
        
        if (duration > 0) {
          const formData = new FormData();
          formData.append('file', audioBlob, 'voice-message.webm');
          
          try {
            const response = await fetch('/api/upload', {
              method: 'POST',
              body: formData,
            });
            const data = await response.json();
            if (data.url) {
              sendMessage("Message vocal", "voice", data.url, duration);
            }
          } catch (error) {
            console.error('Failed to upload voice message', error);
          }
        }
        
        // Stop all tracks to release the microphone
        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorder.start();
      setIsRecording(true);
      setRecordingTime(0);
      timerRef.current = setInterval(() => {
        setRecordingTime(prev => prev + 1);
      }, 1000);
    } catch (error) {
      console.error('Error accessing microphone:', error);
      alert('Impossible d\'accéder au microphone. Veuillez vérifier vos permissions.');
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
      mediaRecorderRef.current.stop();
    }
    if (timerRef.current) clearInterval(timerRef.current);
    setIsRecording(false);
    setRecordingTime(0);
  };

  const cancelRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
      mediaRecorderRef.current.onstop = null; // Prevent sending
      mediaRecorderRef.current.stop();
      mediaRecorderRef.current.stream.getTracks().forEach(track => track.stop());
    }
    if (timerRef.current) clearInterval(timerRef.current);
    setIsRecording(false);
    setRecordingTime(0);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsSending(true);
    const formData = new FormData();
    formData.append('file', file);

    try {
      const response = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });
      const data = await response.json();
      if (data.url) {
        sendMessage("", "image", data.url);
      }
    } catch (error) {
      console.error('Upload failed', error);
    } finally {
      setIsSending(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  return (
    <div className="bg-transparent relative">
      <AnimatePresence>
        {content.startsWith('/') && filteredCommands.length > 0 && (
          <motion.div 
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            className="absolute bottom-full left-0 right-0 mb-4 bg-[#0a0a1a]/90 backdrop-blur-2xl rounded-2xl shadow-2xl border border-white/10 overflow-hidden z-50"
          >
            <div className="p-3 border-b border-white/5 text-[10px] font-black text-white/30 uppercase tracking-[0.2em] italic font-serif">
              Commandes disponibles
            </div>
            <div className="max-h-60 overflow-y-auto custom-scrollbar p-1">
              {filteredCommands.map((cmd, idx) => (
                <button
                  key={idx}
                  type="button"
                  onMouseEnter={() => setMentionIndex(idx)}
                  onClick={() => {
                    setContent(`/${cmd.name} `);
                  }}
                  className={cn(
                    "w-full flex items-center gap-4 p-3 rounded-xl transition-all duration-300 text-left group border border-transparent",
                    mentionIndex === idx ? "bg-white/10 border-white/10" : "hover:bg-white/5"
                  )}
                >
                  <img src={cmd.botAvatar} alt="" className="w-8 h-8 rounded-xl border border-white/10" />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-white font-black text-sm tracking-tight italic font-serif">/{cmd.name}</span>
                      <span className="text-white/30 text-[10px] font-bold uppercase tracking-widest">{cmd.botName}</span>
                    </div>
                    <div className="text-white/40 text-xs truncate font-medium tracking-tight mt-0.5">{cmd.description}</div>
                  </div>
                  <div className={cn(
                    "text-white/20 text-[10px] transition-all font-bold tracking-widest uppercase",
                    mentionIndex === idx ? "opacity-100" : "opacity-0 group-hover:opacity-100"
                  )}>
                    {cmd.usage}
                  </div>
                </button>
              ))}
            </div>
          </motion.div>
        )}

        {showMentions && filteredMentions.length > 0 && (
          <motion.div 
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            className="absolute bottom-full left-0 right-0 mb-4 bg-[#0a0a1a]/90 backdrop-blur-2xl rounded-2xl shadow-2xl border border-white/10 overflow-hidden z-50"
          >
            <div className="p-3 border-b border-white/5 text-[10px] font-black text-white/30 uppercase tracking-[0.2em] italic font-serif">
              Mentions disponibles
            </div>
            <div className="max-h-60 overflow-y-auto custom-scrollbar p-1">
              {filteredMentions.map((mention: any, idx) => (
                <button
                  key={idx}
                  type="button"
                  onMouseEnter={() => setMentionIndex(idx)}
                  onClick={() => insertMention(mention)}
                  className={cn(
                    "w-full flex items-center gap-4 p-3 rounded-xl transition-all duration-300 text-left group border border-transparent",
                    mentionIndex === idx ? "bg-white/10 border-white/10" : "hover:bg-white/5"
                  )}
                >
                  {mention.type === 'user' ? (
                    <img src={mention.avatar} alt="" className="w-8 h-8 rounded-xl border border-white/10 object-cover" />
                  ) : (
                    <div className="w-8 h-8 rounded-xl border border-white/10 flex items-center justify-center bg-white/5">
                      <Terminal className="w-4 h-4 text-blue-400" />
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-white font-black text-sm tracking-tight italic font-serif">
                        @{mention.name}
                      </span>
                      <span className="text-white/30 text-[10px] font-bold uppercase tracking-widest">
                        {mention.type === 'user' ? 'Utilisateur' : 'Rôle'}
                      </span>
                    </div>
                    {mention.type === 'role' && (
                      <div className="text-white/40 text-xs truncate font-medium tracking-tight mt-0.5">
                        Mentionner tous les membres ayant ce rôle
                      </div>
                    )}
                  </div>
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {isRecording ? (
        <motion.div 
          initial={{ opacity: 0, y: 20, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 20, scale: 0.9 }}
          className="flex items-center gap-4 px-6 py-4 bg-[#0a0a1a]/90 border border-red-500/30 rounded-3xl backdrop-blur-3xl shadow-[0_0_50px_rgba(239,68,68,0.15)] relative overflow-hidden"
        >
          <div className="absolute inset-0 bg-gradient-to-r from-red-500/5 to-transparent pointer-events-none" />
          
          <div className="flex items-center gap-4 relative z-10">
            <div className="relative">
              <div className="w-3 h-3 bg-red-500 rounded-full animate-ping absolute inset-0" />
              <div className="w-3 h-3 bg-red-500 rounded-full relative shadow-[0_0_15px_rgba(239,68,68,0.8)]" />
            </div>
            <span className="font-mono font-black text-2xl text-white tracking-tighter w-20">
              {Math.floor(recordingTime / 60)}:{(recordingTime % 60).toString().padStart(2, '0')}
            </span>
          </div>

          <div className="flex-1 flex items-center gap-1.5 h-10 relative z-10">
            {[...Array(24)].map((_, i) => (
              <motion.div
                key={i}
                animate={{ 
                  height: [8, Math.random() * 32 + 8, 8],
                  opacity: [0.3, 1, 0.3]
                }}
                transition={{ 
                  repeat: Infinity, 
                  duration: 0.4 + Math.random() * 0.4,
                  delay: i * 0.02
                }}
                className="w-[3px] bg-gradient-to-t from-red-600 to-red-400 rounded-full shadow-[0_0_10px_rgba(239,68,68,0.3)]"
              />
            ))}
          </div>

          <div className="flex items-center gap-3 relative z-10">
            <button 
              onClick={cancelRecording} 
              className="p-3 text-white/40 hover:text-white rounded-2xl transition-all duration-300 border border-white/5 hover:bg-white/5 group"
              title="Annuler"
            >
              <X className="w-6 h-6 group-hover:rotate-90 transition-transform duration-300" />
            </button>
            <motion.button 
              whileHover={{ scale: 1.05, boxShadow: "0 0 20px rgba(239,68,68,0.4)" }}
              whileTap={{ scale: 0.95 }}
              onClick={stopRecording} 
              className="px-6 py-3 bg-red-600 text-white rounded-2xl font-black uppercase tracking-widest italic font-serif flex items-center gap-2 shadow-lg shadow-red-600/20 border border-red-400/30"
            >
              <StopCircle className="w-5 h-5" />
              <span>Terminer</span>
            </motion.button>
          </div>
        </motion.div>
      ) : (
        <form onSubmit={handleSend} className="bg-white/5 backdrop-blur-2xl rounded-2xl flex items-center px-3 md:px-5 py-2 md:py-3.5 gap-2 md:gap-4 border border-white/10 shadow-2xl group focus-within:border-blue-500/30 focus-within:bg-white/10 transition-all duration-500">
          <div className="flex gap-1 md:gap-2">
            <button 
              type="button" 
              onClick={() => fileInputRef.current?.click()}
              className="text-white/20 hover:text-blue-400 transition-all duration-300 hover:scale-110 p-1"
            >
              <PlusCircle className="w-6 h-6 md:w-7 md:h-7" />
            </button>
            <input 
              type="file" 
              ref={fileInputRef} 
              onChange={handleImageUpload} 
              accept="image/*,application/pdf,application/zip,text/plain" 
              className="hidden" 
            />
          </div>

          <input
            type="text"
            ref={inputRef}
            value={content}
            onChange={handleChange}
            onKeyDown={handleKeyDown}
            placeholder={placeholder}
            className="flex-1 bg-transparent text-white outline-none placeholder:text-white/20 text-sm md:text-[15px] font-bold tracking-tight"
          />

          <div className="flex items-center gap-2 md:gap-4 text-white/20">
            <button type="button" className="hover:text-amber-400 transition-all duration-300 hover:scale-110 p-1" title="Emojis"><Smile className="w-5 h-5 md:w-6 md:h-6" /></button>
            
            <div className="hidden md:block w-[1px] h-6 bg-white/5 mx-1" />

            {content.trim() ? (
              <motion.button 
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                type="submit" 
                className="p-2 md:p-2.5 bg-blue-600 text-white rounded-xl shadow-lg shadow-blue-600/20 hover:bg-blue-500 transition-all duration-300 border border-blue-400/30"
                title="Envoyer"
              >
                <Send className="w-5 h-5 md:w-6 md:h-6" />
              </motion.button>
            ) : (
              <button 
                type="button" 
                onClick={startRecording} 
                className="hover:text-red-400 transition-all duration-300 hover:scale-110 p-1"
                title="Message vocal"
              >
                <Mic className="w-5 h-5 md:w-6 md:h-6" />
              </button>
            )}
          </div>
        </form>
      )}
    </div>
  );
};
