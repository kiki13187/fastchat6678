import React, { useEffect, useRef } from 'react';

interface VoiceWaveformProps {
  volume: number;
  isSpeaking: boolean;
  color?: string;
}

export const VoiceWaveform: React.FC<VoiceWaveformProps> = ({ volume, isSpeaking, color = '#23A559' }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const bars = 8;
  
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrame: number;

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      const barWidth = canvas.width / bars;
      const spacing = 2;
      const actualBarWidth = barWidth - spacing;
      
      for (let i = 0; i < bars; i++) {
        // Create a pseudo-random height based on volume and index
        const randomFactor = 0.5 + Math.random() * 0.5;
        const normalizedVolume = Math.min(volume / 50, 1);
        const height = isSpeaking ? (normalizedVolume * canvas.height * randomFactor) : 2;
        
        const x = i * barWidth + spacing / 2;
        const y = (canvas.height - height) / 2;
        
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.roundRect(x, y, actualBarWidth, height, 2);
        ctx.fill();
      }
      
      animationFrame = requestAnimationFrame(draw);
    };

    draw();

    return () => {
      cancelAnimationFrame(animationFrame);
    };
  }, [volume, isSpeaking, color]);

  return (
    <canvas 
      ref={canvasRef} 
      width={40} 
      height={20} 
      className="opacity-80"
    />
  );
};
