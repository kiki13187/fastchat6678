import React from 'react';
import { motion } from 'motion/react';
import { X, Sparkles, Zap, Shield, MessageSquare, Users, Globe, Rocket, Star, Gift } from 'lucide-react';

interface NewsModalProps {
  onClose: () => void;
}

const NEWS_ITEMS = [
  {
    title: "Système de Logos de Serveur",
    description: "Vous pouvez désormais choisir parmi une bibliothèque de logos prédéfinis ou importer le vôtre pour donner une identité unique à votre communauté.",
    icon: <Globe className="w-6 h-6 text-blue-400" />,
    date: "Aujourd'hui"
  },
  {
    title: "Gestion des Serveurs Améliorée",
    description: "Suppression de serveur simplifiée, nouveaux paramètres et barre latérale plus fluide avec des tooltips informatifs.",
    icon: <Shield className="w-6 h-6 text-green-400" />,
    date: "Aujourd'hui"
  },
  {
    title: "FastAI v2.0",
    description: "Notre assistant IA est plus intelligent, supporte les mentions dans les salons et garde un meilleur contexte de vos conversations.",
    icon: <Sparkles className="w-6 h-6 text-purple-400" />,
    date: "Hier"
  },
  {
    title: "Thèmes Glassmorphism",
    description: "Le thème 'Dégradé Bleu' a été revu avec des effets de transparence et de flou pour un look ultra-moderne.",
    icon: <Zap className="w-6 h-6 text-yellow-400" />,
    date: "Hier"
  }
];

const UPCOMING_FEATURES = [
  { title: "Appels Vidéo de Groupe", icon: <Rocket className="w-4 h-4" /> },
  { title: "Partage d'Écran HD", icon: <Star className="w-4 h-4" /> },
  { title: "Boutique de Badges", icon: <Gift className="w-4 h-4" /> },
  { title: "Traduction en Temps Réel", icon: <Globe className="w-4 h-4" /> }
];

export const NewsModal: React.FC<NewsModalProps> = ({ onClose }) => {
  return (
    <div className="fixed inset-0 z-[110] bg-black/70 flex items-center justify-center p-4 backdrop-blur-sm">
      <motion.div 
        initial={{ scale: 0.9, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        className="bg-[#313338] rounded-2xl w-full max-w-2xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh] border border-white/10"
      >
        <div className="relative h-48 bg-gradient-to-br from-[#5865F2] via-[#4752C4] to-[#313338] p-8 flex flex-col justify-end">
          <button 
            onClick={onClose}
            className="absolute top-4 right-4 p-2 bg-black/20 hover:bg-black/40 rounded-full text-white transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-white/20 rounded-lg backdrop-blur-md">
              <Sparkles className="w-6 h-6 text-white" />
            </div>
            <span className="text-white/80 font-bold tracking-widest uppercase text-xs">Nouveautés</span>
          </div>
          <h2 className="text-4xl font-black text-white tracking-tight">Quoi de neuf ?</h2>
        </div>

        <div className="flex-1 overflow-y-auto p-8 space-y-8 custom-scrollbar">
          <div className="grid gap-6">
            {NEWS_ITEMS.map((item, index) => (
              <motion.div 
                key={index}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
                className="flex gap-4 p-4 rounded-xl bg-[#2B2D31] hover:bg-[#35373C] transition-colors border border-white/5 group"
              >
                <div className="flex-shrink-0 w-12 h-12 rounded-xl bg-[#1E1F22] flex items-center justify-center shadow-inner group-hover:scale-110 transition-transform">
                  {item.icon}
                </div>
                <div className="flex-1">
                  <div className="flex justify-between items-start mb-1">
                    <h3 className="font-bold text-white text-lg">{item.title}</h3>
                    <span className="text-[10px] font-bold text-[#949BA4] uppercase bg-[#1E1F22] px-2 py-0.5 rounded-full">
                      {item.date}
                    </span>
                  </div>
                  <p className="text-[#B5BAC1] text-sm leading-relaxed">
                    {item.description}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>

          <div className="pt-4">
            <h3 className="text-xs font-bold text-[#949BA4] uppercase tracking-wider mb-4 flex items-center gap-2">
              <Rocket className="w-4 h-4" /> Prochainement
            </h3>
            <div className="grid grid-cols-2 gap-3">
              {UPCOMING_FEATURES.map((feature, index) => (
                <div key={index} className="flex items-center gap-3 p-3 rounded-lg bg-[#1E1F22] border border-white/5">
                  <div className="text-[#5865F2]">{feature.icon}</div>
                  <span className="text-sm font-medium text-[#DBDEE1]">{feature.title}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="p-6 bg-[#2B2D31] border-t border-white/5 flex justify-center">
          <button 
            onClick={onClose}
            className="px-12 py-3 bg-[#5865F2] hover:bg-[#4752C4] text-white font-bold rounded-xl transition-all hover:shadow-lg active:scale-95"
          >
            C'est génial !
          </button>
        </div>
      </motion.div>
    </div>
  );
};
