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
  Sparkles,
  Zap,
  X,
  Search,
  ExternalLink,
  Plus,
  ChevronRight
} from 'lucide-react';
import { cn } from '../lib/utils';
import { TwoPanelLayout } from './TwoPanelLayout';

interface EcosystemHubProps {
  isOpen: boolean;
  onClose: () => void;
  initialAppId?: string;
}

const APPS = [
  { 
    id: 'fastchat', 
    name: 'FastChat', 
    icon: <MessageSquare className="w-5 h-5" />, 
    color: 'bg-[#5865F2]', 
    description: 'Messagerie instantanée ultra-rapide',
    active: true,
    category: 'Communication'
  },
  { 
    id: 'fasttube', 
    name: 'FastTube', 
    icon: <Youtube className="w-5 h-5" />, 
    color: 'bg-[#FF0000]', 
    description: 'Vidéos & Streaming sans publicité',
    status: 'Bientôt',
    category: 'Divertissement'
  },
  { 
    id: 'fastmusic', 
    name: 'FastMusic', 
    icon: <Music className="w-5 h-5" />, 
    color: 'bg-[#1DB954]', 
    description: 'Musique illimitée en haute qualité',
    status: 'Bientôt',
    category: 'Divertissement'
  },
  { 
    id: 'fastgames', 
    name: 'FastGames', 
    icon: <Gamepad2 className="w-5 h-5" />, 
    color: 'bg-[#FFB000]', 
    description: 'Jeux multijoueurs instantanés',
    status: 'Bientôt',
    category: 'Jeux'
  },
  { 
    id: 'fastmail', 
    name: 'FastMail', 
    icon: <Mail className="w-5 h-5" />, 
    color: 'bg-[#4285F4]', 
    description: 'Email sécurisé et intelligent',
    status: 'Bientôt',
    category: 'Productivité'
  },
  { 
    id: 'fastcal', 
    name: 'FastCal', 
    icon: <Calendar className="w-5 h-5" />, 
    color: 'bg-[#34A853]', 
    description: 'Calendrier partagé pour équipes',
    status: 'Bientôt',
    category: 'Productivité'
  },
  { 
    id: 'fastmaps', 
    name: 'FastMaps', 
    icon: <Map className="w-5 h-5" />, 
    color: 'bg-[#FBBC05]', 
    description: 'Cartes & Navigation en temps réel',
    status: 'Bientôt',
    category: 'Utilitaires'
  },
  { 
    id: 'fastcloud', 
    name: 'FastCloud', 
    icon: <Cloud className="w-5 h-5" />, 
    color: 'bg-[#00A8FC]', 
    description: 'Stockage cloud chiffré',
    status: 'Bientôt',
    category: 'Utilitaires'
  },
  { 
    id: 'botstore', 
    name: 'Bot Store', 
    icon: <Sparkles className="w-5 h-5" />, 
    color: 'bg-[#EB459E]', 
    description: 'Découvrez des bots IA puissants',
    active: true,
    category: 'IA & Bots'
  },
];

