import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useChat } from '../context/ChatContext';
import { useCall } from '../context/CallContext';
import { useTheme } from '../context/ThemeContext';
import { 
  LogOut, User as UserIcon, Bell, Shield, Moon, 
  Globe, Type, Palette, Eye, EyeOff, Camera, 
  Check, ChevronRight, X, MessageSquare, Lock,
  Smartphone, HelpCircle, Info, Trash2, UserPlus,
  Volume2, Search, Heart, Share2, Download,
  Cloud, Zap, Languages, Layout, Monitor,
  Key, Mail, Phone, Video, MapPin, Calendar, Link as LinkIcon,
  BadgeCheck, Star, ShieldCheck, CheckCheck, Clock
} from 'lucide-react';
import { cn } from '../lib/utils';
import { motion, AnimatePresence } from 'motion/react';
import { AdminPanel } from './AdminPanel';

const Badge: React.FC<{ type: string }> = ({ type }) => {
  switch(type) {
    case 'ADMIN': return <div className="flex items-center gap-1 px-2 py-0.5 bg-red-100 text-red-700 text-[10px] font-bold rounded-full border border-red-200"><ShieldCheck className="w-3 h-3" /> ADMIN</div>;
    case 'VERIFIED': return <div className="flex items-center gap-1 px-2 py-0.5 bg-blue-100 text-blue-700 text-[10px] font-bold rounded-full border border-blue-200"><BadgeCheck className="w-3 h-3" /> CERTIFIÉ</div>;
    case 'STAFF': return <div className="flex items-center gap-1 px-2 py-0.5 bg-purple-100 text-purple-700 text-[10px] font-bold rounded-full border border-purple-200"><Star className="w-3 h-3" /> STAFF</div>;
    case 'DEV': return <div className="flex items-center gap-1 px-2 py-0.5 bg-emerald-100 text-emerald-700 text-[10px] font-bold rounded-full border border-emerald-200"><Zap className="w-3 h-3" /> DEV</div>;
    case 'PREMIUM': return <div className="flex items-center gap-1 px-2 py-0.5 bg-amber-100 text-amber-700 text-[10px] font-bold rounded-full border border-amber-200"><Heart className="w-3 h-3" /> PREMIUM</div>;
    case 'EARLY': return <div className="flex items-center gap-1 px-2 py-0.5 bg-indigo-100 text-indigo-700 text-[10px] font-bold rounded-full border border-indigo-200"><Clock className="w-3 h-3" /> EARLY</div>;
    default: return null;
  }
};

