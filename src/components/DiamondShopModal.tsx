import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Gem, ShoppingBag, Sparkles, Zap, ShieldCheck, BadgeCheck, Star, Heart, Gift, Search, Filter, ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { cn } from '../lib/utils';

interface ShopItem {
  id: string;
  name: string;
  description: string;
  price: number;
  image: string;
  category: "Exclusivité" | "Badges" | "Effets" | "Abonnements";
  isNew?: boolean;
}

const SHOP_ITEMS: ShopItem[] = [
  {
    id: "nitro_3d",
    name: "Crédits Nitro : 3 jours",
    description: "Profitez de tous les avantages Nitro pendant 72 heures.",
    price: 1400,
    image: "https://api.dicebear.com/7.x/shapes/svg?seed=nitro&backgroundColor=5865f2",
    category: "Exclusivité",
    isNew: true
  },
  {
    id: "badge_neophyte",
    name: "Badge Néophyte des Orbs",
    description: "Un badge exclusif pour votre profil.",
    price: 120,
    image: "https://api.dicebear.com/7.x/shapes/svg?seed=badge&backgroundColor=eb459e",
    category: "Badges"
  },
  {
    id: "pack_whirlwind",
    name: "Pack tourbillon infini",
    description: "Un pack complet d'effets visuels pour vos messages.",
    price: 8900,
    image: "https://api.dicebear.com/7.x/shapes/svg?seed=pack&backgroundColor=7289da",
    category: "Exclusivité"
  },
  {
    id: "magic_mist",
    name: "Brouillard magique",
    description: "Effet de brume mystique pour votre avatar.",
    price: 3500,
    image: "https://api.dicebear.com/7.x/shapes/svg?seed=mist&backgroundColor=9b59b6",
    category: "Effets"
  },
  {
    id: "whirlwind_effect",
    name: "Tourbillon infini",
    description: "Animation de tourbillon pour vos appels vocaux.",
    price: 3500,
    image: "https://api.dicebear.com/7.x/shapes/svg?seed=whirl&backgroundColor=3498db",
    category: "Effets"
  },
  {
    id: "mystic_portal",
    name: "Portail mystique",
    description: "Un cadre d'avatar animé venu d'une autre dimension.",
    price: 3500,
    image: "https://api.dicebear.com/7.x/shapes/svg?seed=portal&backgroundColor=1abc9c",
    category: "Effets"
  }
];

interface DiamondShopModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const DiamondShopModal: React.FC<DiamondShopModalProps> = ({ isOpen, onClose }) => {
  const { user, updateUser } = useAuth();
  const [activeCategory, setActiveCategory] = useState<string>("Tous");
  const [searchQuery, setSearchQuery] = useState("");
  const [purchaseSuccess, setPurchaseSuccess] = useState<string | null>(null);

  const userDiamonds = user?.diamonds || 0;

  const categories = ["Tous", "Exclusivité", "Badges", "Effets", "Abonnements"];

