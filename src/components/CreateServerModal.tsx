import React, { useState } from 'react';
import { useChat } from '../context/ChatContext';
import { X, Plus, Users, Gamepad2, Music, GraduationCap, Users2, ArrowRight, Camera, Sparkles, Loader2, AlertCircle, CheckCircle2, ChevronRight, Globe } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';
import { GoogleGenAI } from "@google/genai";

interface CreateServerModalProps {
  onClose: () => void;
}

type Step = 'template' | 'customize' | 'ai' | 'join';

export const CreateServerModal: React.FC<CreateServerModalProps> = ({ onClose }) => {
  const { createServer, joinServer, servers } = useChat();
  
  const [step, setStep] = useState<Step>('template');
  const [serverName, setServerName] = useState('');
  const [serverIcon, setServerIcon] = useState(`https://api.dicebear.com/7.x/initials/svg?seed=${Math.random()}`);
  const [aiPrompt, setAiPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [inviteCode, setInviteCode] = useState('');
  const [isJoining, setIsJoining] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const [selectedTemplate, setSelectedTemplate] = useState<any>(null);

  const templates = [
    { 
      id: 'gaming', 
      name: 'Gaming', 
      icon: Gamepad2, 
      color: 'text-green-400', 
      bg: 'bg-green-400/10',
      description: 'Pour jouer avec tes amis et organiser des parties.',
      categories: [
        {
          name: 'GÉNÉRAL',
          channels: [
            { name: 'général', type: 'text' },
            { name: 'clips-et-images', type: 'text' }
          ]
        },
        {
          name: 'SALONS VOCAUX',
          channels: [
            { name: 'Lobby', type: 'voice' },
            { name: 'Gaming 1', type: 'voice' },
            { name: 'Gaming 2', type: 'voice' }
          ]
        }
      ]
    },
    { 
      id: 'school', 
      name: 'Groupe d\'études', 
      icon: GraduationCap, 
      color: 'text-blue-400', 
      bg: 'bg-blue-400/10',
      description: 'Pour réviser, partager des notes et travailler ensemble.',
      categories: [
        {
          name: 'INFORMATIONS',
          channels: [
            { name: 'annonces', type: 'text' },
            { name: 'ressources', type: 'text' }
          ]
        },
        {
          name: 'GÉNÉRAL',
          channels: [
            { name: 'général', type: 'text' },
            { name: 'aide-aux-devoirs', type: 'text' }
          ]
        },
        {
          name: 'SALONS VOCAUX',
          channels: [
            { name: 'Salle d\'étude', type: 'voice' },
            { name: 'Travail de groupe', type: 'voice' }
          ]
        }
      ]
    },
    { 
      id: 'friends', 
      name: 'Amis', 
      icon: Users2, 
      color: 'text-purple-400', 
      bg: 'bg-purple-400/10',
      description: 'Un espace privé pour discuter avec tes amis proches.',
      categories: [
        {
          name: 'GÉNÉRAL',
          channels: [
            { name: 'général', type: 'text' },
            { name: 'memes', type: 'text' }
          ]
        },
        {
          name: 'SALONS VOCAUX',
          channels: [
            { name: 'Général', type: 'voice' },
            { name: 'Jeux', type: 'voice' }
          ]
        }
      ]
    },
    { 
      id: 'community', 
      name: 'Communauté', 
      icon: Globe, 
      color: 'text-orange-400', 
      bg: 'bg-orange-400/10',
      description: 'Pour rassembler des personnes autour d\'une passion commune.',
      categories: [
        {
          name: 'ACCUEIL',
          channels: [
            { name: 'règles', type: 'text' },
            { name: 'annonces', type: 'text' },
            { name: 'bienvenue', type: 'text' }
          ]
        },
        {
          name: 'GÉNÉRAL',
          channels: [
            { name: 'général', type: 'text' },
            { name: 'hors-sujet', type: 'text' }
          ]
        },
        {
          name: 'SALONS VOCAUX',
          channels: [
            { name: 'Discussions', type: 'voice' },
            { name: 'Événements', type: 'voice' }
          ]
        }
      ]
    },
    { 
      id: 'music', 
      name: 'Musique', 
      icon: Music, 
      color: 'text-pink-400', 
      bg: 'bg-pink-400/10',
      description: 'Pour écouter de la musique et partager des découvertes.',
      categories: [
        {
          name: 'GÉNÉRAL',
          channels: [
            { name: 'général', type: 'text' },
            { name: 'partage-musique', type: 'text' },
            { name: 'commandes-bot', type: 'text' }
          ]
        },
        {
          name: 'SALONS VOCAUX',
          channels: [
            { name: 'Écoute', type: 'voice' },
            { name: 'Jam Session', type: 'voice' }
          ]
        }
      ]
    },
    { 
      id: 'tech', 
      name: 'Développement', 
      icon: Sparkles, 
      color: 'text-cyan-400', 
      bg: 'bg-cyan-400/10',
      description: 'Pour discuter de code, de projets et d\'entraide.',
      categories: [
        {
          name: 'GÉNÉRAL',
          channels: [
            { name: 'général', type: 'text' },
            { name: 'ressources', type: 'text' },
            { name: 'projets', type: 'text' }
          ]
        },
        {
          name: 'ENTRAIDE',
          channels: [
            { name: 'aide-code', type: 'text' },
            { name: 'revue-de-code', type: 'text' }
          ]
        },
        {
          name: 'SALONS VOCAUX',
          channels: [
            { name: 'Discussion', type: 'voice' },
            { name: 'Pair Programming', type: 'voice' }
          ]
        }
      ]
    },
  ];

  const generateIdsForCategories = (categories: any[]) => {
    if (!Array.isArray(categories)) return [];
    return categories.map(cat => ({
      ...cat,
      id: 'cat_' + Math.random().toString(36).substr(2, 9),
      channels: (Array.isArray(cat.channels) ? cat.channels : []).map((chan: any) => ({
        ...chan,
        id: 'chan_' + Math.random().toString(36).substr(2, 9)
      }))
    }));
  };

  const handleCreate = () => {
    if (!serverName.trim()) return;
    
    let categoriesToUse = undefined;
    if (selectedTemplate && selectedTemplate.categories) {
      categoriesToUse = generateIdsForCategories(selectedTemplate.categories);
    }
    
    createServer(serverName, serverIcon, categoriesToUse, selectedTemplate?.description);
    onClose();
  };

  const handleJoinServer = async () => {
    if (!inviteCode.trim() || isJoining) return;
    
    setIsJoining(true);
    setError(null);
    setSuccess(false);

    try {
      const result = await joinServer(inviteCode.trim());
      
      if (result === true) {
        setSuccess(true);
        setTimeout(() => onClose(), 1200);
      } else {
        setError("Ce code d'invitation est invalide ou expiré.");
      }
    } catch (err) {
      setError("Une erreur est survenue lors de la tentative de connexion.");
    } finally {
      setIsJoining(false);
    }
  };

  const handleCreateWithAI = async () => {
    if (!aiPrompt.trim()) return;
    setIsGenerating(true);
    setError(null);
    
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });

      const prompt = `Génère une structure de serveur Discord pour le thème suivant : "${aiPrompt}". 
      Réponds uniquement avec un objet JSON valide au format suivant :
      {
        "name": "Nom du serveur",
        "description": "Brève description",
        "categories": [
          {
            "name": "NOM DE CATÉGORIE",
            "channels": [
              { "name": "nom-du-salon", "type": "text" | "voice" }
            ]
          }
        ]
      }`;

      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: prompt
      });
      const text = response.text;
      
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const serverData = JSON.parse(jsonMatch[0]);
        const categoriesWithIds = generateIdsForCategories(serverData.categories || []);
        createServer(serverData.name, serverIcon, categoriesWithIds, serverData.description);
        onClose();
      } else {
        throw new Error("Format de réponse invalide");
      }
    } catch (err) {
      console.error(err);
      setError("Désolé, l'IA n'a pas pu générer le serveur. Réessaie avec un prompt plus simple.");
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] bg-black/60 backdrop-blur-md flex items-center justify-center p-4">
      <motion.div 
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="bg-[#313338] rounded-2xl w-full max-w-md shadow-2xl overflow-hidden flex flex-col relative border border-white/5"
      >
        <button onClick={onClose} className="absolute top-4 right-4 z-10 p-2 text-[#B5BAC1] hover:text-white transition-all">
          <X className="w-5 h-5" />
        </button>

        <AnimatePresence mode="wait">
          {step === 'template' && (
            <motion.div 
              key="template" 
              initial={{ opacity: 0, x: -20 }} 
              animate={{ opacity: 1, x: 0 }} 
              exit={{ opacity: 0, x: 20 }}
              className="p-8"
            >
              <div className="text-center mb-8">
                <h2 className="text-2xl font-black text-white mb-2 uppercase italic">Créer ton serveur</h2>
                <p className="text-sm text-[#B5BAC1]">Ton serveur est l'endroit où toi et tes amis vous retrouvez.</p>
              </div>

              <div className="space-y-3">
                <button 
                  onClick={() => {
                    setServerName('');
                    setSelectedTemplate(null);
                    setStep('customize');
                  }}
                  className="w-full p-4 bg-[#2B2D31] hover:bg-[#35373C] rounded-xl border border-white/5 flex items-center justify-between group transition-all"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 bg-blue-500/10 rounded-xl flex items-center justify-center">
                      <Plus className="w-6 h-6 text-blue-400" />
                    </div>
                    <span className="font-bold text-white uppercase tracking-tight text-sm italic">Créer le mien</span>
                  </div>
                  <ChevronRight className="w-5 h-5 text-[#B5BAC1] group-hover:translate-x-1 transition-transform" />
                </button>

                <button 
                  onClick={() => setStep('ai')}
                  className="w-full p-4 bg-gradient-to-r from-purple-600/10 to-blue-600/10 hover:from-purple-600/20 hover:to-blue-600/20 rounded-xl border border-purple-500/20 flex items-center justify-between group transition-all"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 bg-purple-500/20 rounded-xl flex items-center justify-center">
                      <Sparkles className="w-6 h-6 text-purple-400" />
                    </div>
                    <span className="font-bold text-white uppercase tracking-tight text-sm italic">Générer par IA</span>
                  </div>
                  <ChevronRight className="w-5 h-5 text-purple-400 group-hover:translate-x-1 transition-transform" />
                </button>

                <div className="py-4">
                  <h3 className="text-[10px] font-black text-[#B5BAC1] uppercase tracking-widest mb-3 ml-1">Ou utilise un modèle</h3>
                  <div className="grid grid-cols-1 gap-2">
                    {templates.map(t => (
                      <motion.button 
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        key={t.id}
                        onClick={() => {
                          setServerName(t.name);
                          setSelectedTemplate(t);
                          setStep('customize');
                        }}
                        className="w-full p-3 bg-[#2B2D31] hover:bg-[#35373C] rounded-xl border border-white/5 flex items-center gap-4 transition-all"
                      >
                        <div className={cn("w-8 h-8 rounded-lg flex items-center justify-center", t.bg)}>
                          <t.icon className={cn("w-4 h-4", t.color)} />
                        </div>
                        <span className="font-bold text-white text-xs uppercase tracking-tight">{t.name}</span>
                      </motion.button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="mt-8 pt-6 border-t border-white/5 text-center">
                <h3 className="text-sm text-white font-bold mb-2 uppercase italic">Tu as déjà une invitation ?</h3>
                <button 
                  onClick={() => setStep('join')}
                  className="w-full py-3 bg-white/5 hover:bg-white/10 text-white font-black rounded-lg transition-all uppercase tracking-tighter text-xs"
                >
                  Rejoindre un serveur
                </button>
              </div>
            </motion.div>
          )}

          {step === 'customize' && (
            <motion.div 
              key="customize" 
              initial={{ opacity: 0, x: 20 }} 
              animate={{ opacity: 1, x: 0 }} 
              exit={{ opacity: 0, x: -20 }}
              className="p-8"
            >
              <div className="text-center mb-8">
                <h2 className="text-2xl font-black text-white mb-2 uppercase italic">Personnalise ton serveur</h2>
                <p className="text-sm text-[#B5BAC1]">Donne une personnalité à ton nouvel espace.</p>
              </div>

              <div className="flex flex-col items-center gap-6">
                <div className="relative group cursor-pointer">
                  <div className="w-24 h-24 bg-[#2B2D31] rounded-[2rem] flex items-center justify-center border-2 border-dashed border-white/10 group-hover:border-blue-500/50 transition-all overflow-hidden">
                    {serverIcon ? (
                      <img src={serverIcon} alt="Icon" className="w-full h-full object-cover" />
                    ) : (
                      <Camera className="w-8 h-8 text-[#B5BAC1]" />
                    )}
                  </div>
                  <div className="absolute -top-1 -right-1 w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center border-4 border-[#313338] shadow-lg">
                    <Plus className="w-4 h-4 text-white" />
                  </div>
                </div>

                <div className="w-full space-y-4">
                  <div>
                    <label className="text-[11px] font-black text-[#B5BAC1] uppercase tracking-widest mb-2 block">Nom du serveur</label>
                    <input 
                      autoFocus
                      value={serverName}
                      onChange={(e) => setServerName(e.target.value)}
                      placeholder="Serveur de Super-Héros"
                      className="w-full bg-[#1E1F22] p-3 rounded-lg text-white outline-none border-2 border-transparent focus:border-blue-500 transition-all font-medium"
                    />
                  </div>
                </div>
              </div>

              <div className="mt-8 flex flex-col gap-3">
                <button 
                  disabled={!serverName.trim()}
                  onClick={handleCreate}
                  className="w-full py-3 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-black rounded-lg transition-all uppercase tracking-tighter"
                >
                  Créer le serveur
                </button>
                <button 
                  onClick={() => setStep('template')} 
                  className="text-sm text-[#B5BAC1] hover:text-white transition-colors py-2"
                >
                  Retour
                </button>
              </div>
            </motion.div>
          )}

          {step === 'ai' && (
            <motion.div 
              key="ai" 
              initial={{ opacity: 0, scale: 0.95 }} 
              animate={{ opacity: 1, scale: 1 }} 
              exit={{ opacity: 0, scale: 0.95 }}
              className="p-8"
            >
              <div className="text-center mb-8">
                <div className="w-16 h-16 bg-purple-500/20 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-purple-500/30">
                  <Sparkles className="w-8 h-8 text-purple-400" />
                </div>
                <h2 className="text-2xl font-black text-white mb-2 uppercase italic">Génération par IA</h2>
                <p className="text-sm text-[#B5BAC1]">Décris ton serveur idéal et l'IA s'occupe du reste.</p>
              </div>

              <div className="space-y-4">
                <textarea 
                  autoFocus
                  value={aiPrompt}
                  onChange={(e) => setAiPrompt(e.target.value)}
                  placeholder="Ex: Un serveur pour une guilde de joueurs de RPG médiéval avec des salons pour le commerce, les quêtes et les tavernes..."
                  className="w-full bg-[#1E1F22] p-4 rounded-xl text-white outline-none border-2 border-transparent focus:border-purple-500 transition-all font-medium h-32 resize-none text-sm leading-relaxed"
                />
                
                {error && (
                  <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-lg flex items-center gap-2 text-red-400 text-xs font-bold">
                    <AlertCircle size={14} />
                    {error}
                  </div>
                )}
              </div>

              <div className="mt-8 flex flex-col gap-3">
                <button 
                  disabled={!aiPrompt.trim() || isGenerating}
                  onClick={handleCreateWithAI}
                  className="w-full py-3 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-500 hover:to-blue-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-black rounded-lg transition-all flex items-center justify-center gap-2 uppercase tracking-tighter"
                >
                  {isGenerating ? <Loader2 className="w-5 h-5 animate-spin" /> : "Générer le serveur"}
                </button>
                <button 
                  onClick={() => setStep('template')} 
                  disabled={isGenerating}
                  className="text-sm text-[#B5BAC1] hover:text-white transition-colors py-2"
                >
                  Retour
                </button>
              </div>
            </motion.div>
          )}

          {step === 'join' && (
            <motion.div 
              key="join" 
              initial={{ opacity: 0, y: 10 }} 
              animate={{ opacity: 1, y: 0 }} 
              exit={{ opacity: 0, y: -10 }} 
              className="p-8"
            >
              <div className="text-center mb-8">
                <h2 className="text-2xl font-black text-white mb-2 uppercase italic">Rejoindre un serveur</h2>
                <p className="text-sm text-[#B5BAC1]">Saisis une invitation pour rejoindre tes amis.</p>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="text-[11px] font-black text-[#B5BAC1] uppercase tracking-widest mb-2 block">
                    Code d'invitation
                  </label>
                  
                  <motion.div
                    animate={error ? { x: [-10, 10, -10, 10, 0] } : {}}
                    transition={{ duration: 0.4 }}
                  >
                    <input 
                      autoFocus
                      value={inviteCode}
                      onChange={(e) => {
                        setInviteCode(e.target.value);
                        if(error) setError(null);
                      }}
                      onKeyDown={(e) => e.key === 'Enter' && handleJoinServer()}
                      placeholder="h6px7kz"
                      className={cn(
                        "w-full bg-[#1E1F22] p-3 rounded-lg text-white outline-none border-2 transition-all font-medium",
                        error ? "border-red-500/50" : "border-transparent focus:border-[#5865f2]",
                        success ? "border-green-500/50" : ""
                      )}
                    />
                  </motion.div>

                  <AnimatePresence>
                    {error && (
                      <motion.p 
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        className="mt-2 text-red-400 text-xs flex items-center gap-1 font-bold"
                      >
                        <AlertCircle size={14} /> {error}
                      </motion.p>
                    )}
                    {success && (
                      <motion.p 
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        className="mt-2 text-green-400 text-xs flex items-center gap-1 font-bold"
                      >
                        <CheckCircle2 size={14} /> Invitation acceptée ! Redirection...
                      </motion.p>
                    )}
                  </AnimatePresence>
                </div>

                <div className="bg-[#2B2D31] p-4 rounded-xl">
                  <h4 className="text-[10px] font-black text-white/30 uppercase tracking-widest mb-2">Instructions</h4>
                  <p className="text-xs text-[#B5BAC1] leading-relaxed italic">
                    Les invitations ressemblent généralement à des codes courts comme <span className="text-white not-italic font-mono bg-black/20 px-1 rounded">h6px7kz</span>.
                  </p>
                </div>
              </div>

              <div className="mt-8 flex flex-col gap-3">
                <button 
                  disabled={!inviteCode.trim() || isJoining || success}
                  onClick={handleJoinServer}
                  className={cn(
                    "w-full py-3 text-white font-black rounded-lg transition-all flex items-center justify-center gap-2 uppercase tracking-tighter",
                    success ? "bg-[#23A559]" : "bg-[#5865F2] hover:bg-[#4752C4] active:scale-[0.98]",
                    "disabled:opacity-50 disabled:cursor-not-allowed"
                  )}
                >
                  {isJoining ? <Loader2 className="w-5 h-5 animate-spin" /> : "Rejoindre"}
                </button>
                
                <button 
                  onClick={() => setStep('template')} 
                  disabled={isJoining || success}
                  className="text-sm text-[#B5BAC1] hover:text-white transition-colors py-2"
                >
                  Retour
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
};