export const EcosystemHub: React.FC<EcosystemHubProps> = ({ isOpen, onClose, initialAppId }) => {
  const [selectedAppId, setSelectedAppId] = useState<string | null>(initialAppId || null);
  const [searchQuery, setSearchQuery] = useState('');

  const filteredApps = APPS.filter(app => 
    app.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    app.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const selectedApp = APPS.find(a => a.id === selectedAppId);

  const sidebar = (
    <div className="h-full flex flex-col bg-[#0a0a1a]/40">
      <div className="p-6 border-b border-white/5">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 bg-blue-600/20 rounded-xl flex items-center justify-center border border-blue-500/20">
            <LayoutGrid className="w-5 h-5 text-blue-400" />
          </div>
          <div className="flex flex-col">
            <span className="font-black text-white text-sm uppercase tracking-tight italic font-serif">Fast Ecosystem</span>
            <span className="text-[10px] text-white/40 font-bold uppercase tracking-widest">Services Intégrés</span>
          </div>
        </div>

        <div className="relative group">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/20 group-focus-within:text-blue-400 transition-colors" />
          <input 
            type="text"
            placeholder="Rechercher un service..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-white/5 border border-white/5 rounded-xl py-2.5 pl-10 pr-4 text-sm focus:outline-none focus:border-blue-500/30 focus:bg-white/10 transition-all placeholder:text-white/20"
          />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-6 custom-scrollbar">
        {['Communication', 'Divertissement', 'Jeux', 'Productivité', 'Utilitaires', 'IA & Bots'].map(category => {
          const categoryApps = filteredApps.filter(a => a.category === category);
          if (categoryApps.length === 0) return null;

          return (
            <div key={category} className="space-y-2">
              <h3 className="text-[10px] font-black text-white/20 uppercase tracking-[0.2em] px-2">{category}</h3>
              <div className="space-y-1">
                {categoryApps.map(app => (
                  <button
                    key={app.id}
                    onClick={() => setSelectedAppId(app.id)}
                    className={cn(
                      "w-full flex items-center gap-3 p-2 rounded-xl transition-all group relative overflow-hidden",
                      selectedAppId === app.id 
                        ? "bg-white/10 border border-white/10 shadow-lg" 
                        : "hover:bg-white/5 border border-transparent"
                    )}
                  >
                    {selectedAppId === app.id && (
                      <motion.div 
                        layoutId="active-pill"
                        className="absolute left-0 top-2 bottom-2 w-1 bg-blue-500 rounded-full"
                      />
                    )}
                    <div className={cn(
                      "w-10 h-10 rounded-lg flex items-center justify-center text-white shadow-lg transition-transform group-hover:scale-110",
                      app.color
                    )}>
                      {app.icon}
                    </div>
                    <div className="flex-1 text-left min-w-0">
                      <p className={cn(
                        "text-sm font-bold truncate",
                        selectedAppId === app.id ? "text-white" : "text-white/60 group-hover:text-white"
                      )}>
                        {app.name}
                      </p>
                      <p className="text-[10px] text-white/30 truncate font-medium">{app.description}</p>
                    </div>
                    {app.status && (
                      <span className="text-[8px] font-black bg-white/5 text-white/40 px-2 py-0.5 rounded-full uppercase tracking-tighter">
                        {app.status}
                      </span>
                    )}
                    <ChevronRight className={cn(
                      "w-4 h-4 transition-all",
                      selectedAppId === app.id ? "text-blue-400 translate-x-0" : "text-white/10 -translate-x-2 opacity-0 group-hover:translate-x-0 group-hover:opacity-100"
                    )} />
                  </button>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      <div className="p-4 border-t border-white/5 space-y-3">
        <div className="p-4 rounded-2xl bg-gradient-to-br from-blue-600/10 to-purple-600/10 border border-white/5 relative overflow-hidden group">
          <div className="absolute inset-0 bg-blue-600/5 opacity-0 group-hover:opacity-100 transition-opacity" />
          <div className="flex items-center gap-3 mb-2">
            <div className="w-8 h-8 rounded-lg bg-blue-600/20 flex items-center justify-center">
              <Zap className="w-4 h-4 text-blue-400" />
            </div>
            <span className="text-xs font-black text-white uppercase tracking-widest italic">Fast Premium</span>
          </div>
          <p className="text-[10px] text-white/40 font-bold mb-3">Débloquez toutes les fonctionnalités et services exclusifs.</p>
          <button className="w-full py-2 bg-blue-600 hover:bg-blue-500 text-white text-[10px] font-black uppercase tracking-widest rounded-lg transition-all shadow-lg shadow-blue-600/20">
            En savoir plus
          </button>
        </div>
      </div>
    </div>
  );

  const content = (
    <div className="h-full flex flex-col bg-[#0a0a1a]/60 backdrop-blur-3xl">
      {selectedApp ? (
        <div className="flex-1 flex flex-col overflow-hidden">
          <div className="p-4 md:p-8 flex flex-col md:flex-row items-start justify-between border-b border-white/5 bg-white/5 gap-4 md:gap-0">
            <div className="flex flex-col md:flex-row items-center md:items-start gap-4 md:gap-6 w-full md:w-auto">
              <div className={cn(
                "w-20 h-20 md:w-24 md:h-24 rounded-2xl md:rounded-3xl flex items-center justify-center text-white shadow-2xl border border-white/10",
                selectedApp.color
              )}>
                <div className="scale-150 md:scale-[2]">
                  {selectedApp.icon}
                </div>
              </div>
              <div className="space-y-1 md:space-y-2 text-center md:text-left">
                <div className="flex flex-col md:flex-row items-center gap-2 md:gap-3">
                  <h2 className="text-2xl md:text-4xl font-black text-white uppercase tracking-tighter italic font-serif">{selectedApp.name}</h2>
                  {selectedApp.status && (
                    <span className="px-2 py-0.5 md:px-3 md:py-1 bg-blue-600/20 text-blue-400 text-[8px] md:text-[10px] font-black uppercase tracking-widest rounded-full border border-blue-400/20">
                      {selectedApp.status}
                    </span>
                  )}
                </div>
                <p className="text-sm md:text-lg text-white/60 font-medium max-w-xl">{selectedApp.description}</p>
                <div className="flex items-center justify-center md:justify-start gap-4 pt-1 md:pt-2">
                  <div className="flex items-center gap-2 text-[10px] md:text-xs font-bold text-white/40">
                    <LayoutGrid className="w-3 h-3 md:w-4 md:h-4" />
                    <span>{selectedApp.category}</span>
                  </div>
                  <div className="flex items-center gap-2 text-[10px] md:text-xs font-bold text-white/40">
                    <Zap className="w-3 h-3 md:w-4 md:h-4" />
                    <span>v1.0.0-beta</span>
                  </div>
                </div>
              </div>
            </div>
            <div className="flex flex-col gap-2 w-full md:w-auto">
              <button 
                onClick={() => {
                  if (selectedApp.id === 'fastchat') onClose();
                }}
                className={cn(
                  "w-full md:px-8 py-2.5 md:py-3 rounded-xl md:rounded-2xl font-black uppercase tracking-widest text-xs md:text-sm transition-all shadow-xl",
                  selectedApp.active 
                    ? "bg-blue-600 hover:bg-blue-500 text-white shadow-blue-600/20" 
                    : "bg-white/5 text-white/20 cursor-not-allowed"
                )}
              >
                {selectedApp.active ? "Lancer le service" : "Bientôt disponible"}
              </button>
              <button className="w-full md:px-8 py-2 md:py-3 bg-white/5 hover:bg-white/10 text-white/60 hover:text-white rounded-xl md:rounded-2xl font-black uppercase tracking-widest text-[9px] md:text-[10px] transition-all border border-white/5">
                Documentation
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-4 md:p-8 custom-scrollbar">
            {selectedApp.id === 'fastchat' ? (
              <div className="space-y-6 md:space-y-8">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6">
                  <div className="p-4 md:p-6 rounded-2xl md:rounded-3xl bg-blue-600/10 border border-blue-500/20">
                    <div className="text-2xl md:text-3xl font-black text-white mb-1">1.2M+</div>
                    <div className="text-[9px] md:text-[10px] font-bold text-blue-400 uppercase tracking-widest">Utilisateurs Actifs</div>
                  </div>
                  <div className="p-4 md:p-6 rounded-2xl md:rounded-3xl bg-purple-600/10 border border-purple-500/20">
                    <div className="text-2xl md:text-3xl font-black text-white mb-1">99.9%</div>
                    <div className="text-[9px] md:text-[10px] font-bold text-purple-400 uppercase tracking-widest">Uptime Serveur</div>
                  </div>
                  <div className="p-4 md:p-6 rounded-2xl md:rounded-3xl bg-green-600/10 border border-green-500/20">
                    <div className="text-2xl md:text-3xl font-black text-white mb-1">&lt; 50ms</div>
                    <div className="text-[9px] md:text-[10px] font-bold text-green-400 uppercase tracking-widest">Latence Moyenne</div>
                  </div>
                </div>

                <div className="space-y-3 md:space-y-4">
                  <h3 className="text-lg md:text-xl font-black text-white uppercase tracking-tight italic">Fonctionnalités Clés</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-4">
                    {[
                      "Salons textuels et vocaux haute fidélité",
                      "Partage de fichiers volumineux (jusqu'à 2Go)",
                      "Intégration native de l'IA générative",
                      "Personnalisation poussée de l'interface",
                      "Système de rôles et permissions granulaire",
                      "Support multi-plateforme instantané"
                    ].map((feat, i) => (
                      <div key={i} className="flex items-center gap-3 p-3 md:p-4 rounded-xl md:rounded-2xl bg-white/5 border border-white/5">
                        <div className="w-2 h-2 rounded-full bg-blue-500 shadow-[0_0_10px_rgba(59,130,246,0.5)]" />
                        <span className="text-xs md:text-sm text-white/80 font-medium">{feat}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ) : selectedApp.id === 'botstore' ? (
              <div className="space-y-6 md:space-y-8">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
                  {[
                    { name: 'FastAI Assistant', type: 'IA', desc: 'Assistant intelligent pour toutes vos questions.', color: 'from-blue-500 to-purple-500' },
                    { name: 'MusicBot Pro', type: 'Musique', desc: 'Diffusez de la musique de haute qualité dans vos salons.', color: 'from-green-500 to-emerald-500' },
                    { name: 'Moderator Prime', type: 'Sécurité', desc: 'Automatisez la modération de votre serveur.', color: 'from-red-500 to-orange-500' },
                    { name: 'GameMaster', type: 'Jeux', desc: 'Organisez des tournois et des mini-jeux.', color: 'from-yellow-500 to-amber-500' },
                    { name: 'Translator AI', type: 'Outil', desc: 'Traduisez vos messages en temps réel.', color: 'from-cyan-500 to-blue-500' },
                    { name: 'Stats Tracker', type: 'Analytique', desc: 'Analysez l\'activité de votre communauté.', color: 'from-pink-500 to-rose-500' }
                  ].map((bot, i) => (
                    <div key={i} className="p-4 md:p-6 rounded-2xl md:rounded-3xl bg-white/5 border border-white/5 hover:border-white/10 transition-all group cursor-pointer">
                      <div className={cn("w-12 h-12 md:w-16 md:h-16 rounded-xl md:rounded-2xl bg-gradient-to-br flex items-center justify-center mb-3 md:mb-4 shadow-lg group-hover:scale-110 transition-transform", bot.color)}>
                        <Sparkles className="w-6 h-6 md:w-8 md:h-8 text-white" />
                      </div>
                      <div className="flex items-center justify-between mb-1 md:mb-2">
                        <h4 className="text-base md:text-lg font-black text-white uppercase tracking-tight italic">{bot.name}</h4>
                        <span className="text-[7px] md:text-[8px] font-black bg-white/10 text-white/60 px-2 py-0.5 rounded-full uppercase tracking-widest">{bot.type}</span>
                      </div>
                      <p className="text-xs md:text-sm text-white/40 font-medium leading-relaxed mb-3 md:mb-4">{bot.desc}</p>
                      <button className="w-full py-2 bg-white/5 hover:bg-white/10 text-white text-[9px] md:text-[10px] font-black uppercase tracking-widest rounded-lg md:rounded-xl transition-all">
                        Ajouter au serveur
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
                {/* Feature Cards */}
                {[
                  { title: 'Performance', desc: 'Optimisé pour une vitesse maximale et une latence minimale.', icon: <Zap className="w-4 h-4 md:w-5 md:h-5 text-yellow-400" /> },
                  { title: 'Sécurité', desc: 'Chiffrement de bout en bout et protection des données personnelles.', icon: <Sparkles className="w-4 h-4 md:w-5 md:h-5 text-purple-400" /> },
                  { title: 'Intégration', desc: 'Connectez vos outils préférés en un seul clic.', icon: <ExternalLink className="w-4 h-4 md:w-5 md:h-5 text-blue-400" /> }
                ].map((feature, i) => (
                  <div key={i} className="p-4 md:p-6 rounded-2xl md:rounded-3xl bg-white/5 border border-white/5 hover:border-white/10 transition-all group">
                    <div className="w-10 h-10 md:w-12 md:h-12 rounded-xl md:rounded-2xl bg-white/5 flex items-center justify-center mb-3 md:mb-4 group-hover:scale-110 transition-transform">
                      {feature.icon}
                    </div>
                    <h4 className="text-base md:text-lg font-black text-white uppercase tracking-tight italic mb-1 md:mb-2">{feature.title}</h4>
                    <p className="text-xs md:text-sm text-white/40 font-medium leading-relaxed">{feature.desc}</p>
                  </div>
                ))}
              </div>
            )}

            <div className="mt-8 md:mt-12 p-6 md:p-8 rounded-[2rem] md:rounded-[2.5rem] bg-white/5 border border-white/5 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-48 md:w-64 h-48 md:h-64 bg-blue-600/10 blur-[80px] md:blur-[100px] rounded-full" />
              <div className="relative z-10 space-y-4 md:space-y-6">
                <h3 className="text-xl md:text-2xl font-black text-white uppercase tracking-tighter italic font-serif">À propos de {selectedApp.name}</h3>
                <p className="text-sm md:text-base text-white/60 leading-relaxed max-w-3xl font-medium">
                  {selectedApp.name} fait partie de l'écosystème Fast, conçu pour offrir une expérience utilisateur fluide et cohérente à travers tous vos services numériques. 
                  Que vous soyez sur mobile ou sur PC, nos applications s'adaptent automatiquement pour vous offrir le meilleur confort d'utilisation.
                </p>
                <div className="flex flex-wrap gap-2 md:gap-3">
                  {['Responsive', 'Cloud Sync', 'Multi-device', 'Fast API'].map(tag => (
                    <span key={tag} className="px-3 py-1 md:px-4 md:py-1.5 bg-white/5 rounded-full text-[8px] md:text-[10px] font-black text-white/40 uppercase tracking-widest border border-white/5">
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="flex-1 flex flex-col items-center justify-center p-6 md:p-8 text-center space-y-6 md:space-y-8">
          <div className="w-24 h-24 md:w-32 md:h-32 bg-white/5 rounded-[2.5rem] md:rounded-[3rem] flex items-center justify-center border border-white/10 shadow-2xl animate-float relative group">
            <div className="absolute inset-0 bg-blue-600/20 rounded-[2.5rem] md:rounded-[3rem] blur-xl md:blur-2xl group-hover:bg-blue-600/40 transition-all duration-500" />
            <LayoutGrid className="w-12 h-12 md:w-16 md:h-16 text-blue-400 relative z-10" />
          </div>
          <div className="space-y-2 md:space-y-3">
            <h2 className="text-2xl md:text-4xl font-black text-white uppercase tracking-tighter italic font-serif leading-tight">Bienvenue dans l'écosystème</h2>
            <p className="text-white/40 max-w-xs mx-auto font-bold tracking-tight text-xs md:text-sm">Explorez nos services intégrés conçus pour simplifier votre vie numérique.</p>
          </div>
          <div className="flex items-center gap-3 md:gap-4">
            <div className="flex -space-x-2 md:-space-x-3">
              {APPS.slice(0, 5).map((app, i) => (
                <div key={app.id} className={cn("w-8 h-8 md:w-10 md:h-10 rounded-full border-2 border-[#0a0a1a] flex items-center justify-center text-white shadow-xl", app.color)}>
                  <div className="scale-50 md:scale-75">
                    {app.icon}
                  </div>
                </div>
              ))}
            </div>
            <span className="text-[10px] md:text-xs font-bold text-white/20 uppercase tracking-widest">+ {APPS.length - 5} services</span>
          </div>
        </div>
      )}
    </div>
  );

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[500] flex items-center justify-center p-0 md:p-8">
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/80 backdrop-blur-xl"
          />
          
          <motion.div 
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="relative w-full h-full max-w-7xl glass-card md:rounded-[3rem] overflow-hidden border border-white/10 shadow-2xl flex flex-col bg-[#0a0a1a]/40"
          >
            {/* Header */}
            <div className="h-16 flex-shrink-0 flex items-center justify-between px-6 border-b border-white/5 bg-white/5 z-20">
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-red-500" />
                  <div className="w-2 h-2 rounded-full bg-yellow-500" />
                  <div className="w-2 h-2 rounded-full bg-green-500" />
                </div>
                <div className="h-4 w-[1px] bg-white/10 mx-2" />
                <span className="text-[10px] font-black text-white/40 uppercase tracking-[0.3em]">Ecosystem Hub v1.0</span>
              </div>
              <button 
                onClick={onClose}
                className="p-2 hover:bg-white/10 rounded-xl transition-all group"
              >
                <X className="w-5 h-5 text-white/40 group-hover:text-white group-hover:rotate-90 transition-all duration-500" />
              </button>
            </div>

            {/* Main Layout */}
            <div className="flex-1 overflow-hidden">
              <TwoPanelLayout 
                sidebar={sidebar}
                content={content}
                showDetail={!!selectedAppId}
                onBack={() => setSelectedAppId(null)}
                sidebarWidth="w-full md:w-[320px]"
              />
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
