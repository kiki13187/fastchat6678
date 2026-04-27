import React, { useState } from 'react';
import { Sidebar } from '../components/Sidebar';
import { ChatWindow } from '../components/ChatWindow';
import { useChat } from '../context/ChatContext';
import { cn } from '../lib/utils';
import { SettingsModal } from '../components/SettingsModal';
import { ServerSidebar } from '../components/ServerSidebar';
import { ChannelSidebar } from '../components/ChannelSidebar';
import { AppLauncher } from '../components/AppLauncher';
import { CreateServerModal } from '../components/CreateServerModal';
import { BotMarketModal } from '../components/BotMarketModal';
import { NewsModal } from '../components/NewsModal';
import { DiamondShopModal } from '../components/DiamondShopModal';
import { ServerSettingsModal } from '../components/ServerSettingsModal';
import { CreateChannelModal } from '../components/CreateChannelModal';
import { AnimatePresence, motion } from 'motion/react';
import { MessageSquare, LayoutGrid, Sparkles, Settings } from 'lucide-react';

const ChatPage: React.FC = () => {
  const { 
    activeDiscussionId, 
    activeServerId, 
    activeChannelId, 
    setActiveServerId, 
    setActiveDiscussionId, 
    setActiveChannelId,
    servers 
  } = useChat();
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [showAppLauncher, setShowAppLauncher] = useState(false);
  const [showCreateServer, setShowCreateServer] = useState(false);
  const [showBotMarket, setShowBotMarket] = useState(false);
  const [showNews, setShowNews] = useState(false);
  const [showShop, setShowShop] = useState(false);
  const [showMobileServerDrawer, setShowMobileServerDrawer] = useState(false);
  const [showServerSettings, setShowServerSettings] = useState(false);
  const [createChannelData, setCreateChannelData] = useState<{ serverId: string, categoryId: string } | null>(null);

  // Expose modal handlers to window for mobile access from Sidebar
  React.useEffect(() => {
    (window as any).openCreateServer = () => setShowCreateServer(true);
    (window as any).openServerSettings = () => setShowServerSettings(true);
    (window as any).openCreateChannel = (serverId: string, categoryId: string) => setCreateChannelData({ serverId, categoryId });
    return () => {
      delete (window as any).openCreateServer;
      delete (window as any).openServerSettings;
      delete (window as any).openCreateChannel;
    };
  }, []);

  const activeServer = servers.find(s => s.id === activeServerId);

  return (
    <div className="flex flex-col md:flex-row h-screen w-full bg-[#0a0a1a] text-white overflow-hidden relative font-sans selection:bg-blue-500/30">
      {/* Premium Background Effects */}
      <div className="fixed inset-0 z-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-600/20 blur-[120px] rounded-full animate-pulse" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-indigo-600/20 blur-[120px] rounded-full animate-pulse" style={{ animationDelay: '1s' }} />
        <div className="absolute top-[20%] right-[10%] w-[30%] h-[30%] bg-purple-600/10 blur-[100px] rounded-full animate-pulse" style={{ animationDelay: '2s' }} />
        <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 mix-blend-overlay" />
      </div>

      <div className="flex flex-1 z-10 p-0 md:p-4 gap-0 md:gap-4 relative overflow-hidden">
        {/* Server Sidebar (Desktop) */}
        <div className="hidden md:block w-20 flex-shrink-0 z-20">
          <ServerSidebar 
            onOpenAppLauncher={() => setShowAppLauncher(true)}
            onOpenCreateServer={() => setShowCreateServer(true)}
            onOpenBotMarket={() => setShowBotMarket(true)}
            onOpenNews={() => setShowNews(true)}
            onOpenShop={() => setShowShop(true)}
          />
        </div>

        {/* Mobile Server Drawer */}
        <AnimatePresence>
          {showMobileServerDrawer && (
            <>
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setShowMobileServerDrawer(false)}
                className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100] md:hidden"
              />
              <motion.div 
                initial={{ x: '-100%' }}
                animate={{ x: 0 }}
                exit={{ x: '-100%' }}
                transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                className="fixed inset-y-0 left-0 w-20 bg-[#0a0a1a] z-[101] md:hidden border-r border-white/10"
              >
                <ServerSidebar 
                  onOpenAppLauncher={() => { setShowAppLauncher(true); setShowMobileServerDrawer(false); }}
                  onOpenCreateServer={() => { setShowCreateServer(true); setShowMobileServerDrawer(false); }}
                  onOpenBotMarket={() => { setShowBotMarket(true); setShowMobileServerDrawer(false); }}
                  onOpenNews={() => { setShowNews(true); setShowMobileServerDrawer(false); }}
                  onOpenShop={() => { setShowShop(true); setShowMobileServerDrawer(false); }}
                />
              </motion.div>
            </>
          )}
        </AnimatePresence>

        {/* Main Content Area */}
        <div className="flex flex-1 glass-card md:rounded-[2.5rem] overflow-hidden border-0 md:border border-white/5 shadow-2xl relative bg-[#0a0a1a]/60 backdrop-blur-3xl z-10">
          <div className={cn(
            "flex h-full transition-all duration-500 ease-out",
            "min-w-[200%] md:min-w-0 md:w-full",
            (activeDiscussionId || activeChannelId) ? "-translate-x-1/2 md:translate-x-0" : "translate-x-0"
          )}>
            {/* Sidebar (Discussions/Channels) */}
            <div className="w-1/2 md:w-80 flex-shrink-0 h-full border-r border-white/5 bg-[#0a0a1a]/40 overflow-hidden">
              {activeServerId ? (
                <ChannelSidebar />
              ) : (
                <Sidebar onOpenSettings={() => setIsSettingsOpen(true)} />
              )}
            </div>

            {/* Chat Window */}
            <div className="w-1/2 md:flex-1 flex-shrink-0 md:flex-shrink h-full overflow-hidden">
              {(activeDiscussionId || activeChannelId) ? (
                <ChatWindow 
                  onOpenAppLauncher={() => setShowAppLauncher(true)} 
                  onOpenShop={() => setShowShop(true)}
                />
              ) : (
                <div className="h-full flex flex-col items-center justify-center p-8 text-center space-y-8">
                  <div className="w-32 h-32 bg-white/5 rounded-[3rem] flex items-center justify-center border border-white/10 shadow-2xl animate-float relative group">
                    <div className="absolute inset-0 bg-blue-600/20 rounded-[3rem] blur-2xl group-hover:bg-blue-600/40 transition-all duration-500" />
                    <MessageSquare className="w-16 h-16 text-blue-400 relative z-10" />
                  </div>
                  <div className="space-y-3">
                    <h2 className="text-4xl font-black text-white uppercase tracking-tighter italic font-serif leading-tight">Sélectionnez une discussion</h2>
                    <p className="text-white/40 max-w-xs mx-auto font-bold tracking-tight text-sm">Choisissez un ami ou un salon pour commencer à discuter avec style.</p>
                  </div>
                  <button 
                    onClick={() => setShowAppLauncher(true)}
                    className="px-8 py-4 bg-white/5 hover:bg-white/10 text-white rounded-2xl border border-white/10 transition-all flex items-center gap-3 group shadow-xl hover:shadow-blue-500/10"
                  >
                    <LayoutGrid className="w-5 h-5 text-blue-400 group-hover:rotate-90 transition-transform duration-500" />
                    <span className="font-black uppercase tracking-widest text-[10px]">Ouvrir l'écosystème</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Bottom Navigation */}
      <div className="md:hidden h-20 pb-4 bg-[#0a0a1a]/80 backdrop-blur-2xl border-t border-white/5 flex items-center justify-around px-4 z-30 flex-shrink-0">
        <button 
          onClick={() => {
            setActiveDiscussionId(null);
            setActiveServerId(null);
            setActiveChannelId(null);
          }}
          className={cn(
            "flex flex-col items-center gap-1 transition-all",
            (!activeServerId && !activeDiscussionId) ? "text-blue-400" : "text-white/40"
          )}
        >
          <MessageSquare className="w-6 h-6" />
          <span className="text-[10px] font-bold uppercase tracking-widest">Messages</span>
        </button>
        <button 
          onClick={() => setShowMobileServerDrawer(true)}
          className={cn(
            "flex flex-col items-center gap-1 transition-all",
            activeServerId ? "text-blue-400" : "text-white/40"
          )}
        >
          <LayoutGrid className="w-6 h-6" />
          <span className="text-[10px] font-bold uppercase tracking-widest">Serveurs</span>
        </button>
        <button 
          onClick={() => setShowAppLauncher(true)}
          className="flex flex-col items-center gap-1 text-white/40"
        >
          <Sparkles className="w-6 h-6" />
          <span className="text-[10px] font-bold uppercase tracking-widest">IA</span>
        </button>
        <button 
          onClick={() => setIsSettingsOpen(true)}
          className="flex flex-col items-center gap-1 text-white/40"
        >
          <Settings className="w-6 h-6" />
          <span className="text-[10px] font-bold uppercase tracking-widest">Profil</span>
        </button>
      </div>

      <AnimatePresence>
        {isSettingsOpen && (
          <SettingsModal isOpen={isSettingsOpen} onClose={() => setIsSettingsOpen(false)} />
        )}
        {showAppLauncher && (
          <AppLauncher isOpen={showAppLauncher} onClose={() => setShowAppLauncher(false)} />
        )}
        {showCreateServer && (
          <CreateServerModal onClose={() => setShowCreateServer(false)} />
        )}
        {showBotMarket && (
          <BotMarketModal onClose={() => setShowBotMarket(false)} />
        )}
        {showNews && (
          <NewsModal onClose={() => setShowNews(false)} />
        )}
        {showShop && (
          <DiamondShopModal isOpen={showShop} onClose={() => setShowShop(false)} />
        )}
        {showServerSettings && activeServer && (
          <ServerSettingsModal 
            isOpen={showServerSettings}
            server={activeServer} 
            onClose={() => setShowServerSettings(false)} 
          />
        )}
        {createChannelData && (
          <CreateChannelModal
            serverId={createChannelData.serverId}
            categoryId={createChannelData.categoryId}
            onClose={() => setCreateChannelData(null)}
          />
        )}
      </AnimatePresence>
    </div>
  );
};

export default ChatPage;
