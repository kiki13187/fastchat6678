import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  LayoutGrid, 
  MessageSquare, 
  Youtube, 
  Music, 
  Gamepad2, 
  Mail, 
  Calendar, 
  Map, 
  Cloud, 
  Settings, 
  ExternalLink,
  Sparkles,
  Zap,
  Plus
} from 'lucide-react';
import { cn } from '../lib/utils';
import { EcosystemHub } from './EcosystemHub';

interface AppLauncherProps {
  isOpen: boolean;
  onClose: () => void;
}

const APPS = [
  { 
    id: 'fastchat', 
    name: 'Fast Chat', 
    icon: <MessageSquare className="w-6 h-6" />, 
    color: 'bg-[#5865F2]', 
    description: 'Messagerie instantanée',
    active: true 
  },
  { 
    id: 'fastcloud', 
    name: 'Fast Cloud', 
    icon: <Cloud className="w-6 h-6" />, 
    color: 'bg-[#3A7BD5]', 
    description: 'Stockage cloud',
    status: 'BIENTÔT' 
  },
  { 
    id: 'botstore', 
    name: 'Bot Store', 
    icon: <Sparkles className="w-6 h-6" />, 
    color: 'bg-[#EB459E]', 
    description: 'Découvrez des bots',
    active: true 
  },
];

export const AppLauncher: React.FC<AppLauncherProps> = ({ isOpen, onClose }) => {
  const [selectedAppId, setSelectedAppId] = useState<string | null>(null);

  const handleAppClick = (appId: string) => {
    setSelectedAppId(appId);
  };

  return (
    <>
      <AnimatePresence>
        {isOpen && !selectedAppId && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={onClose}
              className="fixed inset-0 z-[200] bg-black/40 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="fixed inset-x-4 top-1/2 -translate-y-1/2 md:inset-auto md:top-1/2 md:left-1/2 md:-translate-x-1/2 md:-translate-y-1/2 md:w-[420px] z-[210] bg-[#1E1F22] rounded-[2rem] shadow-[0_32px_64px_rgba(0,0,0,0.5)] border border-white/5 overflow-hidden flex flex-col"
            >
              <div className="p-8 flex items-center gap-4 border-b border-white/5">
                <div className="w-12 h-12 bg-[#2B2D31] rounded-2xl flex items-center justify-center border border-white/5 shadow-inner">
                  <LayoutGrid className="w-6 h-6 text-[#5865F2]" />
                </div>
                <div className="flex flex-col">
                  <span className="font-black text-white text-lg uppercase tracking-tight">Fast Ecosystem</span>
                  <span className="text-[11px] text-[#949BA4] font-bold uppercase tracking-widest">Nos Services</span>
                </div>
              </div>

              <div className="p-8 grid grid-cols-3 gap-6">
                {APPS.map((app) => (
                  <motion.button
                    key={app.id}
                    onClick={() => handleAppClick(app.id)}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className={cn(
                      "flex flex-col items-center gap-3 transition-all relative group",
                      app.active ? "opacity-100" : "opacity-60"
                    )}
                  >
                    <div className={cn(
                      "w-16 h-16 rounded-[1.5rem] flex items-center justify-center text-white shadow-2xl transition-all relative overflow-hidden",
                      app.color
                    )}>
                      <div className="absolute inset-0 bg-gradient-to-br from-white/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                      {app.icon}
                      {app.status && (
                        <div className="absolute -top-1 -right-1 z-10">
                          <span className="text-[8px] font-black bg-[#2B2D31]/90 backdrop-blur-md text-[#949BA4] px-2 py-1 rounded-full uppercase tracking-tighter border border-white/5 shadow-lg">
                            {app.status}
                          </span>
                        </div>
                      )}
                    </div>
                    <span className="text-xs font-bold text-[#DBDEE1] text-center group-hover:text-white transition-colors">
                      {app.name}
                    </span>
                  </motion.button>
                ))}
              </div>

              <div className="p-6 pt-0">
                <button 
                  onClick={() => handleAppClick('')}
                  className="w-full flex items-center justify-center gap-3 py-4 bg-[#2B2D31] hover:bg-[#35373C] text-white text-sm font-bold rounded-2xl transition-all border border-white/5 shadow-lg group"
                >
                  <ExternalLink className="w-5 h-5 text-[#949BA4] group-hover:text-white transition-colors" />
                  Voir tous les services
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      <EcosystemHub 
        isOpen={!!selectedAppId} 
        onClose={() => {
          setSelectedAppId(null);
          onClose();
        }} 
        initialAppId={selectedAppId || undefined}
      />
    </>
  );
};
