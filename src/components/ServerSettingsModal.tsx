import React, { useState, useEffect } from 'react';
import { useChat } from '../context/ChatContext';
import { useAuth } from '../context/AuthContext';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { 
  X, Settings, Shield, Users, Bell, Globe, Lock, Trash2, Plus, 
  ChevronRight, Camera, Check, Search, Ban, UserPlus, Hash, 
  Volume2, MessageSquare, Sparkles, Zap, Activity, Eye, EyeOff,
  Palette, Image as ImageIcon, AlertTriangle, ChevronDown, Smile,
  LayoutGrid, BadgeCheck, Filter, History, ArrowUp, ArrowDown, Loader2
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';
import { StatusIcon } from './StatusIcon';
import { Server, Role, Invite, defaultServerSettings, AuditLogEntry, Emoji, ServerPermission } from '../lib/mock-data';

interface ServerSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  server: Server;
}

type Tab = 'overview' | 'roles' | 'members' | 'invites' | 'moderation' | 'discovery' | 'audit-log' | 'emojis' | 'bans' | 'soundboard' | 'bots' | 'stickers' | 'app-directory' | 'onboarding';

export const ServerSettingsModal: React.FC<ServerSettingsModalProps> = ({ isOpen, onClose, server }) => {
  const { 
    updateServer, 
    deleteServer, 
    createRole, 
    updateRole, 
    deleteRole, 
    users, 
    banServerUser, 
    unbanServerUser, 
    createInvite, 
    deleteInvite,
    uploadSound, 
    playSound, 
    addBotToServer, 
    availableBots,
    uploadEmoji,
    deleteEmoji,
    addAuditLogEntry,
    assignRole,
    removeRole,
    reorderRoles,
    hasPermission
  } = useChat();
  const { user: me } = useAuth();
  const [activeTab, setActiveTab] = useState<Tab>('overview');
  const [serverName, setServerName] = useState(server.name);
  const [serverIcon, setServerIcon] = useState(server.icon);
  const [serverDescription, setServerDescription] = useState(server.description || '');
  const [isSaving, setIsSaving] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedRole, setSelectedRole] = useState<Role | null>(null);
  const [discoveryCategories, setDiscoveryCategories] = useState<string[]>(server.discovery?.categories || []);
  const [discoveryKeywords, setDiscoveryKeywords] = useState<string[]>(server.discovery?.keywords || []);
  const [appSearch, setAppSearch] = useState('');
  const [isSavingDiscovery, setIsSavingDiscovery] = useState(false);
  const [banningUserId, setBanningUserId] = useState<string | null>(null);
  const [banReason, setBanReason] = useState('');

  const hasOverviewChanges = serverName !== server.name || serverIcon !== server.icon || serverDescription !== (server.description || '');

  useEffect(() => {
    setServerName(server.name);
    setServerIcon(server.icon);
    setServerDescription(server.description || '');
    setDiscoveryCategories(server.discovery?.categories || []);
    setDiscoveryKeywords(server.discovery?.keywords || []);
  }, [server]);

  if (!isOpen) return null;

  const isOwner = server.ownerId === me?.id;

  const myRoles = server.memberRoles?.[me?.id || ''] || [];
  const myHighestRole = [...server.roles]
    .filter(r => myRoles.includes(r.id) || r.id === 'role_everyone')
    .sort((a, b) => b.position - a.position)[0];

  const canManageRole = (role: Role) => {
    if (isOwner) return true;
    if (!hasPermission(server.id, ServerPermission.MANAGE_ROLES)) return false;
    if (!myHighestRole) return false;
    return myHighestRole.position > role.position;
  };

  const canManageMember = (memberId: string) => {
    if (isOwner) return true;
    if (!hasPermission(server.id, ServerPermission.MANAGE_ROLES)) return false;
    if (memberId === server.ownerId) return false;
    if (memberId === me?.id) return false;
    
    const memberRoles = server.memberRoles?.[memberId] || [];
    const memberHighestRole = [...server.roles]
      .filter(r => memberRoles.includes(r.id) || r.id === 'role_everyone')
      .sort((a, b) => b.position - a.position)[0];
      
    if (!myHighestRole) return false;
    if (!memberHighestRole) return true;
    return myHighestRole.position > memberHighestRole.position;
  };

  const handleMoveRole = (roleId: string, direction: 'up' | 'down') => {
    const roles = [...server.roles].sort((a, b) => a.position - b.position);
    const index = roles.findIndex(r => r.id === roleId);
    if (index === -1) return;

    const newIndex = direction === 'up' ? index + 1 : index - 1;
    if (newIndex < 0 || newIndex >= roles.length) return;

    // Don't allow moving @everyone (it stays at 0)
    if (roles[index].id === 'role_everyone' || roles[newIndex].id === 'role_everyone') return;

    // Check hierarchy
    if (!isOwner && myHighestRole) {
      if (roles[index].position >= myHighestRole.position) return;
      if (roles[newIndex].position >= myHighestRole.position) return;
    }

    const newRoles = [...roles];
    [newRoles[index], newRoles[newIndex]] = [newRoles[newIndex], newRoles[index]];

    // Update positions
    const updatedRoles = newRoles.map((r, i) => ({ ...r, position: i }));
    reorderRoles(server.id, updatedRoles);
  };

  const handleSaveOverview = async () => {
    setIsSaving(true);
    updateServer(server.id, {
      name: serverName,
      icon: serverIcon,
      description: serverDescription
    });
    setTimeout(() => setIsSaving(false), 500);
  };

  const handleSaveDiscovery = async () => {
    if (!isOwner) return;
    setIsSavingDiscovery(true);
    try {
      await updateServer(server.id, {
        discovery: {
          categories: discoveryCategories,
          keywords: discoveryKeywords,
          primaryCategory: discoveryCategories[0]
        }
      });
      // Add audit log entry
      addAuditLogEntry(server.id, {
        action: "Mise à jour de la découverte",
        userId: me!.id,
        changes: [
          { field: 'categories', old: server.discovery?.categories, new: discoveryCategories },
          { field: 'keywords', old: server.discovery?.keywords, new: discoveryKeywords }
        ]
      });
    } catch (err) {
      console.error("Failed to save discovery settings", err);
    } finally {
      setTimeout(() => setIsSavingDiscovery(false), 500);
    }
  };

  const toggleDiscoveryCategory = (cat: string) => {
    setDiscoveryCategories(prev => 
      prev.includes(cat) 
        ? prev.filter(c => c !== cat) 
        : prev.length < 5 ? [...prev, cat] : prev
    );
  };

  const addDiscoveryKeyword = () => {
    const keyword = prompt('Entrez un mot-clé :');
    if (keyword && !discoveryKeywords.includes(keyword) && discoveryKeywords.length < 10) {
      setDiscoveryKeywords(prev => [...prev, keyword]);
    }
  };

  const removeDiscoveryKeyword = (keyword: string) => {
    setDiscoveryKeywords(prev => prev.filter(k => k !== keyword));
  };

  const handleToggleSetting = (key: keyof typeof server.settings) => {
    const newSettings = { ...server.settings, [key]: !server.settings[key] };
    updateServer(server.id, { settings: newSettings });
  };

  const handleDeleteServer = () => {
    // In a real app we'd use a custom modal instead of confirm()
    if (confirm(`Êtes-vous sûr de vouloir supprimer le serveur "${server.name}" ?`)) {
      deleteServer(server.id);
      onClose();
    }
  };

  const SidebarItem = ({ id, icon: Icon, label, color = "text-[#949BA4]" }: { id: Tab, icon: any, label: string, color?: string }) => (
    <button
      onClick={() => setActiveTab(id)}
      className={cn(
        "w-full flex items-center gap-2 px-2 py-1.5 rounded text-sm font-medium transition-all mb-0.5",
        activeTab === id 
          ? "bg-[#3F4147] text-white" 
          : cn("hover:bg-[#35373C] hover:text-[#DBDEE1]", color)
      )}
    >
      <Icon className="w-4 h-4" />
      <span className="truncate">{label}</span>
    </button>
  );

  return (
    <div className="fixed inset-0 z-[300] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
      <motion.div
        initial={{ scale: 0.9, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.9, opacity: 0, y: 20 }}
        className="w-full max-w-6xl h-full md:h-[85vh] bg-[#313338] md:rounded-2xl overflow-hidden flex flex-col md:flex-row shadow-2xl border border-white/5"
      >
        {/* Sidebar */}
        <div className="w-full md:w-64 flex-shrink-0 bg-[#2B2D31] flex flex-col p-4 md:p-6 overflow-y-auto custom-scrollbar border-b md:border-b-0 md:border-r border-white/5">
          <div className="px-2 mb-6">
            <h2 className="text-[12px] font-bold text-[#949BA4] uppercase tracking-wider truncate mb-2">
              {server.name}
            </h2>
          </div>

          <div className="space-y-6">
            <div>
              <SidebarItem id="overview" icon={Settings} label="Vue d'ensemble" />
              <SidebarItem id="roles" icon={Shield} label="Rôles" />
              <SidebarItem id="emojis" icon={Smile} label="Émojis" />
              <SidebarItem id="stickers" icon={ImageIcon} label="Autocollants" />
              <SidebarItem id="soundboard" icon={Volume2} label="Soundboard" />
              <SidebarItem id="moderation" icon={Lock} label="Modération" />
              <SidebarItem id="audit-log" icon={Activity} label="Journal d'audit" />
            </div>

            <div className="pt-4 border-t border-white/5">
              <h3 className="px-2 text-[11px] font-bold text-[#949BA4] uppercase mb-2">Gestion des membres</h3>
              <SidebarItem id="members" icon={Users} label="Membres" />
              <SidebarItem id="invites" icon={UserPlus} label="Invitations" />
              <SidebarItem id="bans" icon={Ban} label="Bannissements" />
            </div>

            <div className="pt-4 border-t border-white/5">
              <h3 className="px-2 text-[11px] font-bold text-[#949BA4] uppercase mb-2">Communauté</h3>
              <SidebarItem id="onboarding" icon={Sparkles} label="Accueil" />
              <SidebarItem id="discovery" icon={Globe} label="Découverte" />
              <SidebarItem id="app-directory" icon={LayoutGrid} label="Répertoire d'applications" />
              <SidebarItem id="bots" icon={Sparkles} label="App & Bots" />
            </div>

            <div className="mt-auto pt-6 border-t border-white/5">
              <button
                onClick={handleDeleteServer}
                className="w-full flex items-center gap-2 px-2 py-1.5 text-sm font-medium text-[#F23F42] hover:bg-[#F23F42]/10 rounded transition-all"
              >
                <Trash2 className="w-4 h-4" />
                <span>Supprimer le serveur</span>
              </button>
              <button
                onClick={onClose}
                className="w-full flex items-center justify-between px-2 py-1.5 mt-2 text-sm font-medium text-[#B5BAC1] hover:bg-[#35373C] rounded transition-all"
              >
                <span>Fermer</span>
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 flex flex-col bg-[#313338] relative overflow-hidden">
          <div className="absolute top-4 right-4 md:top-6 md:right-8 z-20 flex flex-col items-center gap-1">
            <button 
              onClick={onClose}
              className="p-2 text-[#B5BAC1] hover:text-white hover:bg-white/10 rounded-full transition-all border border-white/10"
            >
              <X className="w-6 h-6" />
            </button>
            <span className="text-[10px] font-bold text-[#949BA4] uppercase tracking-widest">ESC</span>
          </div>

          <div className="flex-1 overflow-y-auto custom-scrollbar p-6 md:p-12">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.2 }}
                className="max-w-3xl mx-auto"
              >
                {activeTab === 'audit-log' && (
                  <div className="space-y-8">
                    <div className="flex items-center justify-between">
                      <div>
                        <h2 className="text-2xl font-bold text-white">Journal d'audit</h2>
                        <p className="text-sm text-[#949BA4]">Historique des actions effectuées sur le serveur.</p>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="relative">
                          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#949BA4]" />
                          <input 
                            type="text"
                            placeholder="Filtrer par utilisateur"
                            className="bg-[#1E1F22] text-sm text-white pl-9 pr-3 py-2 rounded-lg border border-black/20 focus:border-[#5865F2] outline-none transition-all"
                          />
                        </div>
                        <button className="p-2 bg-[#1E1F22] hover:bg-[#35373C] text-[#B5BAC1] rounded-lg transition-all border border-black/20">
                          <Filter className="w-5 h-5" />
                        </button>
                      </div>
                    </div>

                    <div className="space-y-3">
                      {(server.auditLog || []).length === 0 ? (
                        <div className="flex flex-col items-center justify-center py-20 text-[#949BA4] bg-[#2B2D31] rounded-2xl border border-white/5">
                          <History className="w-16 h-16 opacity-10 mb-4" />
                          <p className="text-lg font-bold text-white/40">Aucune action enregistrée</p>
                          <p className="text-sm max-w-xs text-center">Les modifications apportées au serveur apparaîtront ici.</p>
                        </div>
                      ) : (
                        [...(server.auditLog || [])].reverse().map(entry => {
                          const actor = users.find(u => u.id === entry.userId);
                          return (
                            <div key={entry.id} className="p-4 bg-[#2B2D31] rounded-xl border border-white/5 hover:bg-[#35373C] transition-all group">
                              <div className="flex items-start gap-4">
                                <img 
                                  src={actor?.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${entry.userId}`} 
                                  className="w-10 h-10 rounded-full shadow-md" 
                                  alt=""
                                />
                                <div className="flex-1 min-w-0">
                                  <div className="flex items-center justify-between mb-1">
                                    <p className="text-sm text-[#DBDEE1]">
                                      <span className="font-bold text-white">{actor?.name || 'Utilisateur inconnu'}</span>
                                      {' '}{entry.action}
                                      {entry.targetId && (
                                        <span className="text-[#949BA4]">
                                          {' '}{entry.targetType === 'role' ? 'le rôle' : 'le membre'}{' '}
                                          <span className="font-bold text-white">
                                            {entry.targetType === 'role' 
                                              ? server.roles.find(r => r.id === entry.targetId)?.name 
                                              : users.find(u => u.id === entry.targetId)?.name || entry.targetId}
                                          </span>
                                        </span>
                                      )}
                                    </p>
                                    <span className="text-[10px] font-bold text-[#949BA4] uppercase">
                                      {format(new Date(entry.timestamp), 'HH:mm', { locale: fr })}
                                    </span>
                                  </div>
                                  
                                  {entry.changes && entry.changes.length > 0 && (
                                    <div className="mt-3 space-y-2 bg-[#1E1F22] rounded-lg p-3 border border-white/5">
                                      {entry.changes.map((change, idx) => (
                                        <div key={idx} className="flex items-center gap-3 text-xs">
                                          <span className="font-bold text-[#B5BAC1] w-20 truncate">{change.field} :</span>
                                          <span className="text-[#F23F42] line-through opacity-50">{String(change.old)}</span>
                                          <ChevronRight className="w-3 h-3 text-[#949BA4]" />
                                          <span className="text-[#23A559] font-bold">{String(change.new)}</span>
                                        </div>
                                      ))}
                                    </div>
                                  )}
                                  
                                  {entry.reason && (
                                    <p className="mt-2 text-xs text-[#949BA4] italic">
                                      Raison : {entry.reason}
                                    </p>
                                  )}
                                </div>
                              </div>
                            </div>
                          );
                        })
                      )}
                    </div>
                  </div>
                )}

                {activeTab === 'overview' && (
                  <div className="space-y-10">
                    <section>
                      <h2 className="text-2xl font-bold text-white mb-8">Vue d'ensemble du serveur</h2>
                      <div className="flex gap-10 items-start">
                        <div className="relative group">
                          <div className="w-28 h-28 bg-[#4E5058] rounded-[2.5rem] flex items-center justify-center overflow-hidden border-2 border-dashed border-[#B5BAC1] group-hover:border-white transition-all shadow-xl">
                            {serverIcon ? (
                              <img src={serverIcon} alt="" className="w-full h-full object-cover" />
                            ) : (
                              <Camera className="w-10 h-10 text-[#B5BAC1]" />
                            )}
                            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity cursor-pointer">
                              <Camera className="w-8 h-8 text-white" />
                            </div>
                          </div>
                          <button 
                            onClick={() => {
                              const input = document.createElement('input');
                              input.type = 'file';
                              input.accept = 'image/*';
                              input.onchange = (e) => {
                                const file = (e.target as HTMLInputElement).files?.[0];
                                if (file) {
                                  const reader = new FileReader();
                                  reader.onload = (e) => setServerIcon(e.target?.result as string);
                                  reader.readAsDataURL(file);
                                }
                              };
                              input.click();
                            }}
                            className="absolute -top-2 -right-2 bg-[#5865F2] p-2 rounded-full shadow-lg text-white hover:scale-110 transition-transform border-4 border-[#313338]"
                          >
                            <Plus className="w-4 h-4" />
                          </button>
                        </div>
                        <div className="flex-1 space-y-6">
                          <div>
                            <label className="block text-[12px] font-bold text-[#B5BAC1] uppercase mb-2 tracking-wider">Nom du serveur</label>
                            <input
                              type="text"
                              value={serverName}
                              onChange={(e) => setServerName(e.target.value)}
                              className="w-full bg-[#1E1F22] text-[#DBDEE1] p-3 rounded-lg border border-black/20 focus:border-[#5865F2] outline-none transition-all font-medium"
                            />
                          </div>
                          <div>
                            <label className="block text-[12px] font-bold text-[#B5BAC1] uppercase mb-2 tracking-wider">Description</label>
                            <textarea
                              value={serverDescription}
                              onChange={(e) => setServerDescription(e.target.value)}
                              placeholder="Décrivez votre serveur..."
                              className="w-full bg-[#1E1F22] text-[#DBDEE1] p-3 rounded-lg border border-black/20 focus:border-[#5865F2] outline-none transition-all h-32 resize-none font-medium"
                            />
                          </div>
                        </div>
                      </div>
                    </section>

                    <div className="h-[1px] bg-white/5" />

                    <section className="space-y-8">
                      <h3 className="text-[12px] font-bold text-[#B5BAC1] uppercase tracking-wider">Paramètres système</h3>
                      
                      <div className="grid grid-cols-1 gap-4">
                        <div className="flex items-center justify-between p-5 bg-[#2B2D31] rounded-2xl border border-white/5 hover:bg-[#35373C] transition-colors group">
                          <div className="flex items-center gap-4">
                            <div className="w-10 h-10 bg-[#5865F2]/10 rounded-xl flex items-center justify-center text-[#5865F2]">
                              <Globe className="w-5 h-5" />
                            </div>
                            <div>
                              <h4 className="text-white font-bold">Découverte publique</h4>
                              <p className="text-sm text-[#949BA4]">Rendre ce serveur visible dans l'onglet Découverte.</p>
                            </div>
                          </div>
                          <button 
                            onClick={() => handleToggleSetting('discoverable')}
                            className={cn(
                              "w-12 h-6 rounded-full transition-all relative",
                              server.settings.discoverable ? "bg-[#23A559]" : "bg-[#4E5058]"
                            )}
                          >
                            <div className={cn(
                              "absolute top-1 w-4 h-4 bg-white rounded-full transition-all shadow-md",
                              server.settings.discoverable ? "left-7" : "left-1"
                            )} />
                          </button>
                        </div>

                        <div className="flex items-center justify-between p-5 bg-[#2B2D31] rounded-2xl border border-white/5 hover:bg-[#35373C] transition-colors group">
                          <div className="flex items-center gap-4">
                            <div className="w-10 h-10 bg-[#F23F42]/10 rounded-xl flex items-center justify-center text-[#F23F42]">
                              <UserPlus className="w-5 h-5" />
                            </div>
                            <div>
                              <h4 className="text-white font-bold">Désactiver les invitations</h4>
                              <p className="text-sm text-[#949BA4]">Empêcher la création de nouvelles invitations.</p>
                            </div>
                          </div>
                          <button 
                            onClick={() => handleToggleSetting('invitesDisabled')}
                            className={cn(
                              "w-12 h-6 rounded-full transition-all relative",
                              server.settings.invitesDisabled ? "bg-[#23A559]" : "bg-[#4E5058]"
                            )}
                          >
                            <div className={cn(
                              "absolute top-1 w-4 h-4 bg-white rounded-full transition-all shadow-md",
                              server.settings.invitesDisabled ? "left-7" : "left-1"
                            )} />
                          </button>
                        </div>
                      </div>
                    </section>

                    <div className="flex justify-end gap-4 pt-8">
                      <button 
                        onClick={() => {
                          setServerName(server.name);
                          setServerIcon(server.icon);
                          setServerDescription(server.description || '');
                        }}
                        className="px-6 py-2.5 text-sm font-bold text-white hover:underline"
                      >
                        Réinitialiser
                      </button>
                      <button
                        onClick={handleSaveOverview}
                        disabled={isSaving}
                        className="px-10 py-2.5 bg-[#5865F2] hover:bg-[#4752C4] text-white font-bold rounded-lg transition-all shadow-xl shadow-[#5865F2]/20 flex items-center gap-2"
                      >
                        {isSaving ? <Sparkles className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
                        Enregistrer les modifications
                      </button>
                    </div>
                  </div>
                )}

                {activeTab === 'roles' && (
                  <div className="h-full flex flex-col -m-6 md:-m-12">
                    <div className="flex-1 flex overflow-hidden">
                      {/* Roles Sidebar */}
                      <div className="w-64 bg-[#2B2D31] flex flex-col border-r border-white/5">
                        <div className="p-4 space-y-4">
                          <div className="relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#949BA4]" />
                            <input 
                              type="text"
                              placeholder="Rechercher un rôle"
                              className="w-full bg-[#1E1F22] text-sm text-white pl-9 pr-3 py-2 rounded-lg border border-black/20 focus:border-[#5865F2] outline-none transition-all"
                            />
                          </div>
                          <button 
                            onClick={() => createRole(server.id, { name: 'Nouveau rôle', color: '#99AAB5', permissions: [] })}
                            disabled={!isOwner}
                            className="w-full py-2 bg-[#5865F2] hover:bg-[#4752C4] disabled:opacity-50 disabled:cursor-not-allowed text-white text-sm font-bold rounded-lg transition-all flex items-center justify-center gap-2"
                          >
                            <Plus className="w-4 h-4" />
                            Créer un rôle
                          </button>
                        </div>
                        <div className="flex-1 overflow-y-auto custom-scrollbar p-2 space-y-1">
                          {[...server.roles].sort((a, b) => b.position - a.position).map(role => (
                            <button
                              key={role.id}
                              onClick={() => setSelectedRole(role)}
                              className={cn(
                                "w-full flex items-center justify-between px-3 py-2 rounded-lg transition-all group",
                                selectedRole?.id === role.id ? "bg-[#404249] text-white" : "text-[#949BA4] hover:bg-[#35373C] hover:text-[#DBDEE1]"
                              )}
                            >
                              <div className="flex items-center gap-3">
                                <div className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: role.color }} />
                                <span className="text-sm font-medium truncate">{role.name}</span>
                              </div>
                              {selectedRole?.id === role.id && (
                                <ChevronRight className="w-4 h-4" />
                              )}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="flex-1 bg-[#2B2D31] rounded-2xl p-8 overflow-y-auto custom-scrollbar border border-white/5 relative">
                        {selectedRole ? (
                          <div className="space-y-8">
                            <div className="flex items-center justify-between">
                              <h3 className="text-xl font-bold text-white">Modifier : {selectedRole.name}</h3>
                                <button 
                                  onClick={() => {
                                    if (!canManageRole(selectedRole)) return;
                                    deleteRole(server.id, selectedRole.id);
                                    setSelectedRole(null);
                                  }}
                                  disabled={!canManageRole(selectedRole)}
                                  className={cn(
                                    "p-2.5 rounded-xl transition-all",
                                    canManageRole(selectedRole) ? "text-[#F23F42] hover:bg-[#F23F42]/10" : "text-white/10 cursor-not-allowed"
                                  )}
                                  title={canManageRole(selectedRole) ? "Supprimer le rôle" : "Vous n'avez pas la permission de gérer ce rôle"}
                                >
                                  <Trash2 className="w-5 h-5" />
                                </button>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                              <div>
                                <label className="block text-[11px] font-bold text-[#B5BAC1] uppercase mb-2 tracking-wider">Nom du rôle</label>
                                <input
                                  type="text"
                                  disabled={!canManageRole(selectedRole)}
                                  value={selectedRole.name}
                                  onChange={(e) => updateRole(server.id, selectedRole.id, { name: e.target.value })}
                                  className={cn(
                                    "w-full bg-[#1E1F22] text-[#DBDEE1] p-3 rounded-lg border border-black/20 focus:border-[#5865F2] outline-none transition-all font-medium",
                                    !canManageRole(selectedRole) && "opacity-50 cursor-not-allowed"
                                  )}
                                />
                                <div className="mt-6 space-y-4">
                                  <div className="flex items-center justify-between">
                                    <div>
                                      <p className="text-sm font-bold text-white">Afficher séparément</p>
                                      <p className="text-xs text-[#949BA4]">Afficher les membres ayant ce rôle séparément des autres.</p>
                                    </div>
                                    <button 
                                      onClick={() => {
                                        if (!canManageRole(selectedRole)) return;
                                        updateRole(server.id, selectedRole.id, { hoist: !selectedRole.hoist });
                                      }}
                                      disabled={!canManageRole(selectedRole)}
                                      className={cn(
                                        "w-10 h-5 rounded-full transition-all relative",
                                        selectedRole.hoist ? "bg-[#23A559]" : "bg-[#4E5058]",
                                        !canManageRole(selectedRole) && "opacity-50 cursor-not-allowed"
                                      )}
                                    >
                                      <div className={cn(
                                        "absolute top-0.5 w-4 h-4 bg-white rounded-full transition-all",
                                        selectedRole.hoist ? "left-5.5" : "left-0.5"
                                      )} />
                                    </button>
                                  </div>
                                  <div className="flex items-center justify-between">
                                    <div>
                                      <p className="text-sm font-bold text-white">Mentionnable</p>
                                      <p className="text-xs text-[#949BA4]">Autoriser tout le monde à mentionner ce rôle.</p>
                                    </div>
                                    <button 
                                      onClick={() => {
                                        if (!canManageRole(selectedRole)) return;
                                        updateRole(server.id, selectedRole.id, { mentionable: !selectedRole.mentionable });
                                      }}
                                      disabled={!canManageRole(selectedRole)}
                                      className={cn(
                                        "w-10 h-5 rounded-full transition-all relative",
                                        selectedRole.mentionable ? "bg-[#23A559]" : "bg-[#4E5058]",
                                        !canManageRole(selectedRole) && "opacity-50 cursor-not-allowed"
                                      )}
                                    >
                                      <div className={cn(
                                        "absolute top-0.5 w-4 h-4 bg-white rounded-full transition-all",
                                        selectedRole.mentionable ? "left-5.5" : "left-0.5"
                                      )} />
                                    </button>
                                  </div>
                                </div>
                              </div>
                              <div>
                                <label className="block text-[11px] font-bold text-[#B5BAC1] uppercase mb-3 tracking-wider">Couleur du rôle</label>
                                <div className="flex flex-wrap gap-3">
                                  {['#99AAB5', '#1ABC9C', '#2ECC71', '#3498DB', '#9B59B6', '#E91E63', '#F1C40F', '#E67E22', '#E74C3C', '#5865F2'].map(color => (
                                    <button
                                      key={color}
                                      onClick={() => {
                                        if (!canManageRole(selectedRole)) return;
                                        updateRole(server.id, selectedRole.id, { color });
                                      }}
                                      disabled={!canManageRole(selectedRole)}
                                      className={cn(
                                        "w-9 h-9 rounded-full border-4 transition-all shadow-md",
                                        selectedRole.color === color ? "border-white scale-125 z-10" : "border-transparent hover:scale-110",
                                        !canManageRole(selectedRole) && "opacity-50 cursor-not-allowed"
                                      )}
                                      style={{ backgroundColor: color }}
                                    />
                                  ))}
                                </div>
                              </div>
                            </div>

                            <div className="h-[1px] bg-white/5" />

                            <div className="space-y-6">
                              <h4 className="text-[11px] font-bold text-[#B5BAC1] uppercase tracking-wider">Permissions</h4>
                              <div className="space-y-3">
                                {[
                                  { id: 'ADMINISTRATOR', label: 'Administrateur', desc: 'Accès complet au serveur. Cette permission outrepasse toutes les autres.' },
                                  { id: 'MANAGE_SERVER', label: 'Gérer le serveur', desc: 'Modifier le nom, l\'icône, la région et les paramètres du serveur.' },
                                  { id: 'MANAGE_ROLES', label: 'Gérer les rôles', desc: 'Créer, modifier et supprimer des rôles.' },
                                  { id: 'MANAGE_CHANNELS', label: 'Gérer les salons', desc: 'Créer, modifier et supprimer des salons.' },
                                  { id: 'KICK_MEMBERS', label: 'Expulser des membres', desc: 'Retirer des membres du serveur.' },
                                  { id: 'BAN_MEMBERS', label: 'Bannir des membres', desc: 'Bannir définitivement des membres.' },
                                  { id: 'CREATE_INVITE', label: 'Créer une invitation', desc: 'Générer des liens d\'invitation pour le serveur.' },
                                  { id: 'MANAGE_MESSAGES', label: 'Gérer les messages', desc: 'Supprimer les messages des autres membres.' },
                                  { id: 'SEND_MESSAGES', label: 'Envoyer des messages', desc: 'Autoriser l\'envoi de messages textuels.' },
                                  { id: 'CONNECT', label: 'Se connecter', desc: 'Autoriser la connexion aux salons vocaux.' },
                                  { id: 'SPEAK', label: 'Parler', desc: 'Autoriser la parole dans les salons vocaux.' },
                                  { id: 'STREAM', label: 'Vidéo / Partage d\'écran', desc: 'Autoriser le partage de caméra ou d\'écran.' },
                                  { id: 'MUTE_MEMBERS', label: 'Couper le micro des membres', desc: 'Couper le micro des autres membres en vocal.' },
                                  { id: 'DEAFEN_MEMBERS', label: 'Mettre en sourdine les membres', desc: 'Empêcher les autres membres d\'entendre en vocal.' },
                                  { id: 'MOVE_MEMBERS', label: 'Déplacer les membres', desc: 'Déplacer les membres entre les salons vocaux.' }
                                ].map(perm => (
                                  <div key={perm.id} className="flex items-center justify-between p-4 bg-[#1E1F22] rounded-xl border border-white/5 hover:bg-[#232428] transition-colors">
                                    <div className="flex-1 pr-4">
                                      <p className="text-sm font-bold text-white">{perm.label}</p>
                                      <p className="text-xs text-[#949BA4] mt-0.5">{perm.desc}</p>
                                    </div>
                                    <button 
                                      onClick={() => {
                                        if (!canManageRole(selectedRole)) return;
                                        const newPerms = selectedRole.permissions.includes(perm.id as any)
                                          ? selectedRole.permissions.filter(p => p !== perm.id)
                                          : [...selectedRole.permissions, perm.id];
                                        updateRole(server.id, selectedRole.id, { permissions: newPerms });
                                      }}
                                      disabled={!canManageRole(selectedRole)}
                                      className={cn(
                                        "w-12 h-6 rounded-full transition-all relative shadow-inner",
                                        selectedRole.permissions.includes(perm.id as any) ? "bg-[#23A559]" : "bg-[#4E5058]",
                                        !canManageRole(selectedRole) && "opacity-50 cursor-not-allowed"
                                      )}
                                    >
                                      <div className={cn(
                                        "absolute top-1 w-4 h-4 bg-white rounded-full transition-all shadow-md",
                                        selectedRole.permissions.includes(perm.id as any) ? "left-7" : "left-1"
                                      )} />
                                    </button>
                                  </div>
                                ))}
                              </div>
                            </div>
                          </div>
                        ) : (
                          <div className="h-full flex flex-col items-center justify-center text-center text-[#949BA4] p-10">
                            <div className="w-24 h-24 bg-white/5 rounded-full flex items-center justify-center mb-6">
                              <Shield className="w-12 h-12 opacity-20" />
                            </div>
                            <p className="text-xl font-bold text-white mb-2">Sélectionnez un rôle</p>
                            <p className="text-sm max-w-xs">Choisissez un rôle dans la liste à gauche pour modifier ses permissions et son apparence.</p>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === 'members' && (
                  <div className="space-y-8">
                    <div className="flex items-center justify-between">
                      <div>
                        <h2 className="text-2xl font-bold text-white">Membres du serveur</h2>
                        <p className="text-sm text-[#949BA4]">{server.members.length} membres au total</p>
                      </div>
                      <div className="relative">
                        <input
                          type="text"
                          placeholder="Rechercher un membre"
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          className="bg-[#1E1F22] text-[#DBDEE1] text-sm px-4 py-2.5 pl-10 rounded-xl w-72 outline-none focus:ring-2 ring-[#5865F2] transition-all border border-black/20"
                        />
                        <Search className="w-4 h-4 text-[#949BA4] absolute left-3.5 top-1/2 -translate-y-1/2" />
                      </div>
                    </div>

                    <div className="bg-[#2B2D31] rounded-2xl overflow-hidden border border-white/5 shadow-xl">
                      <table className="w-full text-left">
                        <thead>
                          <tr className="bg-[#232428] border-b border-white/5 text-[11px] font-bold text-[#949BA4] uppercase tracking-wider">
                            <th className="px-8 py-4">Nom</th>
                            <th className="px-8 py-4">Rôles</th>
                            <th className="px-8 py-4 text-right">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5">
                          {server.members.map(memberId => {
                            const member = users.find(u => u.id === memberId);
                            if (!member) return null;
                            const memberName = member.name || 'Utilisateur';
                            if (searchQuery && !memberName.toLowerCase().includes(searchQuery.toLowerCase())) return null;

                            return (
                              <tr key={memberId} className="hover:bg-white/5 transition-colors group">
                                <td className="px-8 py-5">
                                  <div className="flex items-center gap-4">
                                    <div className="relative">
                                      <img 
                                        src={member.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${memberId}`} 
                                        alt="" 
                                        className="w-12 h-12 rounded-full shadow-md object-cover" 
                                      />
                                      <div className="absolute -bottom-1 -right-1">
                                        <StatusIcon status={member.status || 'offline'} size={16} className="border-[#2B2D31]" />
                                      </div>
                                    </div>
                                    <div>
                                      <p className="text-white font-bold flex items-center gap-2">
                                        {memberName}
                                        {memberId === server.ownerId && (
                                          <Zap className="w-3.5 h-3.5 text-[#F1C40F]" />
                                        )}
                                      </p>
                                      <p className="text-xs text-[#949BA4] font-medium">@{memberName.toLowerCase().replace(/\s/g, '')}</p>
                                    </div>
                                  </div>
                                </td>
                                <td className="px-8 py-5">
                                  <div className="flex flex-wrap gap-2">
                                    {(server.memberRoles?.[memberId] || []).map(roleId => {
                                      const role = server.roles.find(r => r.id === roleId);
                                      if (!role) return null;
                                      return (
                                        <div 
                                          key={role.id} 
                                          className="px-2.5 py-1 rounded-lg text-[10px] font-bold text-white flex items-center gap-1.5 shadow-sm transition-all group/role"
                                          style={{ backgroundColor: role.color + '20', border: `1px solid ${role.color}40` }}
                                        >
                                          <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: role.color }} />
                                          {role.name}
                                          <button 
                                            onClick={() => {
                                              if (!canManageMember(memberId) || !canManageRole(role)) return;
                                              removeRole(server.id, memberId, role.id);
                                            }}
                                            disabled={!canManageMember(memberId) || !canManageRole(role)}
                                            className={cn(
                                              "ml-1 transition-opacity",
                                              (canManageMember(memberId) && canManageRole(role)) ? "hover:text-red-400 opacity-0 group-hover/role:opacity-100" : "opacity-0 cursor-not-allowed"
                                            )}
                                          >
                                            <X className="w-3 h-3" />
                                          </button>
                                        </div>
                                      );
                                    })}
                                    <div className="relative group/add">
                                      {canManageMember(memberId) && (
                                        <>
                                          <button 
                                            onClick={(e) => {
                                              e.stopPropagation();
                                              const dropdown = e.currentTarget.nextElementSibling;
                                              if (dropdown) {
                                                dropdown.classList.toggle('opacity-0');
                                                dropdown.classList.toggle('invisible');
                                                dropdown.classList.toggle('opacity-100');
                                                dropdown.classList.toggle('visible');
                                              }
                                            }}
                                            className="p-1 text-[#949BA4] hover:text-white bg-white/5 rounded-lg transition-all"
                                          >
                                            <Plus className="w-3 h-3" />
                                          </button>
                                          <div className="absolute top-full left-0 mt-2 w-48 bg-[#1E1F22] rounded-xl shadow-2xl border border-white/10 p-2 z-50 opacity-0 invisible group-hover/add:opacity-100 group-hover/add:visible transition-all">
                                            <p className="text-[10px] font-bold text-[#949BA4] uppercase px-2 py-1 mb-1">Attribuer un rôle</p>
                                            <div className="max-h-48 overflow-y-auto custom-scrollbar">
                                              {server.roles
                                                .filter(r => r.id !== 'role_everyone' && !(server.memberRoles?.[memberId] || []).includes(r.id) && canManageRole(r))
                                                .map(role => (
                                                  <button
                                                    key={role.id}
                                                    onClick={() => {
                                                      console.log(`[ServerSettings] Assigning role ${role.name} (${role.id}) to member ${memberId}`);
                                                      assignRole(server.id, memberId, role.id);
                                                    }}
                                                    className="w-full flex items-center gap-2 px-2 py-1.5 rounded-lg hover:bg-white/5 text-sm text-[#DBDEE1] transition-colors"
                                                  >
                                                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: role.color }} />
                                                    {role.name}
                                                  </button>
                                                ))}
                                              {server.roles.filter(r => r.id !== 'role_everyone' && !(server.memberRoles?.[memberId] || []).includes(r.id) && canManageRole(r)).length === 0 && (
                                                <p className="text-xs text-[#949BA4] px-2 py-2 italic text-center">Aucun rôle disponible</p>
                                              )}
                                            </div>
                                          </div>
                                        </>
                                      )}
                                    </div>
                                  </div>
                                </td>
                                <td className="px-8 py-5 text-right">
                                  {memberId !== me?.id && memberId !== server.ownerId && (
                                    <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-all translate-x-2 group-hover:translate-x-0">
                                      <button 
                                        onClick={() => setBanningUserId(memberId)}
                                        className="p-2.5 text-[#F23F42] hover:bg-[#F23F42]/10 rounded-xl transition-all"
                                        title="Bannir"
                                      >
                                        <Ban className="w-5 h-5" />
                                      </button>
                                      <button className="p-2.5 text-[#B5BAC1] hover:text-white hover:bg-white/10 rounded-xl transition-all">
                                        <ChevronRight className="w-5 h-5" />
                                      </button>
                                    </div>
                                  )}
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {activeTab === 'invites' && (
                  <div className="space-y-8">
                    <div className="flex items-center justify-between">
                      <div>
                        <h2 className="text-2xl font-bold text-white">Invitations</h2>
                        <p className="text-sm text-[#949BA4]">Gérez les liens d'accès à votre serveur.</p>
                      </div>
                      <button 
                        onClick={() => createInvite(server.id)}
                        className="px-6 py-2.5 bg-[#23A559] hover:bg-[#1A7A41] text-white font-bold rounded-lg transition-all flex items-center gap-2 shadow-xl shadow-[#23A559]/20"
                      >
                        <Plus className="w-4 h-4" />
                        Créer une invitation
                      </button>
                    </div>

                    <div className="bg-[#2B2D31] rounded-2xl overflow-hidden border border-white/5 shadow-xl">
                      <table className="w-full text-left">
                        <thead>
                          <tr className="bg-[#232428] border-b border-white/5 text-[11px] font-bold text-[#949BA4] uppercase tracking-wider">
                            <th className="px-8 py-4">Code</th>
                            <th className="px-8 py-4">Créée par</th>
                            <th className="px-8 py-4">Utilisations</th>
                            <th className="px-8 py-4 text-right">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5">
                          {(server.invites || []).map((invite: Invite) => (
                            <tr key={invite.id} className="hover:bg-white/5 transition-colors group">
                              <td className="px-8 py-5">
                                <div className="flex items-center gap-3">
                                  <code className="bg-[#1E1F22] px-3 py-1.5 rounded-lg text-[#5865F2] font-bold text-sm border border-black/20">{invite.code}</code>
                                  <button className="p-1.5 text-[#949BA4] hover:text-white opacity-0 group-hover:opacity-100 transition-all">
                                    <ImageIcon className="w-4 h-4" />
                                  </button>
                                </div>
                              </td>
                              <td className="px-8 py-5">
                                <div className="flex items-center gap-3">
                                  <img 
                                    src={users.find(u => u.id === invite.createdBy)?.avatar} 
                                    alt="" 
                                    className="w-8 h-8 rounded-full shadow-sm" 
                                  />
                                  <span className="text-sm font-bold text-[#DBDEE1]">
                                    {users.find(u => u.id === invite.createdBy)?.name || 'Inconnu'}
                                  </span>
                                </div>
                              </td>
                              <td className="px-8 py-5">
                                <div className="flex items-center gap-2">
                                  <div className="flex-1 h-1.5 bg-[#1E1F22] rounded-full overflow-hidden w-24">
                                    <div 
                                      className="h-full bg-[#5865F2] transition-all" 
                                      style={{ width: `${Math.min((invite.uses / (invite.maxUses || 100)) * 100, 100)}%` }} 
                                    />
                                  </div>
                                  <span className="text-xs font-bold text-[#DBDEE1]">
                                    {invite.uses} / {invite.maxUses || '∞'}
                                  </span>
                                </div>
                              </td>
                              <td className="px-8 py-5 text-right">
                                <button 
                                  onClick={() => deleteInvite(server.id, invite.id)}
                                  className="p-2.5 text-[#F23F42] hover:bg-[#F23F42]/10 rounded-xl transition-all opacity-0 group-hover:opacity-100"
                                >
                                  <Trash2 className="w-5 h-5" />
                                </button>
                              </td>
                            </tr>
                          ))}
                          {(server.invites || []).length === 0 && (
                            <tr>
                              <td colSpan={4} className="px-8 py-16 text-center">
                                <div className="w-20 h-20 bg-white/5 rounded-full flex items-center justify-center mx-auto mb-4">
                                  <UserPlus className="w-10 h-10 text-[#949BA4] opacity-20" />
                                </div>
                                <p className="text-lg font-bold text-white mb-1">Aucune invitation</p>
                                <p className="text-sm text-[#949BA4]">Créez un lien pour inviter vos amis sur ce serveur.</p>
                              </td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {activeTab === 'moderation' && (
                  <div className="space-y-10">
                    <section className="space-y-8">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-[#F23F42]/10 rounded-2xl flex items-center justify-center text-[#F23F42]">
                          <Shield className="w-6 h-6" />
                        </div>
                        <div>
                          <h2 className="text-2xl font-bold text-white">Sécurité et Modération</h2>
                          <p className="text-sm text-[#949BA4]">Protégez votre serveur contre les raids et le contenu inapproprié.</p>
                        </div>
                      </div>
                      
                      <div className="space-y-8">
                        <div>
                          <label className="block text-[11px] font-bold text-[#B5BAC1] uppercase mb-4 tracking-wider">Niveau de vérification</label>
                          <div className="grid grid-cols-1 gap-3">
                            {[
                              { id: 'none', label: 'Aucun', desc: 'Pas de restriction. Idéal pour les serveurs privés.' },
                              { id: 'low', label: 'Faible', desc: 'Doit avoir un e-mail vérifié sur son compte.' },
                              { id: 'medium', label: 'Moyen', desc: 'Doit être inscrit sur la plateforme depuis plus de 5 minutes.' },
                              { id: 'high', label: 'Élevé', desc: 'Doit être membre de ce serveur depuis plus de 10 minutes.' }
                            ].map(level => (
                              <button
                                key={level.id}
                                onClick={() => updateServer(server.id, { settings: { ...server.settings, verificationLevel: level.id as any } })}
                                className={cn(
                                  "w-full flex items-center justify-between p-5 rounded-2xl border transition-all text-left group",
                                  server.settings.verificationLevel === level.id 
                                    ? "bg-[#5865F2]/10 border-[#5865F2] text-white shadow-lg" 
                                    : "bg-[#2B2D31] border-white/5 text-[#B5BAC1] hover:bg-[#35373C] hover:border-white/10"
                                )}
                              >
                                <div>
                                  <p className="font-bold text-base">{level.label}</p>
                                  <p className="text-sm opacity-70 mt-0.5">{level.desc}</p>
                                </div>
                                <div className={cn(
                                  "w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all",
                                  server.settings.verificationLevel === level.id ? "bg-[#5865F2] border-[#5865F2]" : "border-[#4E5058] group-hover:border-[#B5BAC1]"
                                )}>
                                  {server.settings.verificationLevel === level.id && <Check className="w-4 h-4 text-white" />}
                                </div>
                              </button>
                            ))}
                          </div>
                        </div>

                        <div className="h-[1px] bg-white/5" />

                        <div>
                          <label className="block text-[11px] font-bold text-[#B5BAC1] uppercase mb-4 tracking-wider">Filtre de contenu explicite</label>
                          <div className="grid grid-cols-1 gap-3">
                            {[
                              { id: 'disabled', label: 'Désactivé', desc: 'Ne pas filtrer les messages. À utiliser avec prudence.' },
                              { id: 'members_without_roles', label: 'Membres sans rôles', desc: 'Analyse les messages des membres n\'ayant pas de rôle assigné.' },
                              { id: 'all_members', label: 'Tous les membres', desc: 'Analyse tous les messages envoyés sur le serveur.' }
                            ].map(filter => (
                              <button
                                key={filter.id}
                                onClick={() => updateServer(server.id, { settings: { ...server.settings, explicitContentFilter: filter.id as any } })}
                                className={cn(
                                  "w-full flex items-center justify-between p-5 rounded-2xl border transition-all text-left group",
                                  server.settings.explicitContentFilter === filter.id 
                                    ? "bg-[#5865F2]/10 border-[#5865F2] text-white shadow-lg" 
                                    : "bg-[#2B2D31] border-white/5 text-[#B5BAC1] hover:bg-[#35373C] hover:border-white/10"
                                )}
                              >
                                <div>
                                  <p className="font-bold text-base">{filter.label}</p>
                                  <p className="text-sm opacity-70 mt-0.5">{filter.desc}</p>
                                </div>
                                <div className={cn(
                                  "w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all",
                                  server.settings.explicitContentFilter === filter.id ? "bg-[#5865F2] border-[#5865F2]" : "border-[#4E5058] group-hover:border-[#B5BAC1]"
                                )}>
                                  {server.settings.explicitContentFilter === filter.id && <Check className="w-4 h-4 text-white" />}
                                </div>
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>
                    </section>
                  </div>
                )}

                {activeTab === 'discovery' && (
                  <div className="space-y-8 pb-20">
                    <div className="relative h-64 rounded-3xl overflow-hidden mb-8 group">
                      <img 
                        src="https://picsum.photos/seed/discovery/1200/600" 
                        alt="Discovery" 
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                        referrerPolicy="no-referrer"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#313338] via-[#313338]/40 to-transparent" />
                      <div className="absolute bottom-8 left-8 right-8">
                        <div className="flex items-end justify-between">
                          <div>
                            <div className="flex items-center gap-2 mb-2">
                              <span className="px-2 py-0.5 bg-[#5865F2] text-[10px] font-black text-white rounded uppercase tracking-widest">Communauté</span>
                              <span className="text-xs text-white/60 font-medium">• 1.2M Membres</span>
                            </div>
                            <h2 className="text-4xl font-black text-white mb-2 tracking-tight">Découverte du serveur</h2>
                            <p className="text-[#DBDEE1] text-lg max-w-xl">Faites grandir votre communauté en rendant votre serveur public pour tout le monde.</p>
                          </div>
                          <button 
                            onClick={handleSaveDiscovery}
                            disabled={isSavingDiscovery}
                            className="px-8 py-3 bg-white text-black font-bold rounded-xl hover:bg-[#DBDEE1] transition-all shadow-2xl flex items-center gap-2"
                          >
                            {isSavingDiscovery ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                            {isSavingDiscovery ? 'Enregistrement...' : 'Enregistrer la découverte'}
                          </button>
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-6">
                      <div className="bg-[#2B2D31] p-8 rounded-3xl border border-white/5 space-y-6">
                        <div className="w-14 h-14 bg-[#23A559]/10 rounded-2xl flex items-center justify-center text-[#23A559]">
                          <Shield className="w-8 h-8" />
                        </div>
                        <div>
                          <h3 className="text-xl font-bold text-white mb-2">Critères d'éligibilité</h3>
                          <ul className="space-y-3">
                            {[
                              { label: "Serveur de communauté activé", done: true },
                              { label: "Au moins 1000 membres", done: server.members.length >= 1000 },
                              { label: "Serveur âgé de plus de 8 semaines", done: true },
                              { label: "Pas de contenu explicite non marqué", done: true },
                              { label: "Respect des charte de la communauté", done: true }
                            ].map((item, idx) => (
                              <li key={idx} className="flex items-center gap-3 text-sm">
                                {item.done ? (
                                  <div className="w-5 h-5 bg-[#23A559] rounded-full flex items-center justify-center text-white">
                                    <Check className="w-3 h-3" />
                                  </div>
                                ) : (
                                  <div className="w-5 h-5 bg-[#4E5058] rounded-full flex items-center justify-center text-white/20">
                                    <X className="w-3 h-3" />
                                  </div>
                                )}
                                <span className={item.done ? "text-[#DBDEE1]" : "text-[#949BA4]"}>{item.label}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>

                      <div className="bg-[#2B2D31] p-8 rounded-3xl border border-white/5 flex flex-col">
                        <div className="w-14 h-14 bg-[#5865F2]/10 rounded-2xl flex items-center justify-center text-[#5865F2] mb-6">
                          <LayoutGrid className="w-8 h-8" />
                        </div>
                        <h3 className="text-xl font-bold text-white mb-2">Catégories de découverte</h3>
                        <p className="text-sm text-[#949BA4] mb-6">Choisissez jusqu'à 5 catégories pour aider les gens à trouver votre serveur.</p>
                        
                        <div className="flex flex-wrap gap-2 mb-8">
                          {['Gaming', 'Musique', 'Éducation', 'Science', 'Divertissement', 'Technologie'].map(cat => (
                            <button 
                              key={cat} 
                              onClick={() => toggleDiscoveryCategory(cat)}
                              className={cn(
                                "px-4 py-2 text-sm font-medium rounded-full border transition-all",
                                discoveryCategories.includes(cat)
                                  ? "bg-[#5865F2] text-white border-[#5865F2]"
                                  : "bg-[#1E1F22] hover:bg-[#35373C] text-white border-white/5"
                              )}
                            >
                              {cat}
                            </button>
                          ))}
                        </div>

                        <div className="mt-auto p-4 bg-black/20 rounded-2xl border border-white/5">
                          <div className="flex items-center justify-between mb-2">
                            <span className="text-xs font-bold text-[#949BA4] uppercase">Mots-clés</span>
                            <span className="text-[10px] text-[#5865F2] font-bold">{discoveryKeywords.length}/10</span>
                          </div>
                          <div className="flex flex-wrap gap-2">
                            {discoveryKeywords.map(tag => (
                              <span 
                                key={tag} 
                                onClick={() => removeDiscoveryKeyword(tag)}
                                className="px-2 py-1 bg-[#5865F2]/20 text-[#5865F2] text-[10px] font-bold rounded uppercase tracking-wider cursor-pointer hover:bg-[#5865F2]/30 transition-all"
                              >
                                #{tag}
                              </span>
                            ))}
                            <button 
                              onClick={addDiscoveryKeyword}
                              className="px-2 py-1 border border-dashed border-[#949BA4]/30 text-[#949BA4] text-[10px] font-bold rounded uppercase tracking-wider hover:border-[#949BA4] transition-all"
                            >
                              + Ajouter
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}


                {activeTab === 'bans' && (
                  <div className="space-y-8">
                    <div className="flex items-center justify-between">
                      <div>
                        <h2 className="text-2xl font-bold text-white">Bannissements</h2>
                        <p className="text-sm text-[#949BA4]">{server.bans?.length || 0} utilisateurs bannis</p>
                      </div>
                    </div>

                    <div className="bg-[#2B2D31] rounded-2xl overflow-hidden border border-white/5 shadow-xl">
                      <table className="w-full text-left">
                        <thead>
                          <tr className="bg-[#232428] border-b border-white/5 text-[11px] font-bold text-[#949BA4] uppercase tracking-wider">
                            <th className="px-8 py-4">Utilisateur</th>
                            <th className="px-8 py-4 text-right">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5">
                          {(server.bans || []).map(banItem => {
                            const ban = typeof banItem === 'string' ? { userId: banItem, reason: 'Aucune raison spécifiée' } : banItem;
                            const bannedUser = users.find(u => u.id === ban.userId);
                            return (
                              <tr key={ban.userId} className="hover:bg-white/5 transition-colors group">
                                <td className="px-8 py-5">
                                  <div className="flex items-center gap-4">
                                    <img src={bannedUser?.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${ban.userId}`} alt="" className="w-10 h-10 rounded-full grayscale" />
                                    <div>
                                      <p className="text-white font-bold">{bannedUser?.name || 'Utilisateur inconnu'}</p>
                                      <p className="text-xs text-[#949BA4]">ID: {ban.userId}</p>
                                      {ban.reason && <p className="text-xs text-[#949BA4]">Raison: {ban.reason}</p>}
                                    </div>
                                  </div>
                                </td>
                                <td className="px-8 py-5 text-right">
                                  <button 
                                    onClick={() => unbanServerUser(server.id, ban.userId)}
                                    className="px-4 py-2 bg-[#5865F2] hover:bg-[#4752C4] text-white text-xs font-bold rounded-lg transition-all"
                                  >
                                    Révoquer le bannissement
                                  </button>
                                </td>
                              </tr>
                            );
                          })}
                          {(server.bans || []).length === 0 && (
                            <tr>
                              <td colSpan={2} className="px-8 py-16 text-center">
                                <div className="w-20 h-20 bg-white/5 rounded-full flex items-center justify-center mx-auto mb-4">
                                  <Ban className="w-10 h-10 text-[#949BA4] opacity-20" />
                                </div>
                                <p className="text-lg font-bold text-white mb-1">Aucun bannissement</p>
                                <p className="text-sm text-[#949BA4]">Tout le monde est sage ici !</p>
                              </td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {activeTab === 'soundboard' && (
                  <div className="space-y-8">
                    <div className="flex items-center justify-between">
                      <div>
                        <h2 className="text-2xl font-bold text-white">Soundboard</h2>
                        <p className="text-sm text-[#949BA4]">Ajoutez des sons amusants pour vos salons vocaux.</p>
                      </div>
                      <button 
                        onClick={() => {
                          const name = prompt('Nom du son :');
                          const emoji = prompt('Emoji :');
                          const url = prompt('URL du son (mp3) :');
                          if (name && emoji && url) {
                            uploadSound(server.id, { name, emoji, url });
                          }
                        }}
                        className="px-6 py-2.5 bg-[#5865F2] hover:bg-[#4752C4] text-white font-bold rounded-lg transition-all flex items-center gap-2 shadow-xl shadow-[#5865F2]/20"
                      >
                        <Plus className="w-4 h-4" />
                        Ajouter un son
                      </button>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      {(server.soundboard || []).map(sound => (
                        <div key={sound.id} className="bg-[#2B2D31] p-4 rounded-2xl border border-white/5 flex items-center justify-between group hover:bg-[#35373C] transition-all">
                          <div className="flex items-center gap-4">
                            <div className="w-12 h-12 bg-[#1E1F22] rounded-xl flex items-center justify-center text-2xl shadow-inner">
                              {sound.emoji}
                            </div>
                            <div>
                              <p className="text-white font-bold">{sound.name}</p>
                              <p className="text-xs text-[#949BA4]">Ajouté par vous</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <button 
                              onClick={() => playSound(server.id, sound.id)}
                              className="p-2 text-[#B5BAC1] hover:text-white hover:bg-white/10 rounded-lg transition-all"
                            >
                              <Volume2 className="w-5 h-5" />
                            </button>
                            <button className="p-2 text-[#F23F42] hover:bg-[#F23F42]/10 rounded-lg transition-all opacity-0 group-hover:opacity-100">
                              <Trash2 className="w-5 h-5" />
                            </button>
                          </div>
                        </div>
                      ))}
                      {(server.soundboard || []).length === 0 && (
                        <div className="col-span-2 py-16 text-center bg-[#2B2D31] rounded-2xl border border-dashed border-white/10">
                          <Volume2 className="w-12 h-12 text-[#949BA4] opacity-20 mx-auto mb-4" />
                          <p className="text-lg font-bold text-white mb-1">La soundboard est vide</p>
                          <p className="text-sm text-[#949BA4]">Soyez le premier à ajouter un son !</p>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {activeTab === 'bots' && (
                  <div className="space-y-8">
                    <div className="flex items-center justify-between">
                      <div>
                        <h2 className="text-2xl font-bold text-white">App & Bots</h2>
                        <p className="text-sm text-[#949BA4]">Gérez les intégrations et les bots de votre serveur.</p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-4">
                      {availableBots.map(bot => {
                        const isInServer = server.bots?.includes(bot.id);
                        return (
                          <div key={bot.id} className="bg-[#2B2D31] p-6 rounded-2xl border border-white/5 flex items-center justify-between group hover:bg-[#35373C] transition-all">
                            <div className="flex items-center gap-6">
                              <div className="relative">
                                <img src={bot.avatar} alt="" className="w-16 h-16 rounded-2xl shadow-xl" />
                                {bot.isOfficial && (
                                  <div className="absolute -top-2 -right-2 bg-[#5865F2] p-1 rounded-full shadow-lg">
                                    <BadgeCheck className="w-4 h-4 text-white" />
                                  </div>
                                )}
                              </div>
                              <div>
                                <div className="flex items-center gap-2 mb-1">
                                  <h3 className="text-lg font-bold text-white">{bot.name}</h3>
                                  <span className="bg-[#5865F2]/20 text-[#5865F2] text-[10px] font-black px-1.5 py-0.5 rounded uppercase tracking-wider">BOT</span>
                                </div>
                                <p className="text-sm text-[#949BA4] max-w-md">{bot.description}</p>
                              </div>
                            </div>
                            <button 
                              onClick={() => !isInServer && addBotToServer(server.id, bot)}
                              className={cn(
                                "px-6 py-2.5 font-bold rounded-lg transition-all shadow-xl",
                                isInServer 
                                  ? "bg-[#23A559]/10 text-[#23A559] cursor-default" 
                                  : "bg-[#5865F2] hover:bg-[#4752C4] text-white shadow-[#5865F2]/20"
                              )}
                            >
                              {isInServer ? 'Ajouté' : 'Ajouter au serveur'}
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {activeTab === 'audit-log' && (
                  <div className="space-y-8">
                    <div className="flex items-center justify-between">
                      <div>
                        <h2 className="text-2xl font-bold text-white">Journal d'audit</h2>
                        <p className="text-sm text-[#949BA4]">Historique des actions effectuées sur le serveur.</p>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="relative">
                          <Search className="w-4 h-4 text-[#949BA4] absolute left-3 top-1/2 -translate-y-1/2" />
                          <input 
                            placeholder="Filtrer par utilisateur..." 
                            className="bg-[#1E1F22] text-sm text-white pl-9 pr-4 py-2 rounded-lg border border-black/20 focus:border-[#5865F2] outline-none transition-all w-64"
                          />
                        </div>
                        <button className="p-2 bg-[#1E1F22] text-[#B5BAC1] hover:text-white rounded-lg border border-black/20 transition-all">
                          <Filter className="w-5 h-5" />
                        </button>
                      </div>
                    </div>

                    <div className="bg-[#2B2D31] rounded-2xl overflow-hidden border border-white/5 shadow-xl">
                      <div className="divide-y divide-white/5">
                        {(server.auditLog || []).length > 0 ? (
                          server.auditLog?.map(entry => {
                            const actor = users.find(u => u.id === entry.userId);
                            return (
                              <div key={entry.id} className="p-6 hover:bg-white/5 transition-all group">
                                <div className="flex items-start gap-4">
                                  <div className="w-10 h-10 bg-[#5865F2]/10 rounded-xl flex items-center justify-center text-[#5865F2] shrink-0">
                                    <History className="w-5 h-5" />
                                  </div>
                                  <div className="flex-1">
                                    <div className="flex items-center justify-between mb-1">
                                      <p className="text-white font-bold">
                                        <span className="text-[#5865F2] hover:underline cursor-pointer">{actor?.name || 'Inconnu'}</span>
                                        <span className="mx-2 text-[#949BA4] font-normal">a effectué l'action</span>
                                        <span className="text-[#DBDEE1]">{entry.action}</span>
                                      </p>
                                      <span className="text-xs text-[#949BA4]">{new Date(entry.timestamp).toLocaleString()}</span>
                                    </div>
                                    {entry.reason && (
                                      <p className="text-sm text-[#949BA4] italic mt-2 bg-black/20 p-3 rounded-lg border border-white/5">
                                        "{entry.reason}"
                                      </p>
                                    )}
                                    {entry.changes && entry.changes.length > 0 && (
                                      <div className="mt-4 grid grid-cols-1 gap-2">
                                        {entry.changes.map((change, idx) => (
                                          <div key={idx} className="flex items-center gap-3 text-xs">
                                            <span className="text-[#949BA4] font-bold uppercase tracking-wider w-20">{change.field}</span>
                                            <span className="text-[#F23F42] line-through bg-[#F23F42]/10 px-2 py-0.5 rounded">{String(change.old)}</span>
                                            <ChevronRight className="w-3 h-3 text-[#949BA4]" />
                                            <span className="text-[#23A559] bg-[#23A559]/10 px-2 py-0.5 rounded">{String(change.new)}</span>
                                          </div>
                                        ))}
                                      </div>
                                    )}
                                  </div>
                                </div>
                              </div>
                            );
                          })
                        ) : (
                          <div className="py-20 text-center">
                            <div className="w-20 h-20 bg-white/5 rounded-full flex items-center justify-center mx-auto mb-4">
                              <Activity className="w-10 h-10 text-[#949BA4] opacity-20" />
                            </div>
                            <p className="text-lg font-bold text-white mb-1">Journal d'audit vide</p>
                            <p className="text-sm text-[#949BA4]">Aucune action n'a encore été enregistrée.</p>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === 'emojis' && (
                  <div className="space-y-8">
                    <div className="flex items-center justify-between">
                      <div>
                        <h2 className="text-2xl font-bold text-white">Émojis</h2>
                        <p className="text-sm text-[#949BA4]">Ajoutez jusqu'à 50 émojis personnalisés pour votre serveur.</p>
                      </div>
                      <button 
                        onClick={() => {
                          const name = prompt('Nom de l\'émoji :');
                          const url = prompt('URL de l\'image :');
                          if (name && url) {
                            uploadEmoji(server.id, { name, url, animated: url.endsWith('.gif') });
                          }
                        }}
                        className="px-6 py-2.5 bg-[#5865F2] hover:bg-[#4752C4] text-white font-bold rounded-lg transition-all flex items-center gap-2 shadow-xl shadow-[#5865F2]/20"
                      >
                        <Plus className="w-4 h-4" />
                        Uploader un émoji
                      </button>
                    </div>

                    <div className="grid grid-cols-6 gap-4">
                      {(server.emojis || []).map(emoji => (
                        <div key={emoji.id} className="bg-[#2B2D31] p-4 rounded-2xl border border-white/5 flex flex-col items-center group hover:bg-[#35373C] transition-all relative">
                          <img src={emoji.url} alt={emoji.name} className="w-12 h-12 object-contain mb-2" />
                          <p className="text-[10px] font-bold text-[#949BA4] truncate w-full text-center">:{emoji.name}:</p>
                          <button 
                            onClick={() => deleteEmoji(server.id, emoji.id)}
                            className="absolute -top-2 -right-2 p-1.5 bg-[#F23F42] text-white rounded-full shadow-lg opacity-0 group-hover:opacity-100 transition-all hover:scale-110"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                      ))}
                      {(server.emojis || []).length === 0 && (
                        <div className="col-span-6 py-16 text-center bg-[#2B2D31] rounded-2xl border border-dashed border-white/10">
                          <Smile className="w-12 h-12 text-[#949BA4] opacity-20 mx-auto mb-4" />
                          <p className="text-lg font-bold text-white mb-1">Aucun émoji</p>
                          <p className="text-sm text-[#949BA4]">Personnalisez votre serveur avec vos propres émojis !</p>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {activeTab === 'stickers' && (
                  <div className="space-y-8">
                    <div className="flex items-center justify-between">
                      <div>
                        <h2 className="text-2xl font-bold text-white">Autocollants</h2>
                        <p className="text-sm text-[#949BA4]">Les autocollants sont de grandes images expressives que vous pouvez utiliser dans les salons.</p>
                      </div>
                      <button className="px-6 py-2.5 bg-[#5865F2] hover:bg-[#4752C4] text-white font-bold rounded-lg transition-all flex items-center gap-2 shadow-xl shadow-[#5865F2]/20">
                        <Plus className="w-4 h-4" />
                        Uploader un autocollant
                      </button>
                    </div>

                    <div className="grid grid-cols-4 gap-6">
                      <div className="bg-[#2B2D31] p-6 rounded-2xl border border-white/5 flex flex-col items-center group relative hover:bg-[#35373C] transition-all">
                        <div className="w-24 h-24 bg-white/5 rounded-xl flex items-center justify-center mb-4 overflow-hidden">
                          <img src="https://picsum.photos/seed/sticker1/200/200" alt="Sticker" className="w-full h-full object-cover" />
                        </div>
                        <p className="text-sm font-bold text-white mb-1">Wumpus Wave</p>
                        <p className="text-[10px] text-[#949BA4] uppercase font-black tracking-widest">PNG • 320KB</p>
                        <button className="absolute top-2 right-2 p-1.5 bg-[#F23F42] text-white rounded-full opacity-0 group-hover:opacity-100 transition-all hover:scale-110">
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                      <div className="bg-[#2B2D31] p-6 rounded-2xl border border-white/5 flex flex-col items-center group relative hover:bg-[#35373C] transition-all">
                        <div className="w-24 h-24 bg-white/5 rounded-xl flex items-center justify-center mb-4 overflow-hidden">
                          <img src="https://picsum.photos/seed/sticker2/200/200" alt="Sticker" className="w-full h-full object-cover" />
                        </div>
                        <p className="text-sm font-bold text-white mb-1">Happy Dance</p>
                        <p className="text-[10px] text-[#949BA4] uppercase font-black tracking-widest">APNG • 1.2MB</p>
                        <button className="absolute top-2 right-2 p-1.5 bg-[#F23F42] text-white rounded-full opacity-0 group-hover:opacity-100 transition-all hover:scale-110">
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                      <div className="col-span-2 bg-[#2B2D31] rounded-2xl border border-dashed border-white/10 p-6 flex flex-col items-center justify-center">
                        <div className="w-12 h-12 bg-white/5 rounded-full flex items-center justify-center mb-4">
                          <Plus className="w-6 h-6 text-[#949BA4]" />
                        </div>
                        <p className="text-sm font-bold text-[#949BA4]">Emplacement vide</p>
                        <p className="text-[10px] text-[#949BA4]/50 uppercase mt-1">Boostez pour plus</p>
                      </div>
                    </div>

                    <div className="bg-[#5865F2]/10 rounded-2xl p-6 border border-[#5865F2]/20 flex items-center gap-6">
                      <div className="w-16 h-16 bg-[#5865F2] rounded-2xl flex items-center justify-center text-white shrink-0 shadow-xl shadow-[#5865F2]/20">
                        <Sparkles className="w-8 h-8" />
                      </div>
                      <div className="flex-1">
                        <h3 className="text-lg font-bold text-white mb-1">Boostez votre serveur !</h3>
                        <p className="text-sm text-[#B5BAC1]">Débloquez jusqu'à 60 emplacements d'autocollants personnalisés et d'autres avantages exclusifs.</p>
                      </div>
                      <button className="px-6 py-2.5 bg-[#5865F2] hover:bg-[#4752C4] text-white font-bold rounded-lg transition-all whitespace-nowrap">
                        Booster le serveur
                      </button>
                    </div>
                  </div>
                )}


                {activeTab === 'app-directory' && (
                  <div className="space-y-8">
                    <div className="relative h-48 rounded-3xl overflow-hidden mb-8">
                      <img 
                        src="https://picsum.photos/seed/apps/1200/400" 
                        alt="App Directory" 
                        className="w-full h-full object-cover"
                        referrerPolicy="no-referrer"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#313338] via-transparent to-transparent" />
                      <div className="absolute bottom-6 left-8 right-8 flex items-end justify-between">
                        <div>
                          <h2 className="text-3xl font-black text-white mb-2">Répertoire d'applications</h2>
                          <p className="text-[#DBDEE1]">Découvrez des applications pour améliorer votre serveur.</p>
                        </div>
                        <div className="relative w-64">
                          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#949BA4]" />
                          <input 
                            type="text"
                            placeholder="Rechercher une app..."
                            className="w-full bg-[#1E1F22] text-sm text-white pl-10 pr-4 py-2 rounded-lg border border-white/5 focus:border-[#5865F2]/50 outline-none transition-all"
                            value={appSearch}
                            onChange={(e) => setAppSearch(e.target.value)}
                          />
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-6">
                      {availableBots.filter(bot => 
                        bot.name.toLowerCase().includes(appSearch.toLowerCase()) ||
                        bot.description.toLowerCase().includes(appSearch.toLowerCase()) ||
                        bot.category.toLowerCase().includes(appSearch.toLowerCase())
                      ).map(bot => (
                        <div 
                          key={bot.id} 
                          onClick={() => !server.bots?.includes(bot.id) && addBotToServer(server.id, bot)}
                          className={cn(
                            "bg-[#2B2D31] p-6 rounded-2xl border transition-all cursor-pointer group relative overflow-hidden",
                            server.bots?.includes(bot.id) ? "border-[#23A559]/50" : "border-white/5 hover:border-[#5865F2]/50"
                          )}
                        >
                          <div className="flex items-center justify-between mb-4">
                            <img src={bot.avatar} className="w-12 h-12 rounded-xl shadow-lg" alt="" />
                            {server.bots?.includes(bot.id) && (
                              <div className="bg-[#23A559]/20 text-[#23A559] text-[10px] font-black px-2 py-1 rounded-full uppercase tracking-wider">
                                Installé
                              </div>
                            )}
                          </div>
                          <h3 className="text-white font-bold mb-1 group-hover:text-[#5865F2] transition-colors">{bot.name}</h3>
                          <p className="text-xs text-[#949BA4] line-clamp-2 mb-4">{bot.description}</p>
                          <div className="flex items-center gap-2">
                            <span className="bg-white/5 text-[#B5BAC1] text-[9px] font-bold px-1.5 py-0.5 rounded uppercase tracking-wider">{bot.category}</span>
                            {bot.isOfficial && <BadgeCheck className="w-3 h-3 text-[#5865F2]" />}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </motion.div>
            </AnimatePresence>

            {/* Save Bar for Overview */}
            {activeTab === 'overview' && hasOverviewChanges && (
              <motion.div 
                initial={{ y: 100 }}
                animate={{ y: 0 }}
                className="absolute bottom-6 left-8 right-8 p-4 bg-[#1E1F22]/90 backdrop-blur-md flex items-center justify-between rounded-xl border border-white/10 shadow-2xl z-30"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-[#5865F2]/10 rounded-lg flex items-center justify-center text-[#5865F2]">
                    <Sparkles className="w-5 h-5" />
                  </div>
                  <p className="text-sm font-medium text-white">Attention — vous avez des modifications non enregistrées !</p>
                </div>
                <div className="flex items-center gap-3">
                  <button 
                    onClick={() => {
                      setServerName(server.name);
                      setServerIcon(server.icon);
                      setServerDescription(server.description || '');
                    }}
                    className="px-4 py-2 text-sm font-medium text-white hover:underline"
                  >
                    Réinitialiser
                  </button>
                  <button 
                    onClick={handleSaveOverview}
                    disabled={isSaving}
                    className="px-6 py-2 bg-[#23A559] hover:bg-[#1A7A41] text-white text-sm font-bold rounded-lg transition-all flex items-center gap-2 disabled:opacity-50"
                  >
                    {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Enregistrer les modifications'}
                  </button>
                </div>
              </motion.div>
            )}
          </div>
        </div>
      </motion.div>

      {banningUserId && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="bg-[#313338] w-full max-w-md rounded-2xl shadow-2xl overflow-hidden border border-white/10"
          >
            <div className="p-6">
              <h2 className="text-xl font-bold text-white mb-2">Bannir l'utilisateur</h2>
              <p className="text-sm text-[#DBDEE1] mb-6">
                Êtes-vous sûr de vouloir bannir cet utilisateur ? Il ne pourra plus rejoindre le serveur.
              </p>
              
              <div className="space-y-2 mb-6">
                <label className="block text-xs font-bold text-[#B5BAC1] uppercase tracking-wider">
                  Raison du bannissement
                </label>
                <input
                  type="text"
                  value={banReason}
                  onChange={(e) => setBanReason(e.target.value)}
                  placeholder="Raison (optionnelle)"
                  className="w-full bg-[#1E1F22] text-[#DBDEE1] p-3 rounded-xl border border-black/20 focus:border-[#5865F2] outline-none transition-all"
                />
              </div>

              <div className="flex justify-end gap-3">
                <button
                  onClick={() => {
                    setBanningUserId(null);
                    setBanReason('');
                  }}
                  className="px-4 py-2 text-sm font-medium text-white hover:underline transition-all"
                >
                  Annuler
                </button>
                <button
                  onClick={() => {
                    banServerUser(server.id, banningUserId, banReason);
                    setBanningUserId(null);
                    setBanReason('');
                  }}
                  className="px-6 py-2 bg-[#DA373C] hover:bg-[#A12828] text-white text-sm font-bold rounded-lg transition-all"
                >
                  Bannir
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
};
