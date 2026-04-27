import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, User, Bell, Shield, Palette, Globe, LogOut, Camera, Check, Loader2, Smile, Clock, Image as ImageIcon, Zap, ChevronRight, Trash2, Bot, Sparkles, Languages, Mic, Layout, Volume2, Monitor, Smartphone, Sliders, Plus, LifeBuoy, CheckCircle, Facebook, Twitter, Youtube, Music, Gem, Lock, ChevronDown } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useChat } from '../context/ChatContext';
import { useTheme } from '../context/ThemeContext';
import { useTranslation } from '../hooks/useTranslation';
import { useCall } from '../context/CallContext';
import { cn } from '../lib/utils';
import { StatusIcon } from './StatusIcon';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({ isOpen, onClose }) => {
  const { user, logout, updateUser, changePassword, deactivateAccount, deleteAccount } = useAuth();
  const { updateProfile } = useChat();
  const { theme, setTheme } = useTheme();
  const { audioSettings, setAudioSettings } = useCall();
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState<string>('profile');
  const [isSaving, setIsSaving] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [ticketSubject, setTicketSubject] = useState('');
  const [ticketMessage, setTicketMessage] = useState('');
  const [isSubmittingTicket, setIsSubmittingTicket] = useState(false);
  const [ticketSuccess, setTicketSuccess] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [passwordSuccess, setPasswordSuccess] = useState(false);
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [showDeactivateConfirm, setShowDeactivateConfirm] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const initialFormData = React.useMemo(() => ({
    name: user?.name || '',
    bio: user?.bio || '',
    avatar: user?.avatar || '',
    theme: user?.theme || 'dark',
    notifications: user?.notifications !== false,
    sound: user?.sound !== false,
    preview: user?.preview !== false,
    dmSound: user?.dmSound !== false,
    language: user?.language || 'fr',
    bubbleColor: user?.bubbleColor || '#2563eb',
    messageBubbleColor: user?.bubbleColor || '#2563eb',
    age: user?.age || 18,
    contentFilter: user?.contentFilter || false,
    customStatus: user?.customStatus || { text: '', emoji: '' },
    banner: user?.banner || { type: 'color', value: '#5865F2' },
    badges: user?.badges || [],
    voiceInput: 'Default',
    voiceOutput: 'Default',
    inputVolume: 100,
    outputVolume: 100,
    compactMode: false,
    inputMode: user?.inputMode || 'voice_activity',
    directMessages: user?.directMessages || 'everyone', // everyone, friends, none
    sessions: user?.sessions || [],
    authorizedApps: user?.authorizedApps || [],
    connections: user?.connections || [],
    pronouns: user?.pronouns || '',
    notificationSettings: user?.notificationSettings || {
      desktop: true,
      sounds: true,
      emails: true
    }
  }), [user]);

  const [formData, setFormData] = useState(initialFormData);

  // Update formData when initialFormData changes (e.g. user logs in/out or updates)
  React.useEffect(() => {
    setFormData(initialFormData);
  }, [initialFormData]);

  const hasChanges = JSON.stringify(formData) !== JSON.stringify(initialFormData);

  const avatarInputRef = useRef<HTMLInputElement>(null);
  const bannerInputRef = useRef<HTMLInputElement>(null);

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    const uploadFormData = new FormData();
    uploadFormData.append('file', file);

    try {
      const response = await fetch('/api/upload', {
        method: 'POST',
        body: uploadFormData,
      });
      const data = await response.json();
      if (data.url) {
        setFormData(prev => ({ ...prev, avatar: data.url }));
      }
    } catch (error) {
      console.error('Upload failed', error);
    } finally {
      setIsUploading(false);
    }
  };

  const handleBannerChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    const uploadFormData = new FormData();
    uploadFormData.append('file', file);

    try {
      const response = await fetch('/api/upload', {
        method: 'POST',
        body: uploadFormData,
      });
      const data = await response.json();
      if (data.url) {
        setFormData(prev => ({ ...prev, banner: { type: 'image', value: data.url } }));
      }
    } catch (error) {
      console.error('Upload failed', error);
    } finally {
      setIsUploading(false);
    }
  };

  const handleSave = async () => {
    setIsSaving(true);
    await updateUser(formData);
    updateProfile(formData);
    setTimeout(() => {
      setIsSaving(false);
      onClose();
    }, 500);
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordError('');
    setPasswordSuccess(false);

    if (newPassword !== confirmPassword) {
      setPasswordError("Les nouveaux mots de passe ne correspondent pas.");
      return;
    }

    if (newPassword.length < 6) {
      setPasswordError("Le nouveau mot de passe doit faire au moins 6 caractères.");
      return;
    }

    setIsChangingPassword(true);
    try {
      await changePassword(currentPassword, newPassword);
      setPasswordSuccess(true);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setTimeout(() => setPasswordSuccess(false), 3000);
    } catch (err: any) {
      setPasswordError(err.message || "Une erreur est survenue.");
    } finally {
      setIsChangingPassword(false);
    }
  };

  const handleSubmitTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ticketSubject || !ticketMessage) return;

    setIsSubmittingTicket(true);
    try {
      const res = await fetch('/api/tickets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          creator: user?.name || user?.email,
          subject: ticketSubject,
          message: ticketMessage,
          priority: 'medium',
          status: 'open'
        })
      });
      if (res.ok) {
        setTicketSuccess(true);
        setTicketSubject('');
        setTicketMessage('');
        setTimeout(() => setTicketSuccess(false), 3000);
      }
    } catch (err) {
      console.error("Failed to submit ticket", err);
    } finally {
      setIsSubmittingTicket(false);
    }
  };

  const toggleBadge = (badge: string) => {
    setFormData(prev => ({
      ...prev,
      badges: prev.badges.includes(badge) 
        ? prev.badges.filter(b => b !== badge)
        : [...prev.badges, badge]
    }));
  };

  const sidebarGroups = [
    {
      title: "PARAMÈTRES UTILISATEUR",
      items: [
        { id: 'account', icon: User, label: 'Mon compte' },
        { id: 'profile', icon: Smile, label: 'Profil Utilisateur' },
        { id: 'privacy', icon: Shield, label: 'Confidentialité' },
        { id: 'authorized_apps', icon: Zap, label: 'Applications autorisées' },
        { id: 'connections', icon: Globe, label: 'Connexions' },
        { id: 'devices', icon: Smartphone, label: 'Appareils' },
      ]
    },
    {
      title: "PARAMÈTRES APP",
      items: [
        { id: 'appearance', icon: Palette, label: 'Apparence' },
        { id: 'accessibility', icon: Layout, label: 'Accessibilité' },
        { id: 'voice', icon: Mic, label: 'Voix & Vidéo' },
        { id: 'notifications', icon: Bell, label: 'Notifications' },
        { id: 'unlocks', icon: Gem, label: 'Déblocages' },
        { id: 'support', icon: LifeBuoy, label: 'Support & Tickets' },
      ]
    },
    {
      title: "PARAMÈTRES DE FACTURATION",
      items: [
        { id: 'nitro', icon: Zap, label: 'Nitro' },
        { id: 'boost', icon: Sparkles, label: 'Boost de serveur' },
        { id: 'subscriptions', icon: Clock, label: 'Abonnements' },
        { id: 'billing', icon: Sliders, label: 'Facturation' },
      ]
    },
    {
      title: "RÉSEAUX SOCIAUX",
      items: [
        { id: 'social_twitter', icon: Twitter, label: 'Twitter' },
        { id: 'social_facebook', icon: Facebook, label: 'Facebook' },
        { id: 'social_tiktok', icon: Music, label: 'TikTok' },
        { id: 'social_youtube', icon: Youtube, label: 'YouTube' },
      ]
    }
  ];

  const isUnlocked = (featureId: string) => {
    return user?.unlockedFeatures?.includes(featureId) || false;
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[150] flex items-center justify-center">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        />
        
        <motion.div
          initial={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.95, opacity: 0 }}
          className="relative bg-[#050505] w-full max-w-[1000px] h-[700px] rounded-2xl shadow-2xl overflow-hidden flex text-[#dbdee1] border border-white/10 backdrop-blur-xl"
        >
          {/* Sidebar */}
          <div className="w-64 bg-black/40 backdrop-blur-md flex flex-col overflow-y-auto no-scrollbar py-12 px-4 border-r border-white/5">
            <div className="flex-1 space-y-8">
              {sidebarGroups.map((group) => (
                <div key={group.title} className="px-2">
                  <h3 className="px-2 text-[10px] font-black uppercase tracking-[0.2em] text-white/30 mb-4">{group.title}</h3>
                  <nav className="space-y-1">
                    {group.items.map((item) => (
                      <button
                        key={item.id}
                        onClick={() => {
                          if (item.id.startsWith('social_')) {
                            const urls: Record<string, string> = {
                              social_facebook: 'https://facebook.com',
                              social_twitter: 'https://twitter.com',
                              social_tiktok: 'https://tiktok.com',
                              social_youtube: 'https://youtube.com'
                            };
                            window.open(urls[item.id], '_blank');
                          } else {
                            setActiveTab(item.id as any);
                          }
                        }}
                        className={cn(
                          "w-full flex items-center gap-3 px-3 py-2 rounded-lg text-[14px] font-semibold transition-all relative group",
                          activeTab === item.id 
                            ? "text-white bg-white/10 shadow-[0_0_20px_rgba(255,255,255,0.05)]" 
                            : "text-white/50 hover:text-white/80 hover:bg-white/5"
                        )}
                      >
                        {activeTab === item.id && (
                          <motion.div 
                            layoutId="activeTab"
                            className="absolute left-0 w-1 h-4 bg-blue-500 rounded-full"
                          />
                        )}
                        <item.icon className={cn(
                          "w-4 h-4 transition-colors",
                          activeTab === item.id ? "text-blue-400" : "text-white/30 group-hover:text-white/60"
                        )} />
                        {item.label}
                      </button>
                    ))}
                  </nav>
                </div>
              ))}
            </div>
            
            <div className="px-2 pt-6 border-t border-white/5 mt-auto">
              <button 
                onClick={logout}
                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-[14px] font-bold text-red-400 hover:bg-red-500/10 transition-all border border-transparent hover:border-red-500/20"
              >
                <LogOut className="w-4 h-4" />
                {t('settings.logout')}
              </button>
            </div>
          </div>

          {/* Content */}
          <div className="flex-1 flex flex-col bg-[#050505] relative overflow-hidden">
            {/* Background Glow */}
            <div className="absolute top-[-10%] right-[-10%] w-[40%] h-[40%] bg-blue-600/10 blur-[120px] rounded-full pointer-events-none" />
            <div className="absolute bottom-[-10%] left-[-10%] w-[40%] h-[40%] bg-purple-600/10 blur-[120px] rounded-full pointer-events-none" />
            
            <div className="absolute top-6 right-8 z-20">
              <button 
                onClick={onClose} 
                className="flex flex-col items-center gap-1 group"
              >
                <div className="p-2.5 border border-white/10 rounded-full group-hover:bg-white/10 group-hover:border-white/20 transition-all">
                  <X className="w-5 h-5 text-white/50 group-hover:text-white" />
                </div>
                <span className="text-[10px] font-black text-white/30 uppercase tracking-widest group-hover:text-white/50 transition-colors">Esc</span>
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-12 no-scrollbar relative z-10">
              {activeTab === 'account' && (
                <div className="max-w-[660px] mx-auto">
                  <h2 className="text-2xl font-black text-white mb-8 tracking-tight uppercase italic">Mon compte</h2>
                  
                  {/* Profile Preview Card */}
                  <div className="bg-white/[0.03] backdrop-blur-md rounded-2xl overflow-hidden shadow-2xl border border-white/10 mb-10 group">
                    <div className="h-32 w-full relative overflow-hidden">
                      <div 
                        className="absolute inset-0 transition-transform duration-700 group-hover:scale-110 bg-cover bg-center" 
                        style={{ 
                          backgroundColor: formData.banner?.type === 'color' ? formData.banner.value : '#5865f2',
                          backgroundImage: formData.banner?.type === 'image' ? `url(${formData.banner.value})` : 'none'
                        }} 
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                      
                      <div className="absolute -bottom-12 left-6 p-1.5 bg-[#050505] rounded-2xl border border-white/10 shadow-2xl">
                        <div className="relative">
                          <img src={formData.avatar} className="w-24 h-24 rounded-xl object-cover" alt="" />
                          <div className="absolute -bottom-1 -right-1">
                            <StatusIcon status={user?.status || 'online'} size={24} className="border-4 border-[#050505]" />
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="pt-16 pb-8 px-8 flex items-start justify-between">
                      <div>
                        <h3 className="text-2xl font-black text-white flex items-center gap-3 tracking-tight">
                          {formData.name.toUpperCase()}
                          <span className="text-white/30 font-medium text-base tracking-normal">#{user?.id.slice(0, 4).toUpperCase()}</span>
                        </h3>
                        <p className="text-white/40 text-xs mt-2 font-medium uppercase tracking-widest">Membre depuis le 24 mars 2026</p>
                      </div>
                      <button 
                        onClick={() => setActiveTab('profile')}
                        className="bg-blue-600 hover:bg-blue-500 text-white text-xs font-black uppercase tracking-widest px-6 py-3 rounded-xl transition-all shadow-[0_0_20px_rgba(59,130,246,0.3)] hover:shadow-[0_0_30px_rgba(59,130,246,0.5)] active:scale-95"
                      >
                        Modifier le profil
                      </button>
                    </div>

                    {/* Account Details Grid */}
                    <div className="px-8 pb-8">
                      <div className="bg-black/40 rounded-xl p-6 space-y-6 border border-white/5">
                        <div className="flex justify-between items-center group/item">
                          <div>
                            <p className="text-[10px] font-black text-white/30 uppercase mb-1.5 tracking-[0.2em]">Nom d'affichage</p>
                            <p className="text-white text-base font-bold">{formData.name}</p>
                          </div>
                          <button className="text-blue-400 hover:text-blue-300 text-xs font-bold opacity-0 group-hover/item:opacity-100 transition-opacity">Modifier</button>
                        </div>

                        <div className="flex justify-between items-center group/item">
                          <div>
                            <p className="text-[10px] font-black text-white/30 uppercase mb-1.5 tracking-[0.2em]">Nom d'utilisateur</p>
                            <p className="text-white text-base font-bold">{user?.email?.split('@')[0] || 'utilisateur'}</p>
                          </div>
                          <button className="text-blue-400 hover:text-blue-300 text-xs font-bold opacity-0 group-hover/item:opacity-100 transition-opacity">Modifier</button>
                        </div>

                        <div className="flex justify-between items-center group/item">
                          <div>
                            <p className="text-[10px] font-black text-white/30 uppercase mb-1.5 tracking-[0.2em]">E-mail</p>
                            <p className="text-white text-base font-bold flex items-center gap-3">
                              {user?.email ? (
                                <>
                                  <span className="font-mono">{user.email.split('@')[0].slice(0, 3)}********@{user.email.split('@')[1]}</span>
                                  <span className="text-blue-400 hover:underline cursor-pointer text-xs font-bold uppercase tracking-tighter">Afficher</span>
                                </>
                              ) : (
                                "Non renseigné"
                              )}
                            </p>
                          </div>
                          <button className="text-blue-400 hover:text-blue-300 text-xs font-bold opacity-0 group-hover/item:opacity-100 transition-opacity">Modifier</button>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Password Section */}
                  <div className="space-y-10 pb-20">
                    <div>
                      <h3 className="text-[11px] font-black text-white/30 uppercase mb-6 tracking-[0.3em]">Mot de passe et authentification</h3>
                      <div className="bg-white/[0.03] p-6 rounded-2xl flex items-center justify-between border border-white/5 hover:border-white/10 transition-colors">
                        <div>
                          <p className="text-white font-black text-base tracking-tight mb-1">Changer le mot de passe</p>
                          <p className="text-xs text-white/40 font-medium">Il est recommandé d'utiliser un mot de passe fort et unique.</p>
                        </div>
                        <button 
                          onClick={() => {
                            const form = document.getElementById('password-form');
                            form?.scrollIntoView({ behavior: 'smooth' });
                          }}
                          className="bg-white/10 hover:bg-white/20 text-white text-xs font-black uppercase tracking-widest px-6 py-3 rounded-xl transition-all active:scale-95"
                        >
                          Modifier
                        </button>
                      </div>
                    </div>
                    
                    <div className="pt-6">
                      <h3 className="text-[11px] font-black text-red-500/50 uppercase mb-6 tracking-[0.3em]">Zone de danger</h3>
                      <div className="bg-red-500/5 p-6 rounded-2xl border border-red-500/10 space-y-6">
                        <p className="text-sm text-white/60 font-medium leading-relaxed">Vous pouvez désactiver votre compte temporairement si vous avez besoin d'une pause, ou le supprimer définitivement si vous ne souhaitez plus utiliser FastChat.</p>
                        <div className="flex gap-4">
                          <button 
                            onClick={() => setShowDeactivateConfirm(true)}
                            className="bg-white/5 hover:bg-white/10 text-white text-xs font-black uppercase tracking-widest px-6 py-3 rounded-xl transition-all active:scale-95 border border-white/5"
                          >
                            Désactiver le compte
                          </button>
                          <button 
                            onClick={() => setShowDeleteConfirm(true)}
                            className="bg-red-500/10 hover:bg-red-500/20 text-red-500 text-xs font-black uppercase tracking-widest px-6 py-3 rounded-xl transition-all active:scale-95 border border-red-500/20"
                          >
                            Supprimer le compte
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'profile' && (
                <div className="max-w-[740px] mx-auto pb-20">
                  <h2 className="text-2xl font-black text-white mb-8 tracking-tight uppercase italic">Profil d'utilisateur</h2>
                  
                  <div className="flex border-b border-white/5 mb-10">
                    <button className="px-6 py-4 text-xs font-black uppercase tracking-widest text-white border-b-2 border-blue-500">Profil d'utilisateur</button>
                    <button className="px-6 py-4 text-xs font-black uppercase tracking-widest text-white/40 hover:text-white/80 transition-colors">Profils de serveur</button>
                  </div>

                  <div className="flex flex-col lg:flex-row gap-12">
                    <div className="flex-1 space-y-10">
                      <section className="space-y-6">
                        <div>
                          <label className="block text-[10px] font-black text-white/30 uppercase mb-3 tracking-[0.2em]">Nom d'affichage</label>
                          <input 
                            type="text" 
                            value={formData.name}
                            onChange={(e) => setFormData({...formData, name: e.target.value})}
                            className="w-full bg-white/[0.03] text-white p-4 rounded-xl border border-white/10 focus:outline-none focus:border-blue-500 transition-all font-bold placeholder:text-white/10"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] font-black text-white/30 uppercase mb-3 tracking-[0.2em]">Statut personnalisé</label>
                          <div className="flex flex-col gap-3">
                            <div className="flex gap-2">
                              <input 
                                type="text" 
                                placeholder="Emoji (ex: 🚀)"
                                value={formData.customStatus?.emoji || ''}
                                onChange={(e) => setFormData({...formData, customStatus: { ...formData.customStatus, emoji: e.target.value, text: formData.customStatus?.text || '' }})}
                                className="w-20 bg-white/[0.03] text-white p-4 rounded-xl border border-white/10 focus:outline-none focus:border-blue-500 transition-all font-bold placeholder:text-white/10 text-center"
                                maxLength={2}
                              />
                              <input 
                                type="text" 
                                placeholder="Que fais-tu ?"
                                value={formData.customStatus?.text || ''}
                                onChange={(e) => setFormData({...formData, customStatus: { ...formData.customStatus, text: e.target.value, emoji: formData.customStatus?.emoji || '' }})}
                                className="flex-1 bg-white/[0.03] text-white p-4 rounded-xl border border-white/10 focus:outline-none focus:border-blue-500 transition-all font-bold placeholder:text-white/10"
                              />
                            </div>
                            <div className="flex items-center gap-3">
                              <span className="text-xs text-white/40 font-bold">Expire dans :</span>
                              <select 
                                className="bg-white/[0.03] text-white p-2 rounded-lg border border-white/10 focus:outline-none focus:border-blue-500 text-xs font-bold"
                                onChange={(e) => {
                                  let expiresAt = undefined;
                                  if (e.target.value !== 'never') {
                                    const date = new Date();
                                    date.setHours(date.getHours() + parseInt(e.target.value));
                                    expiresAt = date.toISOString();
                                  }
                                  setFormData({...formData, customStatus: { ...formData.customStatus, text: formData.customStatus?.text || '', emoji: formData.customStatus?.emoji || '', expiresAt }});
                                }}
                              >
                                <option value="never">Jamais</option>
                                <option value="1">1 heure</option>
                                <option value="4">4 heures</option>
                                <option value="24">1 jour</option>
                              </select>
                            </div>
                          </div>
                        </div>
                        <div>
                          <label className="block text-[10px] font-black text-white/30 uppercase mb-3 tracking-[0.2em]">Pronoms</label>
                          <input 
                            type="text" 
                            value={formData.pronouns || ''}
                            onChange={(e) => setFormData({...formData, pronouns: e.target.value})}
                            placeholder="Ajouter des pronoms"
                            className="w-full bg-white/[0.03] text-white p-4 rounded-xl border border-white/10 focus:outline-none focus:border-blue-500 transition-all font-bold placeholder:text-white/10"
                          />
                        </div>
                      </section>

                      <section className="space-y-6 pt-6 border-t border-white/5">
                        <h3 className="text-[11px] font-black text-white/30 uppercase tracking-[0.2em]">Avatar</h3>
                        <div className="flex gap-4">
                          <input 
                            type="file" 
                            ref={avatarInputRef} 
                            onChange={handleAvatarChange} 
                            accept="image/*" 
                            className="hidden" 
                          />
                          <button 
                            onClick={() => avatarInputRef.current?.click()}
                            className="bg-blue-600 hover:bg-blue-500 text-white text-xs font-black uppercase tracking-widest px-6 py-3 rounded-xl transition-all active:scale-95"
                          >
                            Modifier l'avatar
                          </button>
                          <button 
                            onClick={() => setFormData({...formData, avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${formData.name}`})}
                            className="text-white/60 hover:text-white text-xs font-bold px-4 py-3 transition-colors"
                          >
                            Supprimer l'avatar
                          </button>
                        </div>
                      </section>

                      <section className="space-y-6 pt-6 border-t border-white/5">
                        <h3 className="text-[11px] font-black text-white/30 uppercase tracking-[0.2em]">Bannière de profil</h3>
                        <div className="flex gap-4 items-center">
                          <input 
                            type="file" 
                            ref={bannerInputRef} 
                            onChange={handleBannerChange} 
                            accept="image/*" 
                            className="hidden" 
                          />
                          <button 
                            onClick={() => bannerInputRef.current?.click()}
                            className="bg-blue-600 hover:bg-blue-500 text-white text-xs font-black uppercase tracking-widest px-6 py-3 rounded-xl transition-all active:scale-95"
                          >
                            Modifier la bannière
                          </button>
                          <div className="flex items-center gap-2">
                            <span className="text-xs text-white/40 font-bold">ou couleur :</span>
                            <input 
                              type="color" 
                              value={formData.banner?.type === 'color' ? formData.banner.value : '#5865F2'}
                              onChange={(e) => setFormData({...formData, banner: { type: 'color', value: e.target.value }})}
                              className="w-8 h-8 rounded cursor-pointer border-0 p-0 bg-transparent"
                            />
                          </div>
                        </div>
                      </section>

                      <section className="space-y-6 pt-6 border-t border-white/5">
                        <div className="flex items-center justify-between">
                          <h3 className="text-[11px] font-black text-white/30 uppercase tracking-[0.2em]">Couleur des bulles de message</h3>
                          <div className="flex items-center gap-2">
                            <input 
                              type="color" 
                              value={formData.bubbleColor || '#2563eb'}
                              onChange={(e) => setFormData({...formData, bubbleColor: e.target.value})}
                              className="w-8 h-8 rounded cursor-pointer border-0 p-0 bg-transparent"
                            />
                            <button 
                              onClick={() => setFormData({...formData, bubbleColor: '#2563eb'})}
                              className="text-white/40 hover:text-white text-[10px] font-bold uppercase tracking-widest transition-colors"
                            >
                              Réinitialiser
                            </button>
                          </div>
                        </div>
                        <p className="text-xs text-white/40 font-medium">Personnalisez la couleur de vos bulles de chat.</p>
                      </section>

                      <section className="space-y-6 pt-6 border-t border-white/5">
                        <div className="flex items-center justify-between">
                          <h3 className="text-[11px] font-black text-white/30 uppercase tracking-[0.2em]">À propos de moi</h3>
                          <span className="text-[10px] font-bold text-white/20">{formData.bio.length}/190</span>
                        </div>
                        <p className="text-xs text-white/40 font-medium">Vous pouvez utiliser du Markdown et des liens si vous le souhaitez.</p>
                        <textarea 
                          value={formData.bio}
                          onChange={(e) => setFormData({...formData, bio: e.target.value})}
                          rows={5}
                          maxLength={190}
                          className="w-full bg-white/[0.03] text-white p-4 rounded-xl border border-white/10 focus:outline-none focus:border-blue-500 transition-all font-medium resize-none placeholder:text-white/10"
                        />
                      </section>
                    </div>

                    <div className="w-full lg:w-[320px] shrink-0">
                      <h3 className="text-[11px] font-black text-white/30 uppercase mb-6 tracking-[0.2em]">Aperçu</h3>
                      <div className="bg-white/[0.03] backdrop-blur-md rounded-2xl overflow-hidden shadow-2xl border border-white/10 sticky top-4">
                        <div 
                          className="h-20 w-full relative bg-cover bg-center" 
                          style={{ 
                            backgroundColor: formData.banner?.type === 'color' ? formData.banner.value : '#5865f2',
                            backgroundImage: formData.banner?.type === 'image' ? `url(${formData.banner.value})` : 'none'
                          }}
                        >
                          <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
                          <div className="absolute -bottom-10 left-4 p-1 bg-[#050505] rounded-2xl border border-white/10">
                            <div className="relative">
                              <img src={formData.avatar} className="w-20 h-20 rounded-xl object-cover" alt="" />
                              <div className="absolute -bottom-1 -right-1">
                                <StatusIcon status={user?.status || 'online'} size={20} className="border-4 border-[#050505]" />
                              </div>
                            </div>
                          </div>
                        </div>
                        <div className="pt-14 pb-6 px-6">
                          <div className="bg-black/40 rounded-xl p-4 border border-white/5">
                            <h4 className="text-white font-black flex items-center gap-2 tracking-tight">
                              {formData.name}
                              <span className="text-white/30 font-medium text-xs tracking-normal">#{user?.id.slice(0, 4).toUpperCase()}</span>
                            </h4>

                            {(formData.customStatus?.text || formData.customStatus?.emoji) && (
                              <div className="mt-2 text-sm text-white/80 font-medium flex items-center gap-2">
                                {formData.customStatus.emoji && <span>{formData.customStatus.emoji}</span>}
                                {formData.customStatus.text && <span>{formData.customStatus.text}</span>}
                              </div>
                            )}
                            
                            <div className="mt-4 pt-4 border-t border-white/5">
                              <p className="text-[9px] font-black text-white/30 uppercase mb-2 tracking-[0.2em]">À propos de moi</p>
                              <p className="text-xs text-white/80 leading-relaxed whitespace-pre-wrap">{formData.bio || "Rien à voir ici pour l'instant..."}</p>
                            </div>

                            <div className="mt-4 pt-4 border-t border-white/5">
                              <p className="text-[9px] font-black text-white/30 uppercase mb-2 tracking-[0.2em]">Membre de Fast Chat depuis le</p>
                              <p className="text-xs text-white/80 font-medium">24 mars 2026</p>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'privacy' && (
                <div className="max-w-[660px] mx-auto">
                  <h2 className="text-2xl font-black text-white mb-8 tracking-tight uppercase italic">Confidentialité et sécurité</h2>
                  
                  <div className="space-y-10">
                    <section>
                      <h3 className="text-[11px] font-black text-white/30 uppercase mb-6 tracking-[0.2em]">Messagerie directe sécurisée</h3>
                      <p className="text-sm text-white/40 mb-6 leading-relaxed">Analyse et supprime automatiquement les messages directs que tu reçois et qui contiennent du contenu multimédia explicite.</p>
                      
                      <div className="space-y-3">
                        {([
                          { id: 'everyone', label: 'Protégez-moi', desc: 'Analyse les messages directs de tout le monde.', color: '#23a55a' },
                          { id: 'friends', label: 'Mes amis sont sympas', desc: 'Analyse les messages directs de tout le monde, sauf de mes amis.', color: '#f0b232' },
                          { id: 'none', label: 'Je vis dangereusement', desc: 'N\'analyse rien du tout.', color: '#f23f42' }
                        ] as const).map((opt) => (
                          <div 
                            key={opt.id}
                            onClick={() => setFormData({...formData, directMessages: opt.id})}
                            className={cn(
                              "p-5 rounded-2xl border-2 cursor-pointer transition-all flex items-center gap-5",
                              formData.directMessages === opt.id 
                                ? "bg-white/[0.05] border-blue-500 shadow-[0_0_20px_rgba(59,130,246,0.1)]" 
                                : "bg-white/[0.02] border-transparent hover:bg-white/[0.04]"
                            )}
                          >
                            <div className={cn(
                              "w-6 h-6 rounded-full border-2 flex items-center justify-center transition-colors",
                              formData.directMessages === opt.id ? "border-blue-500" : "border-white/10"
                            )}>
                              {formData.directMessages === opt.id && <div className="w-3 h-3 rounded-full bg-blue-500 shadow-[0_0_10px_rgba(59,130,246,0.8)]" />}
                            </div>
                            <div>
                              <p className="font-black text-white tracking-tight" style={{ color: formData.directMessages === opt.id ? 'white' : opt.color }}>{opt.label}</p>
                              <p className="text-xs text-white/40 font-medium">{opt.desc}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </section>

                    <section className="pt-10 border-t border-white/5">
                      <div className="flex justify-between items-center gap-8">
                        <div>
                          <h3 className="text-white font-black tracking-tight mb-1">Autoriser les messages directs des membres du serveur</h3>
                          <p className="text-xs text-white/40 font-medium leading-relaxed">Ce paramètre s'applique lorsque tu rejoins un nouveau serveur. Il ne s'applique pas rétroactivement aux serveurs dont tu fais déjà partie.</p>
                        </div>
                        <button 
                          onClick={() => setFormData({...formData, contentFilter: !formData.contentFilter})}
                          className={cn(
                            "w-12 h-6 rounded-full relative transition-all shrink-0",
                            formData.contentFilter ? "bg-blue-500" : "bg-white/10"
                          )}
                        >
                          <div className={cn(
                            "absolute top-1 w-4 h-4 bg-white rounded-full transition-all shadow-lg",
                            formData.contentFilter ? "left-7" : "left-1"
                          )} />
                        </button>
                      </div>
                    </section>
                  </div>
                </div>
              )}

              {activeTab === 'devices' && (
                <div className="max-w-[660px] mx-auto">
                  <h2 className="text-2xl font-black text-white mb-2 tracking-tight uppercase italic">Appareils</h2>
                  <p className="text-sm text-white/40 mb-8 font-medium">Voici tous les appareils sur lesquels tu es actuellement connecté à FastChat. Tu peux te déconnecter de n'importe lequel d'entre eux.</p>
                  
                  <div className="space-y-4">
                    <div className="bg-white/[0.03] rounded-2xl p-5 flex items-center gap-5 border border-blue-500/30 shadow-[0_0_30px_rgba(59,130,246,0.05)]">
                      <div className="w-14 h-14 rounded-xl bg-blue-500/10 flex items-center justify-center text-blue-400">
                        <Monitor className="w-7 h-7" />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-3">
                          <p className="font-black text-white tracking-tight">Windows • Navigateur Chrome</p>
                          <span className="text-[9px] font-black uppercase bg-blue-500 text-white px-2 py-0.5 rounded-full tracking-widest">Actuel</span>
                        </div>
                        <p className="text-xs text-white/30 font-medium mt-1">Paris, France • Il y a 2 minutes</p>
                      </div>
                    </div>

                    {(user?.sessions || []).filter((s: any) => s.id !== 'current').map((session: any) => (
                      <div key={session.id} className="bg-white/[0.02] rounded-2xl p-5 flex items-center gap-5 border border-white/5 group hover:bg-white/[0.04] transition-all">
                        <div className="w-14 h-14 rounded-xl bg-white/5 flex items-center justify-center text-white/30 group-hover:text-white/60 transition-colors">
                          {session.type === 'mobile' ? <Smartphone className="w-7 h-7" /> : <Monitor className="w-7 h-7" />}
                        </div>
                        <div className="flex-1">
                          <p className="font-black text-white tracking-tight">{session.device} • {session.browser}</p>
                          <p className="text-xs text-white/30 font-medium mt-1">{session.location} • {session.lastActive}</p>
                        </div>
                        <button 
                          onClick={() => {
                            setFormData(prev => ({
                              ...prev,
                              sessions: (prev.sessions || []).filter((s: any) => s.id !== session.id)
                            }));
                          }}
                          className="text-red-400 hover:text-red-300 text-xs font-black uppercase tracking-widest opacity-0 group-hover:opacity-100 transition-all"
                        >
                          Déconnexion
                        </button>
                      </div>
                    ))}
                  </div>

                  <div className="mt-10 pt-10 border-t border-white/5">
                    <button className="w-full py-4 border border-red-500/30 text-red-500 hover:bg-red-500 hover:text-white rounded-xl font-black uppercase tracking-widest text-xs transition-all active:scale-[0.98]">
                      Se déconnecter de tous les autres appareils
                    </button>
                  </div>
                </div>
              )}

              {activeTab === 'authorized_apps' && (
                <div className="max-w-[660px] mx-auto">
                  <h2 className="text-2xl font-black text-white mb-2 tracking-tight uppercase italic">Applications autorisées</h2>
                  <p className="text-sm text-white/40 mb-8 font-medium">Ces applications ont accès à ton compte FastChat. Gère leurs permissions ici.</p>
                  
                  <div className="space-y-4">
                    {(user?.authorizedApps || [
                      { id: '1', name: 'FastChat Bot Manager', permissions: ['Identité', 'Serveurs'], icon: Zap }
                    ]).map((app: any) => (
                      <div key={app.id} className="bg-white/[0.02] border border-white/5 rounded-2xl p-6 flex items-center gap-6 group hover:bg-white/[0.04] transition-all">
                        <div className="w-14 h-14 rounded-xl bg-blue-500/10 flex items-center justify-center text-blue-400 group-hover:scale-110 transition-transform">
                          <Zap className="w-7 h-7" />
                        </div>
                        <div className="flex-1">
                          <p className="font-black text-white tracking-tight text-lg">{app.name}</p>
                          <div className="flex flex-wrap gap-2 mt-2">
                            {app.permissions.map((p: string) => (
                              <span key={p} className="text-[9px] font-black uppercase bg-white/5 text-white/40 px-2 py-0.5 rounded-full tracking-widest border border-white/5">{p}</span>
                            ))}
                          </div>
                        </div>
                        <button className="text-red-400 hover:text-red-300 text-xs font-black uppercase tracking-widest opacity-0 group-hover:opacity-100 transition-all">
                          Révoquer
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeTab === 'connections' && (
                <div className="max-w-[660px] mx-auto">
                  <h2 className="text-2xl font-black text-white mb-2 tracking-tight uppercase italic">Connexions</h2>
                  <p className="text-sm text-white/40 mb-8 font-medium">Connecte tes comptes tiers pour afficher des badges sur ton profil et partager ton activité.</p>
                  
                  <div className="grid grid-cols-3 sm:grid-cols-6 gap-3 mb-10">
                    {[
                      { id: 'github', icon: 'https://github.githubassets.com/images/modules/logos_page/GitHub-Mark.png', label: 'GitHub' },
                      { id: 'spotify', icon: 'https://storage.googleapis.com/pr-newsroom-wp/1/2018/11/Spotify_Logo_RGB_Green.png', label: 'Spotify' },
                      { id: 'steam', icon: 'https://store.akamai.steamstatic.com/public/shared/images/header/logo_steam.svg?t=962016', label: 'Steam' },
                      { id: 'twitch', icon: 'https://static.twitchcdn.net/assets/favicon-32-d6025c14e900565d6177.png', label: 'Twitch' },
                      { id: 'youtube', icon: 'https://www.youtube.com/s/desktop/28e6709a/img/favicon_32x32.png', label: 'YouTube' },
                      { id: 'reddit', icon: 'https://www.redditstatic.com/desktop2x/img/favicon/favicon-32x32.png', label: 'Reddit' }
                    ].map((conn) => (
                      <button 
                        key={conn.id} 
                        onClick={() => {
                          if (!formData.connections?.find((c: any) => c.id === conn.id)) {
                            setFormData(prev => ({
                              ...prev,
                              connections: [...(prev.connections || []), { id: conn.id, name: conn.label, icon: conn.icon }]
                            }));
                          }
                        }}
                        className={cn(
                          "bg-white/[0.03] hover:bg-white/[0.06] p-4 rounded-2xl flex flex-col items-center gap-3 transition-all border-2 group",
                          formData.connections?.find((c: any) => c.id === conn.id) 
                            ? "border-green-500 shadow-[0_0_15px_rgba(34,197,94,0.2)]" 
                            : "border-transparent hover:border-blue-500/50"
                        )}
                      >
                        <img src={conn.icon} className="w-8 h-8 object-contain group-hover:scale-110 transition-transform" alt="" referrerPolicy="no-referrer" />
                        <span className="text-[9px] text-white/40 font-black uppercase tracking-widest group-hover:text-white transition-colors">{conn.label}</span>
                      </button>
                    ))}
                  </div>

                  {formData.connections?.length > 0 && (
                    <div className="space-y-4">
                      <h3 className="text-[11px] font-black text-white/30 uppercase mb-4 tracking-[0.2em]">Tes connexions actives</h3>
                      {formData.connections.map((conn: any) => (
                        <div key={conn.id} className="bg-white/[0.02] border border-white/5 p-5 rounded-2xl flex items-center justify-between group hover:bg-white/[0.04] transition-all">
                          <div className="flex items-center gap-4">
                            <img src={conn.icon} className="w-7 h-7 object-contain" alt="" referrerPolicy="no-referrer" />
                            <span className="text-white font-black tracking-tight">{conn.name}</span>
                          </div>
                          <button 
                            onClick={() => {
                              setFormData(prev => ({
                                ...prev,
                                connections: prev.connections.filter((c: any) => c.id !== conn.id)
                              }));
                            }}
                            className="text-red-400 hover:text-red-300 text-[10px] font-black uppercase tracking-widest opacity-0 group-hover:opacity-100 transition-all"
                          >
                            Déconnecter
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'unlocks' && (
                <div className="max-w-[660px] mx-auto pb-20">
                  <h2 className="text-2xl font-black text-white mb-2 tracking-tight uppercase italic">Déblocages Fonctionnels</h2>
                  <p className="text-sm text-white/40 mb-8 font-medium">Utilise tes diamants gagnés en discutant pour débloquer des fonctionnalités exclusives.</p>
                  
                  <div className="bg-blue-500/10 border border-blue-500/20 rounded-2xl p-6 mb-10 flex items-center gap-6 shadow-[0_0_30px_rgba(59,130,246,0.05)]">
                    <div className="w-16 h-16 bg-blue-500/20 rounded-2xl flex items-center justify-center text-blue-400">
                      <Gem className="w-8 h-8 animate-pulse" />
                    </div>
                    <div>
                      <p className="text-white font-black tracking-tight text-lg">Gagne des diamants !</p>
                      <p className="text-xs text-white/40 font-medium">Tu gagnes <span className="text-blue-400 font-black">0.5 diamant</span> pour chaque message envoyé.</p>
                    </div>
                    <div className="ml-auto bg-black/40 px-6 py-3 rounded-xl border border-white/5 flex items-center gap-3 shadow-inner">
                      <Gem className="w-5 h-5 text-blue-400" />
                      <span className="text-2xl font-black text-white italic">{user?.diamonds || 0}</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    {[
                      { id: 'custom_bubble', label: 'Bulles Personnalisées', price: 500, icon: Palette, desc: 'Change la couleur de tes bulles de message.' },
                      { id: 'custom_banner', label: 'Bannières de Profil', price: 750, icon: ImageIcon, desc: 'Personnalisation complète de ta bannière de profil.' },
                      { id: 'animated_avatar', label: 'Avatars Animés', price: 1000, icon: Zap, desc: 'Utilise des GIFs animés comme photo de profil.' },
                      { id: 'advanced_themes', label: 'Thèmes Premium', price: 1500, icon: Sliders, desc: 'Débloque les thèmes Atmosphérique et Cyberpunk.' },
                      { id: 'custom_status_emoji', label: 'Emojis de Statut', price: 300, icon: Smile, desc: 'Ajoute des emojis personnalisés à ton statut.' },
                      { id: 'voice_effects', label: 'Effets de Voix', price: 1200, icon: Mic, desc: 'Débloque des filtres vocaux pour les salons.' },
                    ].map((feature) => (
                      <div key={feature.id} className="bg-white/[0.02] p-6 rounded-2xl border border-white/5 flex flex-col justify-between group hover:bg-white/[0.04] hover:border-blue-500/30 transition-all shadow-lg">
                        <div className="flex items-start gap-4 mb-6">
                          <div className="w-12 h-12 bg-white/5 rounded-xl flex items-center justify-center text-white/30 group-hover:text-blue-400 group-hover:bg-blue-500/10 transition-all">
                            <feature.icon className="w-6 h-6" />
                          </div>
                          <div>
                            <h3 className="font-black text-white tracking-tight">{feature.label}</h3>
                            <p className="text-[11px] text-white/40 mt-1 font-medium leading-relaxed">{feature.desc}</p>
                          </div>
                        </div>
                        
                        <div className="flex items-center justify-between mt-auto pt-5 border-t border-white/5">
                          {isUnlocked(feature.id) ? (
                            <div className="flex items-center gap-2 text-green-400 font-black text-[10px] uppercase tracking-widest">
                              <CheckCircle className="w-4 h-4" />
                              Débloqué
                            </div>
                          ) : (
                            <>
                              <div className="flex items-center gap-2 text-blue-400 font-black text-lg italic">
                                <Gem className="w-4 h-4" />
                                <span>{feature.price}</span>
                              </div>
                              <button 
                                onClick={async () => {
                                  if ((user?.diamonds || 0) >= feature.price) {
                                    await updateUser({
                                      diamonds: (user?.diamonds || 0) - feature.price,
                                      unlockedFeatures: [...(user?.unlockedFeatures || []), feature.id]
                                    });
                                  } else {
                                    alert("Pas assez de diamants ! Gagne-en en envoyant des messages !");
                                  }
                                }}
                                className="bg-blue-600 hover:bg-blue-500 text-white text-[10px] font-black px-5 py-2 rounded-lg uppercase tracking-widest transition-all active:scale-95 shadow-[0_0_15px_rgba(37,99,235,0.3)]"
                              >
                                Débloquer
                              </button>
                            </>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeTab === 'nitro' && (
                <div className="max-w-[660px] mx-auto">
                  <div className="bg-gradient-to-br from-[#ff73fa] to-[#5865f2] rounded-3xl p-10 text-white mb-10 relative overflow-hidden shadow-[0_0_50px_rgba(255,115,250,0.2)]">
                    <div className="relative z-10">
                      <div className="flex items-center gap-3 mb-4">
                        <Zap className="w-8 h-8 text-white fill-white" />
                        <h2 className="text-4xl font-black italic uppercase tracking-tighter">Nitro</h2>
                      </div>
                      <p className="text-xl font-medium mb-8 text-white/90 leading-relaxed">Débloque des avantages exclusifs et soutiens l'évolution de FastChat !</p>
                      <ul className="space-y-4 mb-10">
                        {[
                          'Emojis personnalisés partout',
                          'Autocollants animés & Emojis HD',
                          'Partage d\'écran en 4K / 60 FPS',
                          'Profils personnalisés par serveur',
                          'Taille de fichier jusqu\'à 500 Mo'
                        ].map((benefit) => (
                          <li key={benefit} className="flex items-center gap-3 font-black tracking-tight">
                            <div className="w-5 h-5 rounded-full bg-white/20 flex items-center justify-center">
                              <Check className="w-3 h-3 text-white" />
                            </div>
                            {benefit}
                          </li>
                        ))}
                      </ul>
                      <button className="bg-white text-blue-600 font-black px-10 py-4 rounded-2xl hover:scale-105 transition-all active:scale-95 shadow-xl uppercase tracking-widest text-sm">
                        S'abonner à Nitro
                      </button>
                    </div>
                    <Zap className="absolute -right-10 -bottom-10 w-80 h-80 opacity-10 rotate-12 pointer-events-none" />
                  </div>
                </div>
              )}

              {activeTab === 'boost' && (
                <div className="max-w-[660px] mx-auto">
                  <h2 className="text-2xl font-black text-white mb-2 tracking-tight uppercase italic">Boost de serveur</h2>
                  <p className="text-sm text-white/40 mb-8 font-medium">Soutiens tes serveurs préférés et débloque des avantages collectifs incroyables.</p>
                  
                  <div className="bg-white/[0.02] rounded-3xl p-12 text-center space-y-6 border-2 border-dashed border-white/5 shadow-inner">
                    <div className="w-20 h-20 bg-pink-500/10 rounded-3xl flex items-center justify-center mx-auto text-pink-400 shadow-[0_0_30px_rgba(236,72,153,0.1)]">
                      <Sparkles className="w-10 h-10" />
                    </div>
                    <div>
                      <h3 className="text-white font-black text-2xl tracking-tight mb-2">Tu n'as aucun Boost actif</h3>
                      <p className="text-sm text-white/30 max-w-sm mx-auto font-medium leading-relaxed">Abonne-toi à Nitro pour obtenir 2 Boosts gratuits ou achète-les individuellement pour propulser ta communauté.</p>
                    </div>
                    <button className="bg-pink-500 hover:bg-pink-400 text-white font-black px-8 py-3 rounded-2xl transition-all active:scale-95 shadow-lg uppercase tracking-widest text-xs">
                      Acheter des Boosts
                    </button>
                  </div>
                </div>
              )}

              {activeTab === 'subscriptions' && (
                <div className="max-w-[660px] mx-auto">
                  <h2 className="text-2xl font-black text-white mb-2 tracking-tight uppercase italic">Abonnements</h2>
                  <p className="text-sm text-white/40 mb-8 font-medium">Gère tes abonnements Nitro et autres services premium.</p>
                  
                  <div className="bg-white/[0.02] border border-white/5 rounded-3xl p-8 flex items-center justify-between group hover:bg-white/[0.04] transition-all">
                    <div className="flex items-center gap-6">
                      <div className="w-14 h-14 bg-blue-500/10 rounded-2xl flex items-center justify-center text-blue-400 group-hover:scale-110 transition-transform">
                        <Zap className="w-7 h-7" />
                      </div>
                      <div>
                        <p className="font-black text-white tracking-tight text-lg">Aucun abonnement actif</p>
                        <p className="text-xs text-white/30 font-medium">Tu n'as pas d'abonnement en cours pour le moment.</p>
                      </div>
                    </div>
                    <button className="text-blue-400 hover:text-blue-300 font-black uppercase tracking-widest text-xs transition-colors">
                      Voir les plans
                    </button>
                  </div>
                </div>
              )}

              {activeTab === 'billing' && (
                <div className="max-w-[660px] mx-auto">
                  <h2 className="text-2xl font-black text-white mb-2 tracking-tight uppercase italic">Facturation</h2>
                  <p className="text-sm text-white/40 mb-8 font-medium">Gère tes modes de paiement et consulte ton historique de facturation.</p>
                  
                  <div className="space-y-10">
                    <section>
                      <h3 className="text-[11px] font-black text-white/30 uppercase mb-6 tracking-[0.2em]">Modes de paiement</h3>
                      <button className="w-full py-8 border-2 border-dashed border-white/5 rounded-3xl text-white/20 hover:text-white hover:border-blue-500/50 hover:bg-white/[0.02] transition-all flex flex-col items-center justify-center gap-3 group">
                        <div className="w-12 h-12 rounded-full bg-white/5 flex items-center justify-center group-hover:scale-110 transition-transform">
                          <Plus className="w-6 h-6" />
                        </div>
                        <span className="font-black uppercase tracking-widest text-[10px]">Ajouter un mode de paiement</span>
                      </button>
                    </section>

                    <section className="pt-10 border-t border-white/5">
                      <h3 className="text-[11px] font-black text-white/30 uppercase mb-6 tracking-[0.2em]">Historique de facturation</h3>
                      <div className="bg-white/[0.01] border border-white/5 rounded-3xl p-12 text-center">
                        <p className="text-sm text-white/20 font-medium italic">Aucune transaction trouvée.</p>
                      </div>
                    </section>
                  </div>
                </div>
              )}

              {activeTab === 'appearance' && (
                <div className="max-w-[660px] mx-auto">
                  <h2 className="text-2xl font-black text-white mb-2 tracking-tight uppercase italic">Apparence</h2>
                  <p className="text-sm text-white/40 mb-8 font-medium">Personnalise l'interface de FastChat selon tes préférences visuelles.</p>
                  
                  <div className="space-y-10">
                    <section>
                      <h3 className="text-[11px] font-black text-white/30 uppercase mb-6 tracking-[0.2em]">Thème</h3>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                        {([
                          { id: 'dark', label: 'Sombre', color: '#050505', locked: false },
                          { id: 'light', label: 'Clair', color: '#ffffff', locked: false },
                          { id: 'amoled', label: 'AMOLED', color: '#000000', locked: !isUnlocked('advanced_themes') },
                          { id: 'blue-gradient', label: 'Cyberpunk', color: '#0a0a2e', locked: !isUnlocked('advanced_themes') }
                        ] as const).map((t) => (
                          <div 
                            key={t.id}
                            onClick={() => {
                              if (t.locked) {
                                alert("Débloquez les thèmes avancés dans l'onglet Déblocages !");
                                return;
                              }
                              setFormData({...formData, theme: t.id});
                            }}
                            className={cn(
                              "p-4 rounded-2xl border-2 transition-all relative group",
                              formData.theme === t.id ? "border-blue-500 bg-white/[0.05]" : "border-white/5 bg-white/[0.02] hover:bg-white/[0.04]",
                              t.locked && "opacity-50 grayscale cursor-not-allowed"
                            )}
                          >
                            {t.locked && <Lock className="absolute top-2 right-2 w-3 h-3 text-blue-400" />}
                            <div className="h-12 w-full rounded-lg mb-2 shadow-inner" style={{ backgroundColor: t.color, border: t.id === 'light' ? '1px solid rgba(0,0,0,0.1)' : 'none' }} />
                            <p className={cn("text-center text-[10px] font-black uppercase tracking-widest", formData.theme === t.id ? "text-white" : "text-white/40")}>{t.label}</p>
                          </div>
                        ))}
                      </div>
                    </section>

                    <section className="pt-10 border-t border-white/5">
                      <div className="flex items-center justify-between mb-6">
                        <h3 className="text-[11px] font-black text-white/30 uppercase tracking-[0.2em]">Couleur des bulles</h3>
                        {!isUnlocked('custom_bubble') && (
                          <div className="flex items-center gap-2 text-blue-400 text-[9px] font-black uppercase tracking-widest">
                            <Lock className="w-3 h-3" />
                            <span>Verrouillé</span>
                          </div>
                        )}
                      </div>
                      <div className={cn("flex flex-wrap gap-4", !isUnlocked('custom_bubble') && "opacity-30 pointer-events-none grayscale")}>
                        {['#2563eb', '#23a55a', '#f0b232', '#f23f42', '#eb459e', '#5865f2', '#000000'].map(color => (
                          <button 
                            key={color}
                            onClick={() => setFormData({...formData, bubbleColor: color, messageBubbleColor: color})}
                            className={cn(
                              "w-10 h-10 rounded-xl border-2 transition-all",
                              formData.bubbleColor === color ? "border-white scale-110 shadow-[0_0_15px_rgba(255,255,255,0.3)]" : "border-transparent hover:scale-105"
                            )}
                            style={{ backgroundColor: color }}
                          />
                        ))}
                      </div>
                      {!isUnlocked('custom_bubble') && (
                        <p className="text-[10px] text-blue-400/60 mt-4 font-medium italic">Débloque cette fonctionnalité dans l'onglet Déblocages pour 500 diamants.</p>
                      )}
                    </section>

                    <section className="pt-10 border-t border-white/5">
                      <h3 className="text-[11px] font-black text-white/30 uppercase mb-6 tracking-[0.2em]">Affichage des messages</h3>
                      <div className="grid grid-cols-2 gap-4">
                        <div 
                          onClick={() => setFormData({...formData, compactMode: false})}
                          className={cn(
                            "p-6 rounded-2xl border-2 cursor-pointer transition-all flex items-center gap-5",
                            !formData.compactMode ? "bg-white/[0.05] border-blue-500 shadow-[0_0_20px_rgba(59,130,246,0.1)]" : "bg-white/[0.02] border-transparent hover:bg-white/[0.04]"
                          )}
                        >
                          <div className="w-12 h-12 rounded-full bg-blue-500 flex items-center justify-center text-white font-black text-xl italic shadow-lg">M</div>
                          <div className="flex-1">
                            <p className="text-white font-black tracking-tight">Cosy</p>
                            <p className="text-[10px] text-white/30 font-medium uppercase tracking-widest mt-1">Aéré & Moderne</p>
                          </div>
                        </div>
                        <div 
                          onClick={() => setFormData({...formData, compactMode: true})}
                          className={cn(
                            "p-6 rounded-2xl border-2 cursor-pointer transition-all flex items-center gap-5",
                            formData.compactMode ? "bg-white/[0.05] border-blue-500 shadow-[0_0_20px_rgba(59,130,246,0.1)]" : "bg-white/[0.02] border-transparent hover:bg-white/[0.04]"
                          )}
                        >
                          <div className="w-12 h-12 rounded-xl bg-white/10 flex items-center justify-center text-white/40 text-[9px] font-black uppercase tracking-tighter">Compact</div>
                          <div className="flex-1">
                            <p className="text-white font-black tracking-tight">Compact</p>
                            <p className="text-[10px] text-white/30 font-medium uppercase tracking-widest mt-1">Densité Maximale</p>
                          </div>
                        </div>
                      </div>
                    </section>
                  </div>
                </div>
              )}

              {activeTab === 'accessibility' && (
                <div className="max-w-[660px] mx-auto">
                  <h2 className="text-2xl font-black text-white mb-2 tracking-tight uppercase italic">Accessibilité</h2>
                  <p className="text-sm text-white/40 mb-8 font-medium">Rends FastChat plus accessible selon tes besoins spécifiques.</p>
                  
                  <div className="space-y-6">
                    {[
                      { title: 'Saturation des couleurs', desc: 'Ajuste l\'intensité des couleurs dans l\'interface.' },
                      { title: 'Réduire le mouvement', desc: 'Désactive les animations et transitions fluides.' },
                      { title: 'Contraste élevé', desc: 'Améliore la lisibilité en augmentant le contraste.' }
                    ].map((item, i) => (
                      <div key={i} className="flex justify-between items-center p-6 bg-white/[0.02] border border-white/5 rounded-2xl hover:bg-white/[0.04] transition-all group">
                        <div className="max-w-[80%]">
                          <h3 className="text-white font-black tracking-tight mb-1 group-hover:text-blue-400 transition-colors">{item.title}</h3>
                          <p className="text-xs text-white/40 font-medium leading-relaxed">{item.desc}</p>
                        </div>
                        <button className="w-12 h-6 rounded-full relative transition-all bg-white/10">
                          <div className="absolute top-1 left-1 w-4 h-4 bg-white rounded-full transition-all shadow-lg" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeTab === 'voice' && (
                <div className="max-w-[660px] mx-auto pb-20">
                  <h2 className="text-2xl font-black text-white mb-2 tracking-tight uppercase italic">Voix & Vidéo</h2>
                  <p className="text-sm text-white/40 mb-8 font-medium">Configure tes périphériques d'entrée et de sortie pour une expérience optimale.</p>
                  
                  <div className="space-y-10">
                    <section>
                      <h3 className="text-[11px] font-black text-white/30 uppercase mb-6 tracking-[0.2em]">Volume d'entrée</h3>
                      <div className="flex items-center gap-6">
                        <Mic className="w-5 h-5 text-white/30" />
                        <input 
                          type="range" 
                          min="0"
                          max="1"
                          step="0.01"
                          value={audioSettings.microphoneLevel}
                          onChange={(e) => setAudioSettings({ microphoneLevel: parseFloat(e.target.value) })}
                          className="flex-1 accent-blue-500 h-1 bg-white/10 rounded-full appearance-none cursor-pointer" 
                        />
                        <span className="text-xs font-bold text-white/40 w-8">{Math.round(audioSettings.microphoneLevel * 100)}%</span>
                      </div>
                    </section>

                    <section>
                      <h3 className="text-[11px] font-black text-white/30 uppercase mb-6 tracking-[0.2em]">Volume de sortie</h3>
                      <div className="flex items-center gap-6">
                        <Volume2 className="w-5 h-5 text-white/30" />
                        <input 
                          type="range" 
                          min="0"
                          max="1"
                          step="0.01"
                          value={audioSettings.speakerLevel}
                          onChange={(e) => setAudioSettings({ speakerLevel: parseFloat(e.target.value) })}
                          className="flex-1 accent-blue-500 h-1 bg-white/10 rounded-full appearance-none cursor-pointer" 
                        />
                        <span className="text-xs font-bold text-white/40 w-8">{Math.round(audioSettings.speakerLevel * 100)}%</span>
                      </div>
                    </section>

                    <section className="pt-10 border-t border-white/5">
                      <h3 className="text-[11px] font-black text-white/30 uppercase mb-6 tracking-[0.2em]">Qualité Audio</h3>
                      <div className="grid grid-cols-3 gap-4">
                        {(['low', 'medium', 'high'] as const).map((q) => (
                          <button 
                            key={q}
                            onClick={() => setAudioSettings({ audioQuality: q })}
                            className={cn(
                              "p-4 rounded-xl border-2 transition-all text-center",
                              audioSettings.audioQuality === q 
                                ? "bg-blue-500/10 border-blue-500 text-white" 
                                : "bg-white/5 border-transparent text-white/40 hover:bg-white/10"
                            )}
                          >
                            <p className="font-black uppercase tracking-widest text-[10px]">{q}</p>
                          </button>
                        ))}
                      </div>
                    </section>

                    <section className="pt-10 border-t border-white/5 space-y-4">
                      <div className="flex justify-between items-center bg-white/[0.02] border border-white/5 p-6 rounded-2xl">
                        <div>
                          <h3 className="text-white font-black tracking-tight mb-1">Suppression du bruit</h3>
                          <p className="text-xs text-white/40 font-medium">Réduit les bruits de fond pour une voix plus claire.</p>
                        </div>
                        <button 
                          onClick={() => setAudioSettings({ noiseSuppression: !audioSettings.noiseSuppression })}
                          className={cn(
                            "w-12 h-6 rounded-full relative transition-all",
                            audioSettings.noiseSuppression ? "bg-blue-500" : "bg-white/10"
                          )}
                        >
                          <div className={cn(
                            "absolute top-1 w-4 h-4 bg-white rounded-full transition-all shadow-lg",
                            audioSettings.noiseSuppression ? "left-7" : "left-1"
                          )} />
                        </button>
                      </div>

                      <div className="flex justify-between items-center bg-white/[0.02] border border-white/5 p-6 rounded-2xl">
                        <div>
                          <h3 className="text-white font-black tracking-tight mb-1">Annulation d'écho</h3>
                          <p className="text-xs text-white/40 font-medium">Empêche votre voix de revenir dans vos haut-parleurs.</p>
                        </div>
                        <button 
                          onClick={() => setAudioSettings({ echoCancellation: !audioSettings.echoCancellation })}
                          className={cn(
                            "w-12 h-6 rounded-full relative transition-all",
                            audioSettings.echoCancellation ? "bg-blue-500" : "bg-white/10"
                          )}
                        >
                          <div className={cn(
                            "absolute top-1 w-4 h-4 bg-white rounded-full transition-all shadow-lg",
                            audioSettings.echoCancellation ? "left-7" : "left-1"
                          )} />
                        </button>
                      </div>
                    </section>
                  </div>
                </div>
              )}

              {activeTab === 'language' && (
                <div className="max-w-[660px] mx-auto">
                  <h2 className="text-2xl font-black text-white mb-2 tracking-tight uppercase italic">Langue</h2>
                  <p className="text-sm text-white/40 mb-8 font-medium">Choisis la langue de ton interface pour une navigation fluide.</p>
                  
                  <div className="grid grid-cols-2 gap-3">
                    {[
                      { id: 'fr', label: 'Français', native: 'Français' },
                      { id: 'en', label: 'English', native: 'English (US)' },
                      { id: 'es', label: 'Spanish', native: 'Español' },
                      { id: 'de', label: 'German', native: 'Deutsch' },
                      { id: 'it', label: 'Italian', native: 'Italiano' },
                      { id: 'pt', label: 'Portuguese', native: 'Português' }
                    ].map((lang) => (
                      <button 
                        key={lang.id}
                        onClick={() => setFormData({...formData, language: lang.id})}
                        className={cn(
                          "p-4 rounded-2xl border-2 transition-all flex items-center justify-between group",
                          formData.language === lang.id ? "bg-white/[0.05] border-blue-500 shadow-[0_0_20px_rgba(59,130,246,0.1)]" : "bg-white/[0.02] border-transparent hover:bg-white/[0.04]"
                        )}
                      >
                        <div className="text-left">
                          <p className={cn("font-black uppercase tracking-widest text-[10px]", formData.language === lang.id ? "text-white" : "text-white/40 group-hover:text-white/60")}>{lang.label}</p>
                          <p className="text-[9px] text-white/20 font-medium italic mt-0.5">{lang.native}</p>
                        </div>
                        {formData.language === lang.id && <div className="w-2 h-2 rounded-full bg-blue-500 shadow-[0_0_10px_rgba(59,130,246,0.5)]" />}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {activeTab === 'notifications' && (
                <div className="max-w-[660px] mx-auto">
                  <h2 className="text-2xl font-black text-white mb-2 tracking-tight uppercase italic">Notifications</h2>
                  <p className="text-sm text-white/40 mb-8 font-medium">Contrôle comment et quand tu souhaites être alerté.</p>
                  
                  <div className="space-y-6">
                    {[
                      { key: 'desktop', title: 'Notifications de bureau', desc: 'Affiche des alertes visuelles sur ton écran.' },
                      { key: 'sounds', title: 'Sons de notification', desc: 'Joue un signal sonore lors d\'un nouveau message.' },
                      { key: 'emails', title: 'Notifications par e-mail', desc: 'Reçois un résumé de tes messages par courriel.' }
                    ].map((notif) => (
                      <div key={notif.key} className="flex justify-between items-center p-6 bg-white/[0.02] border border-white/5 rounded-2xl hover:bg-white/[0.04] transition-all group">
                        <div className="max-w-[80%]">
                          <h3 className="text-white font-black tracking-tight mb-1 group-hover:text-blue-400 transition-colors">{notif.title}</h3>
                          <p className="text-xs text-white/40 font-medium leading-relaxed">{notif.desc}</p>
                        </div>
                        <button 
                          onClick={() => setFormData({
                            ...formData, 
                            notificationSettings: { 
                              ...formData.notificationSettings, 
                              [notif.key]: !formData.notificationSettings?.[notif.key as keyof typeof formData.notificationSettings] 
                            }
                          })}
                          className={cn(
                            "w-12 h-6 rounded-full relative transition-all",
                            formData.notificationSettings?.[notif.key as keyof typeof formData.notificationSettings] ? "bg-blue-500" : "bg-white/10"
                          )}
                        >
                          <div className={cn(
                            "absolute top-1 w-4 h-4 bg-white rounded-full transition-all shadow-lg",
                            formData.notificationSettings?.[notif.key as keyof typeof formData.notificationSettings] ? "left-7" : "left-1"
                          )} />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeTab === 'accessibility' && (
                <div className="max-w-[660px] mx-auto">
                  <h2 className="text-xl font-bold text-white mb-5">Accessibilité</h2>
                  
                  <div className="space-y-8">
                    <section className="space-y-4">
                      <h3 className="text-[12px] font-bold text-[#b5bac1] uppercase tracking-wider">Saturation des couleurs</h3>
                      <div className="p-4 bg-[#2b2d31] rounded-lg border border-white/5">
                        <input 
                          type="range" 
                          min="0" 
                          max="100" 
                          className="w-full h-2 bg-[#1e1f22] rounded-lg appearance-none cursor-pointer accent-[#5865f2]"
                        />
                        <div className="flex justify-between mt-2 text-[10px] font-bold text-[#949ba4] uppercase">
                          <span>0%</span>
                          <span>50%</span>
                          <span>100%</span>
                        </div>
                      </div>
                    </section>

                    <section className="space-y-4 pt-4 border-t border-white/5">
                      <h3 className="text-[12px] font-bold text-[#b5bac1] uppercase tracking-wider">Mouvement</h3>
                      <div className="flex items-center justify-between p-4 bg-[#2b2d31] rounded-lg border border-white/5">
                        <div>
                          <p className="text-white font-bold">Réduire les mouvements</p>
                          <p className="text-xs text-[#949ba4]">Réduit l'intensité des animations et des effets de mouvement.</p>
                        </div>
                        <button className="w-12 h-6 bg-[#4e5058] rounded-full transition-all relative">
                          <div className="absolute top-1 left-1 w-4 h-4 bg-white rounded-full shadow-md" />
                        </button>
                      </div>
                    </section>
                  </div>
                </div>
              )}



              {activeTab === 'support' && (
                <div className="max-w-[660px] mx-auto">
                  <h2 className="text-2xl font-black text-white mb-2 tracking-tight uppercase italic">Support & Tickets</h2>
                  <p className="text-sm text-white/40 mb-8 font-medium">Besoin d'aide ? Notre équipe est là pour t'accompagner.</p>
                  
                  <div className="bg-white/[0.02] border border-white/5 rounded-3xl p-12 text-center">
                    <div className="w-20 h-20 rounded-full bg-blue-500/10 flex items-center justify-center mx-auto mb-6 shadow-[0_0_30px_rgba(59,130,246,0.1)]">
                      <LifeBuoy className="w-10 h-10 text-blue-500" />
                    </div>
                    <h3 className="text-xl font-black text-white mb-3 tracking-tight">Assistance Technique</h3>
                    <p className="text-sm text-white/40 font-medium max-w-xs mx-auto mb-8 leading-relaxed">Ouvre un ticket pour signaler un bug ou poser une question sur ton compte.</p>
                    <button className="px-8 py-4 bg-blue-500 hover:bg-blue-600 text-white font-black uppercase tracking-widest text-[10px] rounded-2xl transition-all shadow-lg shadow-blue-500/20 active:scale-95">
                      Ouvrir un nouveau ticket
                    </button>
                  </div>
                </div>
              )}

              {!['account', 'profile', 'privacy', 'nitro', 'appearance', 'voice', 'notifications', 'language', 'accessibility', 'connections', 'devices', 'support', 'authorized_apps', 'boost', 'subscriptions', 'billing', 'unlocks'].includes(activeTab) && (
                <div className="flex flex-col items-center justify-center h-full text-center opacity-50">
                  <div className="w-24 h-24 bg-white/[0.02] border border-white/5 rounded-full flex items-center justify-center mb-6 shadow-inner">
                    <Layout className="w-10 h-10 text-white/20" />
                  </div>
                  <h3 className="text-xl font-black text-white mb-2 tracking-tight uppercase italic">
                    {sidebarGroups.flatMap(g => g.items).find(t => t.id === activeTab)?.label || 'Section'}
                  </h3>
                  <p className="text-sm text-white/20 font-medium italic">Cette section est en cours de développement.</p>
                </div>
              )}
            </div>

            {/* Save Bar */}
            {hasChanges && (
              <motion.div 
                initial={{ y: 100 }}
                animate={{ y: 0 }}
                className="absolute bottom-6 left-6 right-6 p-4 bg-blue-500/90 backdrop-blur-md flex items-center justify-between rounded-2xl border border-white/20 shadow-[0_10px_40px_rgba(59,130,246,0.3)] z-30"
              >
                <p className="text-white font-black uppercase tracking-widest text-[10px] italic">Attention — Modifications non enregistrées !</p>
                <div className="flex items-center gap-6">
                  <button 
                    onClick={() => setFormData(initialFormData)}
                    className="text-white/80 hover:text-white text-[10px] font-black uppercase tracking-widest transition-colors"
                  >
                    Réinitialiser
                  </button>
                  <button 
                    onClick={handleSave}
                    disabled={isSaving}
                    className="bg-white text-blue-600 px-6 py-2 rounded-xl font-black uppercase tracking-widest text-[10px] hover:scale-105 active:scale-95 transition-all disabled:opacity-50 shadow-lg"
                  >
                    {isSaving ? 'Enregistrement...' : 'Enregistrer'}
                  </button>
                </div>
              </motion.div>
            )}
          </div>
        </motion.div>
      </div>

      {showDeleteConfirm && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="absolute inset-0 bg-black/90 backdrop-blur-md"
            onClick={() => setShowDeleteConfirm(false)}
          />
          <motion.div 
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="relative bg-[#0a0a0a] border border-red-500/30 w-full max-w-md p-8 rounded-3xl shadow-[0_0_50px_rgba(239,68,68,0.1)]"
          >
            <div className="w-16 h-16 rounded-full bg-red-500/10 flex items-center justify-center mb-6 mx-auto">
              <Trash2 className="w-8 h-8 text-red-500" />
            </div>
            <h3 className="text-2xl font-black text-white mb-4 tracking-tight uppercase italic text-center">Supprimer le compte</h3>
            <p className="text-white/40 mb-8 text-center text-sm font-medium leading-relaxed">
              Es-tu sûr de vouloir supprimer ton compte ? Cette action est <span className="text-red-500 font-bold uppercase">irréversible</span> et tu perdras l'accès à tous tes serveurs, messages et amis.
            </p>
            <div className="flex flex-col gap-3">
              <button 
                onClick={async () => {
                  try {
                    await deleteAccount();
                    onClose();
                  } catch (err) {
                    console.error(err);
                  }
                }}
                className="w-full py-4 bg-red-500 hover:bg-red-600 text-white font-black uppercase tracking-widest text-[10px] rounded-2xl transition-all shadow-lg shadow-red-500/20 active:scale-95"
              >
                Confirmer la suppression
              </button>
              <button 
                onClick={() => setShowDeleteConfirm(false)}
                className="w-full py-4 bg-white/5 hover:bg-white/10 text-white/60 font-black uppercase tracking-widest text-[10px] rounded-2xl transition-all"
              >
                Annuler
              </button>
            </div>
          </motion.div>
        </div>
      )}

      {showDeactivateConfirm && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="absolute inset-0 bg-black/90 backdrop-blur-md"
            onClick={() => setShowDeactivateConfirm(false)}
          />
          <motion.div 
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="relative bg-[#0a0a0a] border border-blue-500/30 w-full max-w-md p-8 rounded-3xl shadow-[0_0_50px_rgba(59,130,246,0.1)]"
          >
            <div className="w-16 h-16 rounded-full bg-blue-500/10 flex items-center justify-center mb-6 mx-auto">
              <LogOut className="w-8 h-8 text-blue-500" />
            </div>
            <h3 className="text-2xl font-black text-white mb-4 tracking-tight uppercase italic text-center">Désactiver le compte</h3>
            <p className="text-white/40 mb-8 text-center text-sm font-medium leading-relaxed">
              Es-tu sûr de vouloir désactiver ton compte ? Tu pourras le réactiver à tout moment en te reconnectant simplement.
            </p>
            <div className="flex flex-col gap-3">
              <button 
                onClick={async () => {
                  try {
                    await deactivateAccount();
                    onClose();
                  } catch (err) {
                    console.error(err);
                  }
                }}
                className="w-full py-4 bg-blue-500 hover:bg-blue-600 text-white font-black uppercase tracking-widest text-[10px] rounded-2xl transition-all shadow-lg shadow-blue-500/20 active:scale-95"
              >
                Désactiver maintenant
              </button>
              <button 
                onClick={() => setShowDeactivateConfirm(false)}
                className="w-full py-4 bg-white/5 hover:bg-white/10 text-white/60 font-black uppercase tracking-widest text-[10px] rounded-2xl transition-all"
              >
                Annuler
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
