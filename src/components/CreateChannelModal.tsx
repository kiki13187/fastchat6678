import React, { useState } from 'react';
import { useChat } from '../context/ChatContext';
import { X, Hash, Volume2, Lock, MessageSquare } from 'lucide-react';
import { motion } from 'motion/react';
import { cn } from '../lib/utils';

interface CreateChannelModalProps {
  serverId: string;
  categoryId: string;
  onClose: () => void;
}

export const CreateChannelModal: React.FC<CreateChannelModalProps> = ({ serverId, categoryId, onClose }) => {
  const { servers, updateServer } = useChat();
  const [name, setName] = useState('');
  const [type, setType] = useState<'text' | 'voice' | 'forum'>('text');
  const [isPrivate, setIsPrivate] = useState(false);

  const server = servers.find(s => s.id === serverId);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!server || !name.trim()) return;

    const newChannel = {
      id: 'chan_' + Math.random().toString(36).substr(2, 9),
      name: name.trim().toLowerCase().replace(/\s+/g, '-'),
      type,
      isPrivate,
      serverId
    };

    const updatedCategories = server.categories.map(cat => {
      if (cat.id === categoryId) {
        return {
          ...cat,
          channels: [...cat.channels, newChannel]
        };
      }
      return cat;
    });

    updateServer(serverId, { categories: updatedCategories });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[110] bg-black/70 flex items-center justify-center p-4">
      <motion.div 
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="bg-[#313338] rounded-md w-full max-w-[440px] shadow-2xl overflow-hidden"
      >
        <div className="p-4 flex items-center justify-between">
          <h2 className="text-xl font-bold text-white">Créer un salon</h2>
          <button onClick={onClose} className="text-[#B5BAC1] hover:text-[#DBDEE1]">
            <X className="w-6 h-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="px-4 pb-4 space-y-6">
          <div className="space-y-2">
            <label className="text-xs font-bold text-[#B5BAC1] uppercase">Type de salon</label>
            <div className="space-y-2">
              <button
                type="button"
                onClick={() => setType('text')}
                className={cn(
                  "w-full flex items-center gap-3 p-3 rounded-md transition-colors",
                  type === 'text' ? "bg-[#404249] text-white" : "bg-[#2B2D31] text-[#B5BAC1] hover:bg-[#35373C]"
                )}
              >
                <Hash className="w-6 h-6" />
                <div className="text-left">
                  <div className="font-medium">Text</div>
                  <div className="text-xs opacity-70">Envoyez des messages, des images, des GIF, des avis et des blagues.</div>
                </div>
              </button>
              <button
                type="button"
                onClick={() => setType('voice')}
                className={cn(
                  "w-full flex items-center gap-3 p-3 rounded-md transition-colors",
                  type === 'voice' ? "bg-[#404249] text-white" : "bg-[#2B2D31] text-[#B5BAC1] hover:bg-[#35373C]"
                )}
              >
                <Volume2 className="w-6 h-6" />
                <div className="text-left">
                  <div className="font-medium">Voice</div>
                  <div className="text-xs opacity-70">Discutez de vive voix, en vidéo ou en partageant votre écran.</div>
                </div>
              </button>
              <button
                type="button"
                onClick={() => setType('forum')}
                className={cn(
                  "w-full flex items-center gap-3 p-3 rounded-md transition-colors",
                  type === 'forum' ? "bg-[#404249] text-white" : "bg-[#2B2D31] text-[#B5BAC1] hover:bg-[#35373C]"
                )}
              >
                <MessageSquare className="w-6 h-6" />
                <div className="text-left">
                  <div className="font-medium">Forum</div>
                  <div className="text-xs opacity-70">Un espace pour des discussions organisées par sujets.</div>
                </div>
              </button>
            </div>
          </div>

          <div>
            <label className="text-xs font-bold text-[#B5BAC1] uppercase mb-2 block">Nom du salon</label>
            <div className="relative">
              <div className="absolute left-3 top-1/2 -translate-y-1/2 text-[#B5BAC1]">
                {type === 'text' ? <Hash className="w-4 h-4" /> : type === 'forum' ? <MessageSquare className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
              </div>
              <input 
                type="text" 
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="nouveau-salon"
                className="w-full pl-10 pr-4 py-2 bg-[#1E1F22] text-[#DBDEE1] rounded focus:outline-none focus:ring-1 focus:ring-[#5865F2] transition-all"
                autoFocus
              />
            </div>
          </div>

          <div className="flex items-center justify-between p-3 bg-[#2B2D31] rounded-md">
            <div className="flex items-center gap-2">
              <Lock className="w-5 h-5 text-[#B5BAC1]" />
              <div className="text-sm font-medium text-white">Salon privé</div>
            </div>
            <button
              type="button"
              onClick={() => setIsPrivate(!isPrivate)}
              className={cn(
                "w-10 h-6 rounded-full relative transition-colors duration-200",
                isPrivate ? "bg-[#23A559]" : "bg-[#80848E]"
              )}
            >
              <div className={cn(
                "absolute top-1 w-4 h-4 bg-white rounded-full transition-all duration-200",
                isPrivate ? "left-5" : "left-1"
              )} />
            </button>
          </div>
        </form>

        <div className="bg-[#2B2D31] p-4 flex justify-end gap-4">
          <button 
            onClick={onClose}
            className="text-white text-sm font-medium hover:underline"
          >
            Annuler
          </button>
          <button 
            onClick={handleSubmit}
            disabled={!name.trim()}
            className="px-6 py-2 bg-[#5865F2] hover:bg-[#4752C4] disabled:opacity-50 disabled:cursor-not-allowed text-white font-medium rounded transition-colors"
          >
            Créer le salon
          </button>
        </div>
      </motion.div>
    </div>
  );
};
