import React, { useState } from 'react';
import { useChat } from '../context/ChatContext';
import { X, Search, Check, Plus, Shield, Music, Ticket, Smile, Wrench } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Bot } from '../lib/mock-data';
import { cn } from '../lib/utils';

interface BotMarketModalProps {
  onClose: () => void;
}

export const BotMarketModal: React.FC<BotMarketModalProps> = ({ onClose }) => {
  const { availableBots, servers, addBotToServer } = useChat();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedBot, setSelectedBot] = useState<Bot | null>(null);
  const [selectedServerId, setSelectedServerId] = useState<string>('');

  const filteredBots = availableBots.filter(bot => 
    (bot.name?.toLowerCase() || '').includes(searchQuery.toLowerCase()) ||
    (bot.description?.toLowerCase() || '').includes(searchQuery.toLowerCase())
  );

  const handleAddBot = () => {
    if (selectedBot && selectedServerId) {
      addBotToServer(selectedServerId, selectedBot.id);
      setSelectedBot(null);
      setSelectedServerId('');
    }
  };

  const getCategoryIcon = (category: Bot['category']) => {
    switch (category) {
      case 'Moderation': return <Shield className="w-4 h-4" />;
      case 'Music': return <Music className="w-4 h-4" />;
      case 'Tickets': return <Ticket className="w-4 h-4" />;
      case 'Fun': return <Smile className="w-4 h-4" />;
      case 'Utility': return <Wrench className="w-4 h-4" />;
      default: return null;
    }
  };

  return (
    <div className="fixed inset-0 z-[110] bg-black/70 flex items-center justify-center p-4 backdrop-blur-sm">
      <motion.div 
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="bg-[#313338] rounded-xl w-full max-w-4xl h-[80vh] flex flex-col overflow-hidden shadow-2xl border border-[#1F2023]"
      >
        {/* Header */}
        <div className="p-6 border-b border-[#1F2023] flex justify-between items-center bg-[#2B2D31]">
          <div>
            <h2 className="text-2xl font-bold text-white">App Directory</h2>
            <p className="text-[#B5BAC1] text-sm">Personnalise ton serveur avec des applications et des bots.</p>
          </div>
          <button onClick={onClose} className="p-2 text-[#B5BAC1] hover:text-[#DBDEE1] rounded-full hover:bg-[#3F4147] transition-all">
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Search & Content */}
        <div className="flex-1 flex overflow-hidden">
          {/* Sidebar Categories */}
          <div className="w-48 bg-[#2B2D31] p-4 space-y-1 border-r border-[#1F2023]">
            <div className="pb-2 px-3 text-[10px] font-bold text-[#949BA4] uppercase tracking-wider">Catégories</div>
            <button className="w-full text-left px-3 py-2 rounded bg-[#3F4147] text-white text-sm font-medium">Découvrir</button>
            <button className="w-full text-left px-3 py-2 rounded text-[#B5BAC1] hover:bg-[#35373C] hover:text-[#DBDEE1] text-sm font-medium">Divertissement</button>
            <button className="w-full text-left px-3 py-2 rounded text-[#B5BAC1] hover:bg-[#35373C] hover:text-[#DBDEE1] text-sm font-medium">Jeux</button>
            <button className="w-full text-left px-3 py-2 rounded text-[#B5BAC1] hover:bg-[#35373C] hover:text-[#DBDEE1] text-sm font-medium">Modération</button>
            <button className="w-full text-left px-3 py-2 rounded text-[#B5BAC1] hover:bg-[#35373C] hover:text-[#DBDEE1] text-sm font-medium">Musique</button>
          </div>

          {/* Bot Grid */}
          <div className="flex-1 flex flex-col bg-[#313338] overflow-y-auto custom-scrollbar">
            <div className="p-6">
              <div className="relative mb-6">
                <input 
                  type="text" 
                  placeholder="Rechercher des applications..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-[#1E1F22] text-[#DBDEE1] px-10 py-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#5865F2] transition-all"
                />
                <Search className="absolute left-3 top-3.5 w-5 h-5 text-[#949BA4]" />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredBots.map(bot => (
                  <motion.div 
                    key={bot.id}
                    whileHover={{ y: -2 }}
                    className="bg-[#2B2D31] p-4 rounded-xl border border-[#1F2023] hover:border-[#5865F2]/50 transition-all group cursor-pointer"
                    onClick={() => setSelectedBot(bot)}
                  >
                    <div className="flex gap-4">
                      <img src={bot.avatar} alt={bot.name} className="w-16 h-16 rounded-2xl bg-[#1E1F22]" />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="font-bold text-white truncate">{bot.name}</h3>
                          {bot.isOfficial && <Check className="w-3 h-3 bg-[#5865F2] text-white rounded-full p-0.5" />}
                        </div>
                        <div className="flex items-center gap-1.5 text-[#B5BAC1] text-xs mb-2">
                          {getCategoryIcon(bot.category)}
                          <span>{bot.category}</span>
                        </div>
                        <p className="text-[#949BA4] text-xs line-clamp-2">{bot.description}</p>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Add Bot Modal Overlay */}
        <AnimatePresence>
          {selectedBot && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-[120] bg-black/80 flex items-center justify-center p-4"
            >
              <motion.div 
                initial={{ scale: 0.9, y: 20 }}
                animate={{ scale: 1, y: 0 }}
                className="bg-[#313338] rounded-xl w-full max-w-md overflow-hidden shadow-2xl"
              >
                <div className="p-6 text-center">
                  <img src={selectedBot.avatar} alt="" className="w-20 h-20 rounded-2xl mx-auto mb-4 bg-[#1E1F22]" />
                  <h3 className="text-xl font-bold text-white mb-2">Ajouter {selectedBot.name}</h3>
                  <p className="text-[#B5BAC1] text-sm mb-6">Sélectionne un serveur pour ajouter cette application.</p>
                  
                  <div className="space-y-4 text-left">
                    <div>
                      <label className="text-xs font-bold text-[#B5BAC1] uppercase mb-2 block">Ajouter au serveur</label>
                      <select 
                        value={selectedServerId}
                        onChange={(e) => setSelectedServerId(e.target.value)}
                        className="w-full bg-[#1E1F22] text-[#DBDEE1] px-4 py-2.5 rounded focus:outline-none focus:ring-1 focus:ring-[#5865F2]"
                      >
                        <option value="">Sélectionner un serveur</option>
                        {servers.map(s => (
                          <option key={s.id} value={s.id}>{s.name}</option>
                        ))}
                      </select>
                    </div>

                    <div className="bg-[#2B2D31] p-4 rounded-lg space-y-2">
                      <p className="text-xs font-bold text-[#B5BAC1] uppercase">Cette application pourra :</p>
                      {selectedBot.permissions.length > 0 ? selectedBot.permissions.map(p => (
                        <div key={p} className="flex items-center gap-2 text-sm text-[#DBDEE1]">
                          <Check className="w-4 h-4 text-[#23A559]" />
                          <span>{p.replace('_', ' ')}</span>
                        </div>
                      )) : (
                        <p className="text-sm text-[#949BA4]">Aucune permission spéciale requise.</p>
                      )}
                    </div>
                  </div>

                  <div className="flex gap-3 mt-8">
                    <button 
                      onClick={() => setSelectedBot(null)}
                      className="flex-1 py-2.5 text-white font-medium hover:underline"
                    >
                      Annuler
                    </button>
                    <button 
                      onClick={handleAddBot}
                      disabled={!selectedServerId}
                      className="flex-1 py-2.5 bg-[#5865F2] hover:bg-[#4752C4] disabled:opacity-50 disabled:cursor-not-allowed text-white font-medium rounded transition-colors"
                    >
                      Autoriser
                    </button>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
};
