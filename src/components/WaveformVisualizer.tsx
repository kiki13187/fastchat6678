import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';

interface WaveformVisualizerProps {
  audioUrl: string;
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  onSeek?: (time: number) => void;
  color?: string;
  progressColor?: string;
  barCount?: number;
}

export const WaveformVisualizer: React.FC<WaveformVisualizerProps> = ({
  audioUrl,
  isPlaying,
  currentTime,
  duration,
  onSeek,
  color = 'rgba(255, 255, 255, 0.1)',
  progressColor = '#3b82f6',
  barCount = 40
}) => {
  const [peaks, setPeaks] = useState<number[]>([]);
  
  // Generate stable peaks based on the audioUrl string as a seed
  useEffect(() => {
    const generatePeaks = () => {
      const seed = audioUrl.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
      const newPeaks = [];
      for (let i = 0; i < barCount; i++) {
        // Use a simple pseudo-random generator with the seed
        const x = Math.sin(seed + i) * 10000;
        const peak = (x - Math.floor(x)) * 0.8 + 0.2; // Between 0.2 and 1.0
        newPeaks.push(peak);
      }
      setPeaks(newPeaks);
    };
    
    generatePeaks();
  }, [audioUrl, barCount]);

  const progress = duration > 0 ? currentTime / duration : 0;

  return (
    <div className="flex items-center gap-[2px] h-8 flex-1 cursor-pointer group" onClick={(e) => {
      if (!onSeek) return;
      const rect = e.currentTarget.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const newProgress = x / rect.width;
      onSeek(newProgress * duration);
    }}>
      {peaks.map((peak, i) => {
        const barProgress = i / barCount;
        const isActive = barProgress <= progress;
        
        return (
          <motion.div
            key={i}
            initial={{ height: 4 }}
            animate={{ 
              height: peak * 24 + 4,
              backgroundColor: isActive ? progressColor : color
            }}
            className="w-[3px] rounded-full transition-colors duration-100"
            style={{
              boxShadow: isActive ? `0 0 8px ${progressColor}44` : 'none'
            }}
          />
        );
      })}
    </div>
  );
};
