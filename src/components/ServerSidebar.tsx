import React, { useState, useEffect, useRef } from 'react';
import { useChat } from '../context/ChatContext';
import { Plus, Compass, MessageSquare, LayoutGrid, Sparkles, Trash2, Settings, Bell, Shield, Info, BadgeCheck, Gem } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';
import { Server, ServerPermission } from '../lib/mock-data';
import { useAuth } from '../context/AuthContext';

interface ContextMenuProps {
  x: number;
  y: number;
  onClose: () => void;
  onDelete: () => void;
  onSettings: () => void;
  serverName: string;
  canManage: boolean;
  canDelete: boolean;
}

const ContextMenu: React.FC<ContextMenuProps> = ({ x, y, onClose, onDelete, onSettings, serverName, canManage, canDelete }) => {
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        onClose();
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [onClose]);

  return (
    <motion.div
      ref={menuRef}
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      style={{ top: y, left: x }}
      className="fixed z-[200] w-48 bg-[#111214] rounded-md shadow-xl p-1 border border-white/5"
    >
      <div className="px-2 py-1.5 text-[11px] font-bold text-[#949BA4] uppercase truncate">
        {serverName}
      </div>
      <div className="h-[1px] bg-white/5 my-1 mx-1" />
      {canManage && (
        <button
          onClick={(e) => { e.stopPropagation(); onSettings(); onClose(); }}
          className="w-full flex items-center justify-between px-2 py-1.5 text-sm text-[#B5BAC1] hover:bg-[#5865F2] hover:text-white rounded transition-colors"
        >
          <span>Paramètres</span>
          <Settings className="w-4 h-4" />
        </button>
      )}
      <button
        onClick={(e) => { e.stopPropagation(); onClose(); }}
        className="w-full flex items-center justify-between px-2 py-1.5 text-sm text-[#B5BAC1] hover:bg-[#5865F2] hover:text-white rounded transition-colors"
      >
        <span>Notifications</span>
        <Bell className="w-4 h-4" />
      </button>
      <div className="h-[1px] bg-white/5 my-1 mx-1" />
      {canDelete && (
        <button
          onClick={(e) => { e.stopPropagation(); onDelete(); onClose(); }}
          className="w-full flex items-center justify-between px-2 py-1.5 text-sm text-[#F23F42] hover:bg-[#F23F42] hover:text-white rounded transition-colors"
        >
          <span>Supprimer le serveur</span>
          <Trash2 className="w-4 h-4" />
        </button>
      )}
    </motion.div>
  );
};

interface TooltipProps {
  text: string;
  isVisible: boolean;
}

const Tooltip: React.FC<TooltipProps & { server?: Server }> = ({ text, isVisible, server }) => (
  <AnimatePresence>
    {isVisible && (
      <motion.div
        initial={{ opacity: 0, x: 10, scale: 0.8 }}
        animate={{ opacity: 1, x: 0, scale: 1 }}
        exit={{ opacity: 0, x: 10, scale: 0.8 }}
        className="hidden md:block absolute left-16 top-1/2 -translate-y-1/2 z-[150] px-3 py-2 bg-[#111214] text-white rounded-lg shadow-2xl whitespace-nowrap pointer-events-none border border-white/10 min-w-[120px]"
      >
        <div className="absolute left-[-4px] top-1/2 -translate-y-1/2 w-2 h-2 bg-[#111214] rotate-45 border-l border-b border-white/10" />
        <div className="flex flex-col gap-1">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-sm">{text}</span>
                      {server?.isOfficial && (
                        <BadgeCheck className="w-3 h-3 text-blue-400" />
                      )}
                      {server?.settings?.discoverable && (
                        <Shield className="w-3 h-3 text-[#23A559]" />
                      )}
                    </div>
          {server && (
            <div className="flex flex-col gap-0.5">
              <div className="text-[10px] text-[#949BA4] uppercase font-bold">
                {server.members.length} membres
              </div>
              {server.description && (
                <div className="text-[10px] text-[#B5BAC1] italic max-w-[150px] truncate">
                  {server.description}
                </div>
              )}
            </div>
          )}
        </div>
      </motion.div>
    )}
  </AnimatePresence>
);

interface ServerSidebarProps {
  onOpenAppLauncher?: () => void;
  onOpenCreateServer?: () => void;
  onOpenBotMarket?: () => void;
  onOpenNews?: () => void;
  onOpenShop?: () => void;
}