  const filteredItems = SHOP_ITEMS.filter(item => {
    const matchesCategory = activeCategory === "Tous" || item.category === activeCategory;
    const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const handlePurchase = async (item: ShopItem) => {
    if (userDiamonds < item.price) {
      alert("Vous n'avez pas assez de diamants !");
      return;
    }

    try {
      await updateUser({
        diamonds: userDiamonds - item.price,
        badges: [...(user?.badges || []), item.name]
      });
      setPurchaseSuccess(item.name);
      setTimeout(() => setPurchaseSuccess(null), 3000);
    } catch (error) {
      console.error("Erreur lors de l'achat:", error);
    }
  };

  const addDiamonds = async () => {
    await updateUser({ diamonds: userDiamonds + 1000 });
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 md:p-8">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/80 backdrop-blur-md"
          />
          
          <motion.div
            initial={{ scale: 0.9, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0, y: 20 }}
            className="relative w-full max-w-6xl h-[85vh] bg-[#0f0f1a] rounded-[2.5rem] border border-white/10 shadow-2xl overflow-hidden flex flex-col font-sans"
          >
            {/* Header */}
            <div className="p-8 border-b border-white/5 flex flex-col md:flex-row md:items-center justify-between gap-6 bg-gradient-to-r from-blue-600/10 to-purple-600/10">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 bg-blue-600 rounded-2xl flex items-center justify-center shadow-lg shadow-blue-500/20">
                  <ShoppingBag className="w-7 h-7 text-white" />
                </div>
                <div>
                  <h2 className="text-3xl font-black text-white tracking-tighter uppercase italic">Boutique FastChat</h2>
                  <p className="text-white/40 text-sm font-bold tracking-tight">Gagnez 0.5💎 par message envoyé !</p>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <motion.div 
                  whileHover={{ scale: 1.05 }}
                  className="bg-white/5 border border-white/10 px-6 py-3 rounded-2xl flex items-center gap-3 shadow-xl"
                >
                  <Gem className="w-6 h-6 text-blue-400 animate-pulse" />
                  <span className="text-xl font-black text-white tracking-tighter">{userDiamonds}</span>
                </motion.div>
                
                <button
                  onClick={onClose}
                  className="w-12 h-12 bg-white/5 hover:bg-white/10 rounded-2xl flex items-center justify-center transition-all border border-white/10"
                >
                  <X className="w-6 h-6 text-white" />
                </button>
              </div>
            </div>

            {/* Filters & Search */}
            <div className="px-8 py-4 border-b border-white/5 flex flex-col md:flex-row items-center gap-6 bg-[#0f0f1a]/50">
              <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-2 md:pb-0 w-full md:w-auto">
                {categories.map(cat => (
                  <button
                    key={cat}
                    onClick={() => setActiveCategory(cat)}
                    className={cn(
                      "px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all whitespace-nowrap border",
                      activeCategory === cat 
                        ? "bg-blue-600 text-white border-blue-500 shadow-lg shadow-blue-500/20" 
                        : "bg-white/5 text-white/40 border-white/5 hover:bg-white/10"
                    )}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              <div className="relative flex-1 w-full">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/20" />
                <input
                  type="text"
                  placeholder="Rechercher un objet..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-12 pr-4 py-3 bg-white/5 border border-white/10 rounded-xl focus:outline-none focus:border-blue-500/50 transition-all text-sm font-bold text-white placeholder:text-white/10"
                />
              </div>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto p-8 custom-scrollbar">
              <AnimatePresence mode="wait">
                {purchaseSuccess && (
                  <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    className="mb-8 p-4 bg-green-500/10 border border-green-500/20 rounded-2xl flex items-center gap-4"
                  >
                    <div className="w-10 h-10 bg-green-500/20 rounded-xl flex items-center justify-center">
                      <BadgeCheck className="w-6 h-6 text-green-400" />
                    </div>
                    <div>
                      <p className="text-white font-black uppercase tracking-widest text-[10px]">Achat réussi !</p>
                      <p className="text-white/60 text-xs">Vous avez acquis : {purchaseSuccess}</p>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {filteredItems.map((item, index) => (
                  <motion.div
                    key={item.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                    className="group relative bg-white/5 border border-white/10 rounded-[2rem] overflow-hidden hover:border-blue-500/30 transition-all hover:shadow-2xl hover:shadow-blue-500/5"
                  >
                    {item.isNew && (
                      <div className="absolute top-4 left-4 z-10 px-3 py-1 bg-blue-600 text-white text-[8px] font-black uppercase tracking-widest rounded-full shadow-lg">
                        Nouveau
                      </div>
                    )}
                    
                    <div className="aspect-square relative overflow-hidden bg-gradient-to-br from-white/5 to-transparent">
                      <img 
                        src={item.image} 
                        alt={item.name} 
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                        referrerPolicy="no-referrer"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#0f0f1a] via-transparent to-transparent opacity-60" />
                      
                      <div className="absolute top-4 right-4">
                        <div className="px-3 py-1 bg-black/40 backdrop-blur-md rounded-full text-[8px] font-black text-white/60 uppercase tracking-widest border border-white/5">
                          {item.category}
                        </div>
                      </div>
                    </div>

                    <div className="p-6 space-y-4">
                      <div>
                        <h3 className="text-lg font-black text-white tracking-tighter leading-tight group-hover:text-blue-400 transition-colors">{item.name}</h3>
                        <p className="text-white/40 text-xs mt-1 line-clamp-2 font-medium">{item.description}</p>
                      </div>

                      <div className="flex items-center justify-between gap-4 pt-2">
                        <div className="flex items-center gap-2">
                          <Gem className="w-4 h-4 text-blue-400" />
                          <span className="text-lg font-black text-white tracking-tighter">{item.price}</span>
                        </div>
                        
                        <button
                          onClick={() => handlePurchase(item)}
                          disabled={userDiamonds < item.price}
                          className={cn(
                            "px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all flex items-center gap-2",
                            userDiamonds >= item.price
                              ? "bg-blue-600 text-white hover:bg-blue-500 shadow-lg shadow-blue-500/20"
                              : "bg-white/5 text-white/20 cursor-not-allowed"
                          )}
                        >
                          Acheter
                          <ArrowRight className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>

              {filteredItems.length === 0 && (
                <div className="h-64 flex flex-col items-center justify-center text-center space-y-4">
                  <div className="w-20 h-20 bg-white/5 rounded-3xl flex items-center justify-center border border-white/10">
                    <Search className="w-10 h-10 text-white/10" />
                  </div>
                  <p className="text-white/40 font-bold uppercase tracking-widest text-xs">Aucun objet trouvé</p>
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="p-6 border-t border-white/5 bg-black/20 flex items-center justify-center gap-8">
              <div className="flex items-center gap-2 text-[10px] font-black text-white/20 uppercase tracking-widest">
                <ShieldCheck className="w-4 h-4" />
                <span>Transactions sécurisées</span>
              </div>
              <div className="flex items-center gap-2 text-[10px] font-black text-white/20 uppercase tracking-widest">
                <Zap className="w-4 h-4" />
                <span>Livraison instantanée</span>
              </div>
              <div className="flex items-center gap-2 text-[10px] font-black text-white/20 uppercase tracking-widest">
                <Star className="w-4 h-4" />
                <span>Objets exclusifs</span>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
