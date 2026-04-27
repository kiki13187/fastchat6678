import React from 'react';
import { useChat } from '../context/ChatContext';
import { Ticket, X, Check, MessageSquare, User, Clock, Shield } from 'lucide-react';
import { motion } from 'motion/react';
import { Channel } from '../lib/mock-data';

interface BotTicketViewProps {
  channel: Channel;
}

export const BotTicketView: React.FC<BotTicketViewProps> = ({ channel }) => {
  const { deleteChannel, activeServerId } = useChat();
  
  const handleCloseTicket = () => {
    if (activeServerId && window.confirm("Êtes-vous sûr de vouloir fermer ce ticket ?")) {
      deleteChannel(activeServerId, channel.id);
    }
  };

  return (
    <div className="flex-1 flex flex-col bg-[#313338]">
      <div className="p-8 max-w-3xl mx-auto w-full">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-[#2B2D31] rounded-2xl p-8 border border-[#1F2023] shadow-xl"
        >
          <div className="flex items-center gap-4 mb-8">
            <div className="w-16 h-16 bg-[#5865F2]/20 rounded-2xl flex items-center justify-center">
              <Ticket className="w-10 h-10 text-[#5865F2]" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-white">Ticket d'assistance</h2>
              <p className="text-[#B5BAC1]">Bienvenue dans votre ticket d'assistance. Le personnel sera bientôt avec vous.</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            <div className="bg-[#1E1F22] p-4 rounded-xl space-y-3">
              <div className="flex items-center gap-2 text-[#B5BAC1] text-xs font-bold uppercase">
                <User className="w-3 h-3" />
                <span>Créé par</span>
              </div>
              <div className="flex items-center gap-2">
                <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${channel.name}`} className="w-6 h-6 rounded-full" />
                <span className="text-white font-medium">{channel.name.split('-')[1] || 'Utilisateur'}</span>
              </div>
            </div>

            <div className="bg-[#1E1F22] p-4 rounded-xl space-y-3">
              <div className="flex items-center gap-2 text-[#B5BAC1] text-xs font-bold uppercase">
                <Clock className="w-3 h-3" />
                <span>Statut</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-[#23A559] rounded-full animate-pulse" />
                <span className="text-[#23A559] font-bold">Ouvert</span>
              </div>
            </div>
          </div>

          <div className="bg-[#5865F2]/10 border border-[#5865F2]/20 p-6 rounded-xl mb-8">
            <div className="flex items-start gap-4">
              <Shield className="w-6 h-6 text-[#5865F2] flex-shrink-0 mt-1" />
              <div>
                <h4 className="text-white font-bold mb-1">Information de sécurité</h4>
                <p className="text-sm text-[#B5BAC1]">
                  Ce ticket est privé. Seuls vous et les membres du personnel ayant les permissions appropriées peuvent voir ce salon.
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-4">
            <button 
              onClick={handleCloseTicket}
              className="px-6 py-2.5 bg-[#F23F42] hover:bg-[#D83538] text-white font-bold rounded-lg transition-colors flex items-center gap-2"
            >
              <X className="w-5 h-5" />
              Fermer le ticket
            </button>
            <button className="px-6 py-2.5 bg-[#4E5058] hover:bg-[#6D6F78] text-white font-bold rounded-lg transition-colors flex items-center gap-2">
              <MessageSquare className="w-5 h-5" />
              Contacter un modérateur
            </button>
          </div>
        </motion.div>

        <div className="mt-12 space-y-8">
          <div className="flex items-center gap-4">
            <div className="h-[1px] flex-1 bg-[#3F4147]" />
            <span className="text-xs font-bold text-[#949BA4] uppercase tracking-widest">Historique du ticket</span>
            <div className="h-[1px] flex-1 bg-[#3F4147]" />
          </div>

          <div className="flex gap-4 items-start bg-[#2B2D31]/50 p-4 rounded-xl border border-[#1F2023]/50">
            <div className="w-10 h-10 bg-[#5865F2] rounded-full flex items-center justify-center flex-shrink-0">
              <Ticket className="w-6 h-6 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="font-bold text-[#5865F2]">Ticket Bot</span>
                <span className="bg-[#5865F2] text-[10px] text-white px-1 rounded font-bold uppercase">Bot</span>
                <span className="text-xs text-[#949BA4]">Aujourd'hui à 10:00</span>
              </div>
              <p className="text-[#DBDEE1]">Le ticket a été créé avec succès. Un membre de l'équipe vous répondra sous peu.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
