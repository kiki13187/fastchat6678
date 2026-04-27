import React, { useState, useEffect } from 'react';
import { X, Copy, Check, Clock, Users, Shield, RefreshCw, Trash2, Link as LinkIcon } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useChat } from '../context/ChatContext';
import { useAuth } from '../context/AuthContext';
import { cn } from '../lib/utils';

interface InviteModalProps {
  isOpen: boolean;
  onClose: () => void;
  serverId: string;
}

interface Invite {
  id: string;
  code: string;
  expiresAt: string | null;
  uses: number;
  maxUses: number | null;
  creatorId: string;
  createdAt: string;
}

export const InviteModal: React.FC<InviteModalProps> = ({ isOpen, onClose, serverId }) => {
  const { servers } = useChat();
  const { user } = useAuth();
  const server = servers.find(s => s.id === serverId);
  const [copied, setCopied] = useState(false);
  const [inviteCode, setInviteCode] = useState('');
  const [expiration, setExpiration] = useState('7_days');
  const [maxUses, setMaxUses] = useState('unlimited');
  const [activeInvites, setActiveInvites] = useState<Invite[]>([]);
  const [showSettings, setShowSettings] = useState(false);

  useEffect(() => {
    if (isOpen) {
      generateNewCode();
      // Mock active invites
      setActiveInvites([
        {
          id: '1',
          code: 'FC-' + Math.random().toString(36).substring(2, 8).toUpperCase(),
          expiresAt: new Date(Date.now() + 86400000).toISOString(),
          uses: 12,
          maxUses: 50,
          creatorId: 'me',
          createdAt: new Date().toISOString()
        }
      ]);
    }
  }, [isOpen]);

  const generateNewCode = () => {
    const code = 'FC-' + Math.random().toString(36).substring(2, 10).toUpperCase();
    setInviteCode(code);
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(inviteCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (!isOpen || !server) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        />
        
        <motion.div
          initial={{ scale: 0.9, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.9, opacity: 0, y: 20 }}
          className="relative w-full max-w-md bg-[#1E1F22] rounded-2xl shadow-2xl overflow-hidden border border-white/10"
        >
          {/* Header */}
          <div className="relative h-32 bg-gradient-to-br from-[#5865F2] to-[#4752C4] p-6 flex flex-col justify-end">
            <button 
              onClick={onClose}
              className="absolute top-4 right-4 p-2 text-white/60 hover:text-white hover:bg-white/10 rounded-full transition-all"
            >
              <X className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-white/20 backdrop-blur-md rounded-xl flex items-center justify-center border border-white/20">
                <Users className="w-6 h-6 text-white" />
              </div>
              <div>
                <h2 className="text-xl font-black text-white uppercase tracking-tight leading-none">Inviter des amis</h2>
                <p className="text-white/60 text-[10px] font-black uppercase tracking-widest mt-1 italic">{server.name}</p>
              </div>
            </div>
          </div>

          <div className="p-6 space-y-6">
            {/* Invite Link Section */}
            <div className="space-y-3">
              <label className="text-[10px] font-black uppercase tracking-widest text-[#B5BAC1]">Lien d'invitation du serveur</label>
              <div className="flex gap-2">
                <div className="flex-1 bg-[#111214] border border-white/5 rounded-xl px-4 py-3 flex items-center gap-3 group focus-within:border-[#5865F2]/50 transition-all">
                  <LinkIcon className="w-4 h-4 text-[#B5BAC1] group-focus-within:text-[#5865F2]" />
                  <input 
                    readOnly 
                    value={inviteCode}
                    className="bg-transparent border-none outline-none text-white font-bold text-sm w-full tracking-tight"
                  />
                </div>
                <button 
                  onClick={handleCopy}
                  className={cn(
                    "px-6 rounded-xl font-black uppercase tracking-widest text-xs transition-all flex items-center gap-2",
                    copied ? "bg-[#23A559] text-white" : "bg-[#5865F2] hover:bg-[#4752C4] text-white"
                  )}
                >
                  {copied ? <Check className="w-4 h-4" /> : "Copier"}
                </button>
              </div>
              <p className="text-[10px] text-[#B5BAC1] font-medium">
                Votre lien d'invitation expire dans <span className="text-white font-bold">7 jours</span>.
                <button 
                  onClick={() => setShowSettings(!showSettings)}
                  className="ml-1 text-[#5865F2] hover:underline font-bold"
                >
                  Modifier le lien d'invitation.
                </button>
              </p>
            </div>

            {/* Settings Section */}
            <AnimatePresence>
              {showSettings && (
                <motion.div 
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="overflow-hidden space-y-4 pt-2"
                >
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-[10px] font-black uppercase tracking-widest text-[#B5BAC1]">Expire après</label>
                      <select 
                        value={expiration}
                        onChange={(e) => setExpiration(e.target.value)}
                        className="w-full bg-[#111214] border border-white/5 rounded-xl px-3 py-2 text-white text-xs font-bold outline-none focus:border-[#5865F2]/50"
                      >
                        <option value="30_mins">30 Minutes</option>
                        <option value="1_hour">1 Heure</option>
                        <option value="6_hours">6 Heures</option>
                        <option value="12_hours">12 Heures</option>
                        <option value="1_day">1 Jour</option>
                        <option value="7_days">7 Jours</option>
                        <option value="never">Jamais</option>
                      </select>
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-black uppercase tracking-widest text-[#B5BAC1]">Nombre d'utilisations</label>
                      <select 
                        value={maxUses}
                        onChange={(e) => setMaxUses(e.target.value)}
                        className="w-full bg-[#111214] border border-white/5 rounded-xl px-3 py-2 text-white text-xs font-bold outline-none focus:border-[#5865F2]/50"
                      >
                        <option value="unlimited">Illimité</option>
                        <option value="1">1 Utilisation</option>
                        <option value="5">5 Utilisations</option>
                        <option value="10">10 Utilisations</option>
                        <option value="25">25 Utilisations</option>
                        <option value="50">50 Utilisations</option>
                        <option value="100">100 Utilisations</option>
                      </select>
                    </div>
                  </div>
                  <button 
                    onClick={() => {
                      generateNewCode();
                      setShowSettings(false);
                    }}
                    className="w-full py-2 bg-white/5 hover:bg-white/10 text-white text-[10px] font-black uppercase tracking-widest rounded-xl transition-all border border-white/5"
                  >
                    Générer un nouveau lien
                  </button>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Active Invites */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <label className="text-[10px] font-black uppercase tracking-widest text-[#B5BAC1]">Invitations actives</label>
                <span className="text-[10px] font-black text-[#5865F2] px-2 py-0.5 bg-[#5865F2]/10 rounded-full">{activeInvites.length}</span>
              </div>
              <div className="space-y-2 max-h-[120px] overflow-y-auto pr-1 custom-scrollbar">
                {activeInvites.map(invite => (
                  <div key={invite.id} className="bg-[#111214] rounded-xl p-3 flex items-center justify-between group border border-transparent hover:border-white/5 transition-all">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-white/5 rounded-lg flex items-center justify-center">
                        <Check className="w-4 h-4 text-[#23A559]" />
                      </div>
                      <div>
                        <p className="text-xs font-black text-white tracking-tight">{invite.code}</p>
                        <p className="text-[9px] text-[#B5BAC1] font-bold uppercase tracking-wider">
                          {invite.uses} / {invite.maxUses || '∞'} utilisations
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-all">
                      <button className="p-1.5 text-[#B5BAC1] hover:text-white hover:bg-white/5 rounded-lg transition-all" title="Réinitialiser">
                        <RefreshCw className="w-3.5 h-3.5" />
                      </button>
                      <button className="p-1.5 text-red-400 hover:text-white hover:bg-red-500 rounded-lg transition-all" title="Supprimer">
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="p-4 bg-[#111214] flex items-center justify-center gap-4">
            <div className="flex items-center gap-2 text-[#B5BAC1]">
              <Shield className="w-3.5 h-3.5" />
              <span className="text-[9px] font-black uppercase tracking-widest">Sécurisé par FastChat</span>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
