import React from 'react';
import { cn } from '../lib/utils';

interface StatusIconProps {
  status: 'online' | 'offline' | 'away' | 'busy' | 'invisible';
  className?: string;
  size?: number;
}

export const StatusIcon: React.FC<StatusIconProps> = ({ status, className, size = 12 }) => {
  const getStatusColor = () => {
    switch (status) {
      case 'online': return 'bg-[#23A559]';
      case 'away': return 'bg-[#F0B232]';
      case 'busy': return 'bg-[#F23F43]';
      case 'offline':
      case 'invisible': return 'bg-[#80848E]';
      default: return 'bg-[#80848E]';
    }
  };

  return (
    <div 
      className={cn(
        "rounded-full border-2 border-[#2B2D31] relative flex items-center justify-center overflow-hidden",
        getStatusColor(),
        className
      )}
      style={{ width: size, height: size }}
    >
      {status === 'busy' && (
        <div className="w-[60%] h-[2px] bg-[#2B2D31] rounded-full" />
      )}
      {status === 'away' && (
        <div className="absolute -top-1 -left-1 w-full h-full bg-[#2B2D31] rounded-full" />
      )}
      {(status === 'offline' || status === 'invisible') && (
        <div className="w-[40%] h-[40%] bg-[#2B2D31] rounded-full" />
      )}
    </div>
  );
};
