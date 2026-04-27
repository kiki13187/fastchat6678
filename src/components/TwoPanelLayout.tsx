import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronLeft } from 'lucide-react';
import { cn } from '../lib/utils';

interface TwoPanelLayoutProps {
  sidebar: React.ReactNode;
  content: React.ReactNode;
  showDetail: boolean;
  onBack?: () => void;
  sidebarWidth?: string;
  className?: string;
}

/**
 * A responsive two-panel layout (Master-Detail).
 * On Desktop: Shows both panels side-by-side.
 * On Mobile: Shows either the sidebar or the content based on showDetail prop.
 */
export const TwoPanelLayout: React.FC<TwoPanelLayoutProps> = ({
  sidebar,
  content,
  showDetail,
  onBack,
  sidebarWidth = "w-80",
  className
}) => {
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  if (isMobile) {
    return (
      <div className={cn("relative h-full w-full overflow-hidden", className)}>
        <AnimatePresence initial={false} mode="wait">
          {!showDetail ? (
            <motion.div
              key="sidebar"
              initial={{ x: -20, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: -20, opacity: 0 }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="h-full w-full"
            >
              {sidebar}
            </motion.div>
          ) : (
            <motion.div
              key="content"
              initial={{ x: 20, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: 20, opacity: 0 }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="h-full w-full flex flex-col"
            >
              {onBack && (
                <div className="p-4 border-b border-white/5 bg-[#0a0a1a]/40 flex items-center gap-3">
                  <button 
                    onClick={onBack}
                    className="p-2 hover:bg-white/5 rounded-xl transition-colors"
                  >
                    <ChevronLeft className="w-5 h-5 text-white/60" />
                  </button>
                  <span className="font-bold text-sm uppercase tracking-widest text-white/40">Retour</span>
                </div>
              )}
              <div className="flex-1 overflow-hidden">
                {content}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
  }

  return (
    <div className={cn("flex h-full w-full overflow-hidden", className)}>
      <div className={cn("flex-shrink-0 border-r border-white/5", sidebarWidth)}>
        {sidebar}
      </div>
      <div className="flex-1 overflow-hidden">
        {content}
      </div>
    </div>
  );
};