export const ServerSidebar: React.FC<ServerSidebarProps> = ({ 
  onOpenAppLauncher,
  onOpenCreateServer,
  onOpenBotMarket,
  onOpenNews,
  onOpenShop
}) => {
  const { servers, activeServerId, setActiveServerId, setActiveDiscussionId, setActiveChannelId, deleteServer, discussions, joinServer, hasPermission } = useChat();
  const { user } = useAuth();
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [contextMenu, setContextMenu] = useState<{ x: number, y: number, serverId: string, serverName: string } | null>(null);

  const handleContextMenu = (e: React.MouseEvent, serverId: string, serverName: string) => {
    e.preventDefault();
    setContextMenu({ x: e.clientX, y: e.clientY, serverId, serverName });
  };

  const handleDeleteServer = (serverId: string) => {
    if (window.confirm('Êtes-vous sûr de vouloir supprimer ce serveur ? Cette action est irréversible.')) {
      deleteServer(serverId);
      if (activeServerId === serverId) {
        setActiveServerId(null);
      }
    }
  };

  const handleJoinServer = async () => {
    const code = window.prompt("Entrez un code d'invitation :");
    if (code) {
      const success = await joinServer(code);
      if (success) {
        // Success handled by context and server_joined event
      } else {
        alert("Code d'invitation invalide ou expiré.");
      }
    }
  };

  // Check for unread messages in servers
  const hasUnreadInServer = (serverId: string) => {
    // This is a simplified check, in a real app we'd track unread per channel
    return false; // Placeholder
  };

  return (
    <div className="w-20 bg-[#0a0a1a] flex flex-col items-center py-6 gap-4 h-full overflow-y-auto no-scrollbar relative border-r border-white/5 shadow-2xl">
      {/* Home / DMs */}
      <div className="relative group">
        <div className={cn(
          "absolute -left-1 top-1/2 -translate-y-1/2 w-2 bg-white rounded-r-full transition-all duration-300",
          !activeServerId ? "h-10" : "h-2 scale-0 group-hover:scale-100"
        )} />
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onMouseEnter={() => setHoveredId('home')}
          onMouseLeave={() => setHoveredId(null)}
          onClick={() => {
            setActiveServerId(null);
            setActiveChannelId(null);
          }}
          className={cn(
            "w-14 h-14 flex items-center justify-center transition-all duration-300 relative border border-transparent shadow-2xl",
            !activeServerId 
              ? "bg-blue-600 rounded-2xl text-white border-blue-400/30 shadow-blue-600/20" 
              : "bg-white/5 rounded-3xl text-white/40 hover:text-white hover:bg-white/10 hover:border-white/10"
          )}
        >
          <MessageSquare className="w-7 h-7" />
          {discussions.some(d => d.unreadCount > 0) && (
            <div className="absolute -top-1 -right-1 w-6 h-6 bg-red-500 rounded-full border-[3px] border-[#0a0a1a] flex items-center justify-center text-[10px] font-black text-white shadow-lg">
              {discussions.reduce((acc, d) => acc + d.unreadCount, 0)}
            </div>
          )}
        </motion.button>
        <Tooltip text="Messages privés" isVisible={hoveredId === 'home'} />
      </div>

      <div className="w-10 h-[1px] bg-white/5 rounded-full mx-auto my-2" />

      {/* News Button */}
      <div className="relative group">
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onMouseEnter={() => setHoveredId('news')}
          onMouseLeave={() => setHoveredId(null)}
          onClick={() => onOpenNews?.()}
          className="w-14 h-14 bg-white/5 rounded-3xl flex items-center justify-center text-amber-400 transition-all duration-300 relative overflow-hidden border border-white/5 hover:bg-white/10 hover:border-white/10 shadow-2xl"
        >
          <Sparkles className="w-6 h-6" />
          <span className="absolute top-3 right-3 w-2 h-2 bg-white rounded-full animate-pulse shadow-[0_0_10px_rgba(255,255,255,0.8)]" />
        </motion.button>
        <Tooltip text="Nouveautés" isVisible={hoveredId === 'news'} />
      </div>

      {/* Servers */}
      {servers.map((server) => (
        <div key={server.id} className="relative group">
          <div className={cn(
            "absolute -left-1 top-1/2 -translate-y-1/2 w-2 bg-white rounded-r-full transition-all duration-300",
            activeServerId === server.id ? "h-10" : "h-2 scale-0 group-hover:scale-100"
          )} />
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onMouseEnter={() => setHoveredId(server.id)}
            onMouseLeave={() => setHoveredId(null)}
            onContextMenu={(e) => handleContextMenu(e, server.id, server.name)}
            onClick={() => {
              setActiveServerId(server.id);
              setActiveDiscussionId(null);
              const firstTextChannel = server.categories
                .flatMap(c => c.channels)
                .find(ch => ch.type === 'text');
              if (firstTextChannel) setActiveChannelId(firstTextChannel.id);
            }}
            className={cn(
              "w-14 h-14 flex items-center justify-center transition-all duration-300 overflow-hidden relative border shadow-2xl",
              activeServerId === server.id 
                ? "rounded-2xl border-white/20" 
                : "rounded-3xl bg-white/5 border-white/5 hover:border-white/10 hover:bg-white/10"
            )}
          >
            {server.icon && (server.icon.startsWith('http') || server.icon.startsWith('data:')) ? (
              <img src={server.icon} alt={server.name} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-white/5 text-white font-black text-xl uppercase tracking-tighter">
                {server.name[0]}
              </div>
            )}
            {server.isOfficial && (
              <div className="absolute top-1 right-1 w-5 h-5 bg-blue-500 rounded-full border-[3px] border-[#0a0a1a] flex items-center justify-center shadow-lg">
                <BadgeCheck className="w-2.5 h-2.5 text-white" />
              </div>
            )}
            {server.settings?.discoverable && (
              <div className="absolute bottom-1 right-1 w-5 h-5 bg-green-500 rounded-full border-[3px] border-[#0a0a1a] flex items-center justify-center shadow-lg">
                <Shield className="w-2.5 h-2.5 text-white" />
              </div>
            )}
          </motion.button>
          <Tooltip text={server.name} isVisible={hoveredId === server.id} server={server} />
        </div>
      ))}

      {/* Add Server */}
      <div className="relative group">
        <div className="absolute -left-1 top-1/2 -translate-y-1/2 w-2 bg-white rounded-r-full transition-all duration-300 h-2 scale-0 group-hover:scale-100" />
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onMouseEnter={() => setHoveredId('add')}
          onMouseLeave={() => setHoveredId(null)}
          onClick={() => onOpenCreateServer?.()}
          className="w-14 h-14 bg-white/5 rounded-3xl flex items-center justify-center text-green-500 transition-all duration-300 border border-white/5 hover:bg-white/10 hover:border-white/10 shadow-2xl"
        >
          <Plus className="w-8 h-8" />
        </motion.button>
        <Tooltip text="Ajouter un serveur" isVisible={hoveredId === 'add'} />
      </div>

      {/* Join Server */}
      <div className="relative group">
        <div className="absolute -left-1 top-1/2 -translate-y-1/2 w-2 bg-white rounded-r-full transition-all duration-300 h-2 scale-0 group-hover:scale-100" />
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onMouseEnter={() => setHoveredId('join')}
          onMouseLeave={() => setHoveredId(null)}
          onClick={handleJoinServer}
          className="w-14 h-14 bg-white/5 rounded-3xl flex items-center justify-center text-emerald-500 transition-all duration-300 border border-white/5 hover:bg-white/10 hover:border-white/10 shadow-2xl"
        >
          <Compass className="w-6 h-6 rotate-45" />
        </motion.button>
        <Tooltip text="Rejoindre un serveur" isVisible={hoveredId === 'join'} />
      </div>

      {/* Bot Market */}
      <div className="relative group">
        <div className="absolute -left-1 top-1/2 -translate-y-1/2 w-2 bg-white rounded-r-full transition-all duration-300 h-2 scale-0 group-hover:scale-100" />
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onMouseEnter={() => setHoveredId('bots')}
          onMouseLeave={() => setHoveredId(null)}
          onClick={() => onOpenBotMarket?.()}
          className="w-14 h-14 bg-white/5 rounded-3xl flex items-center justify-center text-blue-500 transition-all duration-300 border border-white/5 hover:bg-white/10 hover:border-white/10 shadow-2xl"
        >
          <Compass className="w-6 h-6" />
        </motion.button>
        <Tooltip text="Marché des bots" isVisible={hoveredId === 'bots'} />
      </div>

      {/* Diamond Shop */}
      <div className="relative group">
        <div className="absolute -left-1 top-1/2 -translate-y-1/2 w-2 bg-white rounded-r-full transition-all duration-300 h-2 scale-0 group-hover:scale-100" />
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onMouseEnter={() => setHoveredId('shop')}
          onMouseLeave={() => setHoveredId(null)}
          onClick={() => onOpenShop?.()}
          className="w-14 h-14 bg-white/5 rounded-3xl flex items-center justify-center text-blue-400 transition-all duration-300 border border-white/5 hover:bg-white/10 hover:border-white/10 shadow-2xl"
        >
          <Gem className="w-6 h-6" />
        </motion.button>
        <Tooltip text="Boutique des Diamants" isVisible={hoveredId === 'shop'} />
      </div>

      <div className="w-10 h-[1px] bg-white/5 rounded-full mx-auto my-2" />

      {/* App Launcher */}
      <div className="relative group">
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onMouseEnter={() => setHoveredId('apps')}
          onMouseLeave={() => setHoveredId(null)}
          onClick={() => onOpenAppLauncher?.()}
          className="w-14 h-14 bg-white/5 rounded-3xl flex items-center justify-center text-white/40 hover:text-white transition-all duration-300 border border-white/5 hover:bg-white/10 hover:border-white/10 shadow-2xl"
        >
          <LayoutGrid className="w-6 h-6" />
        </motion.button>
        <Tooltip text="Écosystème Fast" isVisible={hoveredId === 'apps'} />
      </div>

      <AnimatePresence>
        {contextMenu && (
          <ContextMenu
            x={contextMenu.x}
            y={contextMenu.y}
            serverName={contextMenu.serverName}
            onClose={() => setContextMenu(null)}
            onDelete={() => handleDeleteServer(contextMenu.serverId)}
            onSettings={() => {
              setActiveServerId(contextMenu.serverId);
              (window as any).openServerSettings?.();
            }}
            canManage={servers.find(s => s.id === contextMenu.serverId)?.ownerId === user?.id || hasPermission(contextMenu.serverId, ServerPermission.MANAGE_SERVER)}
            canDelete={servers.find(s => s.id === contextMenu.serverId)?.ownerId === user?.id}
          />
        )}
      </AnimatePresence>
    </div>
  );
};