export const UserProfile: React.FC<{ onClose?: () => void }> = ({ onClose }) => {
  const { user, logout, updateUser } = useAuth();
  const { discussions, updateProfile, users, acceptFriend, declineFriend, removeFriend } = useChat();
  const { callUser } = useCall();
  const { theme, setTheme } = useTheme();
  const [activeTab, setActiveTab] = useState<'profile' | 'settings' | 'privacy' | 'friends' | 'admin'>('profile');
  const [isEditingBio, setIsEditingBio] = useState(false);
  const [bioText, setBioText] = useState(user?.bio || '');

  const isAdmin = user?.role === 'admin';

  const handleSaveBio = () => {
    updateProfile({ bio: bioText });
    setIsEditingBio(false);
  };

  const friendsList = users.filter(u => user?.friends?.includes(u.id));
  const pendingRequests = users.filter(u => user?.pendingFriendRequests?.includes(u.id));
  const sentRequests = users.filter(u => user?.sentFriendRequests?.includes(u.id));

  const avatarStyles = [
    'avataaars', 'bottts', 'adventurer', 'big-smile', 'pixel-art', 'lorelei'
  ];

  const changeAvatar = (style: string) => {
    const seed = Math.random().toString(36).substring(7);
    const newAvatar = `https://api.dicebear.com/7.x/${style}/svg?seed=${seed}`;
    updateProfile({ avatar: newAvatar });
  };

  const SettingItem = ({ icon: Icon, label, value, onClick, type = 'button', children, className }: any) => (
    <div className={cn("flex items-center justify-between p-3 hover:bg-gray-50 rounded-xl transition-colors group cursor-pointer", className)} onClick={onClick}>
      <div className="flex items-center gap-3">
        <div className="w-9 h-9 bg-gray-100 rounded-lg flex items-center justify-center group-hover:bg-white group-hover:shadow-sm transition-all">
          <Icon className="w-5 h-5 text-gray-600" />
        </div>
        <div>
          <p className="text-sm font-semibold text-gray-900">{label}</p>
          {value && <p className="text-xs text-gray-500">{value}</p>}
        </div>
      </div>
      {type === 'toggle' ? (
        <div className={cn(
          "w-10 h-6 rounded-full relative transition-colors",
          children ? "bg-blue-600" : "bg-gray-200"
        )}>
          <div className={cn(
            "absolute top-1 w-4 h-4 bg-white rounded-full shadow-sm transition-all",
            children ? "left-5" : "left-1"
          )} />
        </div>
      ) : (
        <ChevronRight className="w-4 h-4 text-gray-400" />
      )}
    </div>
  );

  return (
    <div className="flex flex-col h-full bg-white max-w-2xl mx-auto shadow-2xl overflow-hidden">
      {/* Header */}
      <div className="p-4 border-b flex items-center justify-between bg-white sticky top-0 z-10">
        <h2 className="text-xl font-bold">Paramètres</h2>
        {onClose && (
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full">
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      <div className="flex-1 overflow-y-auto">
        {/* Profile Section */}
        <div 
          className="relative h-32 w-full"
          style={{ 
            background: user?.banner?.type === 'image' 
              ? `url(${user.banner.value}) center/cover` 
              : (user?.banner?.value || 'linear-gradient(to bottom, #eff6ff, #ffffff)') 
          }}
        >
          <div className="absolute -bottom-14 left-1/2 -translate-x-1/2">
            <div className="relative group">
              <img 
                src={user?.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user?.id}`} 
                alt={user?.name} 
                className="w-28 h-28 rounded-full bg-white shadow-xl border-4 border-white object-cover" 
              />
              <button className="absolute bottom-0 right-0 p-2 bg-blue-600 text-white rounded-full shadow-lg hover:scale-110 transition-transform">
                <Camera className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        <div className="pt-16 pb-6 flex flex-col items-center bg-white">
          <div className="mt-4 flex flex-col items-center">
            <h3 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
              {user?.name}
              {user?.badges?.includes('VERIFIED') && <BadgeCheck className="w-5 h-5 text-blue-500" />}
            </h3>
            <p className="text-sm text-gray-500 font-medium">@{user?.id}</p>
            
            {user?.customStatus?.text && (
              <div className="mt-2 inline-flex items-center gap-2 px-3 py-1 bg-gray-50 rounded-full border border-gray-100 shadow-sm">
                <span className="text-sm font-medium text-gray-700">
                  {user.customStatus.emoji} {user.customStatus.text}
                </span>
              </div>
            )}

            <div className="mt-2 flex flex-wrap gap-1 justify-center">
              {user?.badges?.map(b => <Badge key={b} type={b} />)}
            </div>
          </div>
          
          <div className="mt-6 flex gap-2 overflow-x-auto pb-2 w-full justify-center no-scrollbar">
            {avatarStyles.map(style => (
              <button 
                key={style}
                onClick={() => changeAvatar(style)}
                className="flex-shrink-0 w-10 h-10 rounded-full border-2 border-transparent hover:border-blue-500 transition-all overflow-hidden bg-gray-100"
              >
                <img src={`https://api.dicebear.com/7.x/${style}/svg?seed=preview`} alt={style} />
              </button>
            ))}
          </div>
        </div>

        {/* Tabs */}
        <div className="flex border-b px-4 overflow-x-auto no-scrollbar">
          {(['profile', 'settings', 'privacy', 'friends', 'admin'] as const).map(tab => {
            if (tab === 'admin' && !isAdmin) return null;
            return (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={cn(
                  "px-4 py-3 text-sm font-bold capitalize transition-all border-b-2 whitespace-nowrap",
                  activeTab === tab ? "border-blue-600 text-blue-600" : "border-transparent text-gray-500 hover:text-gray-700"
                )}
              >
                {tab === 'profile' ? 'Profil' : tab === 'settings' ? 'Système' : tab === 'privacy' ? 'Vie Privée' : tab === 'friends' ? 'Amis' : 'Admin Panel'}
              </button>
            );
          })}
        </div>

        <div className="p-4 space-y-6">
          {activeTab === 'profile' && (
            <div className="space-y-4">
              <div className="space-y-2">
                <h4 className="px-3 text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Informations</h4>
                <SettingItem icon={UserIcon} label="Nom d'affichage" value={user?.name} />
                <div className="p-3 bg-gray-50 rounded-xl space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 bg-white rounded-lg flex items-center justify-center shadow-sm">
                        <Info className="w-5 h-5 text-gray-600" />
                      </div>
                      <p className="text-sm font-semibold text-gray-900">Bio</p>
                    </div>
                    {!isEditingBio && (
                      <button onClick={() => setIsEditingBio(true)} className="text-xs text-blue-600 font-bold">Modifier</button>
                    )}
                  </div>
                  {isEditingBio ? (
                    <div className="space-y-2">
                      <textarea 
                        value={bioText}
                        onChange={(e) => setBioText(e.target.value)}
                        className="w-full p-3 bg-white border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                        rows={3}
                        placeholder="Parlez-nous de vous..."
                      />
                      <div className="flex justify-end gap-2">
                        <button onClick={() => setIsEditingBio(false)} className="px-3 py-1 text-xs font-bold text-gray-500">Annuler</button>
                        <button onClick={handleSaveBio} className="px-3 py-1 text-xs font-bold bg-blue-600 text-white rounded-md">Enregistrer</button>
                      </div>
                    </div>
                  ) : (
                    <p className="text-sm text-gray-600 px-12">{user?.bio || "Pas de bio définie."}</p>
                  )}
                </div>
                <SettingItem icon={Mail} label="Email" value={user?.id} />
                <SettingItem icon={Phone} label="Numéro de téléphone" value="Non défini" />
                <SettingItem icon={MapPin} label="Localisation" value="Paris, France" />
                <SettingItem icon={LinkIcon} label="Site web" value="kyrohub.site" />
              </div>
            </div>
          )}

          {activeTab === 'settings' && (
            <div className="space-y-6">
              <section className="space-y-2">
                <h4 className="px-3 text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Apparence</h4>
                <SettingItem icon={Moon} label="Mode sombre" type="toggle" children={theme === 'theme-dark'} onClick={() => setTheme(theme === 'theme-dark' ? 'theme-light' : 'theme-dark')} />
                <SettingItem icon={Palette} label="Couleur des bulles" value={user?.bubbleColor} />
                <SettingItem icon={Type} label="Taille de la police" value={user?.fontSize} />
                <SettingItem icon={Layout} label="Disposition compacte" type="toggle" children={false} />
                <SettingItem icon={Monitor} label="Thème AMOLED" type="toggle" children={theme === 'theme-amoled'} onClick={() => setTheme(theme === 'theme-amoled' ? 'theme-light' : 'theme-amoled')} />
              </section>

              <section className="space-y-2">
                <h4 className="px-3 text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Communications</h4>
                <SettingItem icon={Bell} label="Notifications" type="toggle" children={user?.notifications} onClick={() => updateProfile({ notifications: !user?.notifications })} />
                <SettingItem icon={Volume2} label="Sons des messages" type="toggle" children={user?.soundEnabled !== false} onClick={() => updateProfile({ soundEnabled: user?.soundEnabled === false })} />
                <SettingItem icon={Languages} label="Langue" value="Français (FR)" />
                <SettingItem icon={Zap} label="Réponses rapides" type="toggle" children={true} />
              </section>
            </div>
          )}

          {activeTab === 'privacy' && (
            <div className="space-y-2">
              <h4 className="px-3 text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Sécurité</h4>
              <SettingItem icon={Eye} label="Vu à" type="toggle" children={user?.showLastSeen} onClick={() => updateProfile({ showLastSeen: !user?.showLastSeen })} />
              <SettingItem icon={CheckCheck} label="Confirmations de lecture" type="toggle" children={user?.showReadReceipts} onClick={() => updateProfile({ showReadReceipts: !user?.showReadReceipts })} />
              <SettingItem icon={Shield} label="Chiffrement de bout en bout" value="Activé" />
              <SettingItem icon={Lock} label="Verrouillage de l'app" type="toggle" children={false} />
              <SettingItem icon={Smartphone} label="Sessions actives" value="2 appareils" />
              <SettingItem icon={Trash2} label="Supprimer le compte" className="text-red-600" onClick={() => alert("Action irréversible. Contactez un administrateur.")} />
            </div>
          )}

          {activeTab === 'friends' && (
            <div className="space-y-6">
              {pendingRequests.length > 0 && (
                <div className="space-y-2">
                  <h4 className="px-3 text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Demandes reçues ({pendingRequests.length})</h4>
                  {pendingRequests.map(req => (
                    <div key={req.id} className="flex items-center justify-between p-3 bg-blue-50 rounded-xl">
                      <div className="flex items-center gap-3">
                        <img 
                          src={req.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${req.id}`} 
                          alt={req.name} 
                          className="w-10 h-10 rounded-full object-cover" 
                        />
                        <div>
                          <p className="text-sm font-bold">{req.name}</p>
                          <p className="text-xs text-blue-500">Veut être votre ami</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <button onClick={() => acceptFriend(req.id)} className="p-2 text-green-600 hover:bg-green-100 rounded-full transition-colors">
                          <Check className="w-4 h-4" />
                        </button>
                        <button onClick={() => declineFriend(req.id)} className="p-2 text-red-600 hover:bg-red-100 rounded-full transition-colors">
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {sentRequests.length > 0 && (
                <div className="space-y-2">
                  <h4 className="px-3 text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Demandes envoyées ({sentRequests.length})</h4>
                  {sentRequests.map(req => (
                    <div key={req.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
                      <div className="flex items-center gap-3">
                        <img 
                          src={req.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${req.id}`} 
                          alt={req.name} 
                          className="w-10 h-10 rounded-full object-cover opacity-50" 
                        />
                        <div>
                          <p className="text-sm font-bold text-gray-500">{req.name}</p>
                          <p className="text-xs text-gray-400">En attente...</p>
                        </div>
                      </div>
                      <button onClick={() => declineFriend(req.id)} className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-full transition-colors">
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              <div className="space-y-2">
                <h4 className="px-3 text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Vos Amis ({friendsList.length})</h4>
                {friendsList.length > 0 ? (
                  <div className="space-y-2">
                    {friendsList.map(friend => (
                      <div key={friend.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
                        <div className="flex items-center gap-3">
                          <img 
                            src={friend.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${friend.id}`} 
                            alt={friend.name} 
                            className="w-10 h-10 rounded-full object-cover" 
                          />
                          <div>
                            <p className="text-sm font-bold">{friend.name}</p>
                            <p className="text-xs text-gray-500">{friend.status === 'online' ? 'En ligne' : 'Hors ligne'}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <button onClick={() => callUser(friend.id, false)} className="p-2 text-gray-400 hover:text-blue-500 hover:bg-blue-50 rounded-full transition-colors" title="Appel vocal">
                            <Phone className="w-4 h-4" />
                          </button>
                          <button onClick={() => callUser(friend.id, true)} className="p-2 text-gray-400 hover:text-blue-500 hover:bg-blue-50 rounded-full transition-colors" title="Appel vidéo">
                            <Video className="w-4 h-4" />
                          </button>
                          <button onClick={() => removeFriend(friend.id)} className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-full transition-colors" title="Retirer l'ami">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-10 text-gray-500">
                    <UserPlus className="w-10 h-10 mx-auto mb-2 opacity-20" />
                    <p>Vous n'avez pas encore d'amis.</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'admin' && isAdmin && (
            <AdminPanel />
          )}

          <div className="pt-4 border-t">
            <button 
              onClick={logout}
              className="w-full flex items-center gap-4 p-3 text-red-600 hover:bg-red-50 rounded-xl transition-colors font-bold"
            >
              <LogOut className="w-5 h-5" />
              Se déconnecter
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
