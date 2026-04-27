import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Facebook, Twitter, Music, MessageSquare, Sparkles, ShieldCheck, Zap, Info } from 'lucide-react';
import { cn } from '../lib/utils';

const LOADING_MESSAGES = [
  "Chargement des serveurs...",
  "Préparation des salons vocaux...",
  "Synchronisation des messages...",
  "Récupération de vos amis...",
  "Nettoyage des canaux...",
  "Vérification des permissions...",
  "Mise à jour des emojis...",
  "Chargement de l'App Directory...",
  "Préparation du Soundboard...",
  "Initialisation de l'IA...",
];

const PRO_TIPS = [
  "Vous pouvez utiliser des emojis personnalisés dans n'importe quel salon.",
  "Le mode AMOLED est disponible dans les paramètres d'apparence.",
  "Double-cliquez sur un message pour y répondre rapidement.",
  "Utilisez /play pour diffuser de la musique YouTube en vocal.",
  "Les tickets de support sont traités en moins de 24h.",
  "Maintenez Shift + Entrée pour envoyer un message sans fermer l'input.",
  "Personnalisez votre bannière de profil dans les paramètres.",
];

const SOCIAL_LINKS = [
  { icon: Facebook, href: "https://facebook.com", label: "Facebook", color: "#1877F2" },
  { icon: Twitter, href: "https://twitter.com", label: "Twitter", color: "#1DA1F2" },
  { icon: Music, href: "https://tiktok.com", label: "TikTok", color: "#000000" },
];

export const LoadingScreen: React.FC = () => {
  return (
    <div className="fixed inset-0 z-[9999] bg-[#050505] flex flex-col items-center justify-center overflow-hidden font-sans">
      {/* Background Glow */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(0,102,255,0.05)_0%,transparent_70%)] pointer-events-none" />
      
      <div className="relative flex flex-col items-center z-10">
        {/* Logo Container */}
        <div className="relative mb-8">
          <div className="w-24 h-24 bg-[#111] rounded-[2rem] flex items-center justify-center border border-white/5 shadow-[0_0_40px_rgba(0,102,255,0.2)] relative overflow-hidden group">
            <div className="absolute inset-0 bg-gradient-to-br from-blue-500/10 to-transparent opacity-50" />
            <MessageSquare className="w-12 h-12 text-blue-500 relative z-10 drop-shadow-[0_0_10px_rgba(59,130,246,0.5)]" />
          </div>
          {/* Outer Glow */}
          <div className="absolute inset-0 bg-blue-500/20 blur-3xl -z-10 rounded-full scale-150 opacity-50" />
        </div>

        {/* Text Section */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-black text-white tracking-[0.1em] mb-2 uppercase">FASTCHAT</h1>
          <p className="text-blue-500 font-bold text-[10px] uppercase tracking-[0.3em] animate-pulse">
            Initialisation du système
          </p>
        </div>

        {/* Progress Bar */}
        <div className="w-48 h-1 bg-white/5 rounded-full overflow-hidden border border-white/5">
          <motion.div
            initial={{ width: "0%" }}
            animate={{ width: "100%" }}
            transition={{
              duration: 3,
              ease: "easeInOut",
              repeat: Infinity
            }}
            className="h-full bg-blue-500 shadow-[0_0_10px_rgba(59,130,246,0.8)]"
          />
        </div>
      </div>
    </div>
  );
};
