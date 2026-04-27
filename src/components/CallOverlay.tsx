import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Phone, PhoneOff, Mic, MicOff, User, Monitor, MonitorOff, Video, VideoOff, Maximize2, Minimize2, Volume2, VolumeX, Users, Share2 } from 'lucide-react';
import { useCall } from '../context/CallContext';
import { useChat } from '../context/ChatContext';

export const CallOverlay: React.FC = () => {
  const { 
    call, 
    callAccepted, 
    callEnded, 
    answerCall, 
    leaveCall, 
    receivingCall, 
    caller,
    name: myName,
    startScreenShare,
    stopScreenShare,
    isScreenSharing,
    remoteStream,
    stream: localStream,
    myVideo,
    isVideoCall,
    isCalling,
    callTo,
    isDeafened,
    setIsDeafened,
    audioSettings
  } = useCall();
  const { users } = useChat();

  const [isMuted, setIsMuted] = React.useState(false);
  const [isVideoOff, setIsVideoOff] = React.useState(false);
  const [isMaximized, setIsMaximized] = React.useState(false);
  const [latency, setLatency] = React.useState(76);
  const remoteVideoRef = React.useRef<HTMLVideoElement>(null);
  const localVideoRef = React.useRef<HTMLVideoElement>(null);

  React.useEffect(() => {
    const interval = setInterval(() => {
      setLatency(Math.floor(Math.random() * (85 - 65 + 1)) + 65);
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  React.useEffect(() => {
    if (remoteStream && remoteVideoRef.current) {
      remoteVideoRef.current.srcObject = remoteStream;
    }
  }, [remoteStream]);

  React.useEffect(() => {
    if (localStream && localVideoRef.current) {
      localVideoRef.current.srcObject = localStream;
    }
  }, [localStream]);

  React.useEffect(() => {
    if (localStream) {
      localStream.getAudioTracks().forEach(track => {
        track.enabled = !isMuted;
      });
    }
  }, [isMuted, localStream]);

  React.useEffect(() => {
    if (localStream) {
      localStream.getVideoTracks().forEach(track => {
        track.enabled = !isVideoOff;
      });
    }
  }, [isVideoOff, localStream]);

  React.useEffect(() => {
    if (remoteVideoRef.current) {
      remoteVideoRef.current.muted = isDeafened;
      remoteVideoRef.current.volume = isDeafened ? 0 : audioSettings.speakerLevel;
    }
  }, [isDeafened, audioSettings.speakerLevel, remoteVideoRef]);

  React.useEffect(() => {
    if (remoteVideoRef.current) {
      remoteVideoRef.current.muted = isDeafened;
      remoteVideoRef.current.volume = isDeafened ? 0 : audioSettings.speakerLevel;
    }
  }, [isDeafened, audioSettings.speakerLevel, remoteVideoRef]);

  React.useEffect(() => {
    let audioCtx: AudioContext | null = null;
    let interval: NodeJS.Timeout;

    if (!callAccepted && (receivingCall || isCalling)) {
      try {
        audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
        
        const playRing = () => {
          if (!audioCtx) return;
          const osc = audioCtx.createOscillator();
          const gainNode = audioCtx.createGain();
          
          // Telephone ring tone (UK style double ring)
          osc.type = 'sine';
          osc.frequency.setValueAtTime(400, audioCtx.currentTime);
          osc.frequency.setValueAtTime(450, audioCtx.currentTime + 0.1);
          
          gainNode.gain.setValueAtTime(0, audioCtx.currentTime);
          gainNode.gain.linearRampToValueAtTime(0.1, audioCtx.currentTime + 0.05);
          gainNode.gain.linearRampToValueAtTime(0, audioCtx.currentTime + 0.4);
          
          osc.connect(gainNode);
          gainNode.connect(audioCtx.destination);
          
          osc.start();
          osc.stop(audioCtx.currentTime + 0.4);

          // Second ring
          const osc2 = audioCtx.createOscillator();
          const gainNode2 = audioCtx.createGain();
          osc2.type = 'sine';
          osc2.frequency.setValueAtTime(400, audioCtx.currentTime + 0.6);
          osc2.frequency.setValueAtTime(450, audioCtx.currentTime + 0.7);
          
          gainNode2.gain.setValueAtTime(0, audioCtx.currentTime + 0.6);
          gainNode2.gain.linearRampToValueAtTime(0.1, audioCtx.currentTime + 0.65);
          gainNode2.gain.linearRampToValueAtTime(0, audioCtx.currentTime + 1.0);
          
          osc2.connect(gainNode2);
          gainNode2.connect(audioCtx.destination);
          
          osc2.start(audioCtx.currentTime + 0.6);
          osc2.stop(audioCtx.currentTime + 1.0);
        };

        playRing();
        interval = setInterval(playRing, 3000);
      } catch (e) {
        console.error("AudioContext not supported", e);
      }
    }

    return () => {
      if (interval) clearInterval(interval);
      if (audioCtx && audioCtx.state !== 'closed') {
        audioCtx.close().catch(console.error);
      }
    };
  }, [callAccepted, receivingCall, isCalling]);

  const targetUser = isCalling ? users.find(u => u.id === callTo) : null;
  const callerName = isCalling ? targetUser?.name : (call.name || "Inconnu");
  const avatarSeed = isCalling ? callTo : (caller || call.from);
  
  const isRinging = !callAccepted && (receivingCall || isCalling);
  const showOverlay = receivingCall || callAccepted || isCalling;

  React.useEffect(() => {
    if (receivingCall && !callAccepted) {
      if (Notification.permission === 'granted') {
        const notification = new Notification('Appel entrant', {
          body: `${callerName} vous appelle...`,
          icon: `https://api.dicebear.com/7.x/avataaars/svg?seed=${avatarSeed}`
        });
        
        notification.onclick = () => {
          window.focus();
          notification.close();
        };
      } else if (Notification.permission !== 'denied') {
        Notification.requestPermission();
      }
    }
  }, [receivingCall, callAccepted, callerName, avatarSeed]);

  React.useEffect(() => {
    if (receivingCall && !callAccepted) {
      if (Notification.permission === 'granted') {
        const notification = new Notification('Appel entrant', {
          body: `${callerName} vous appelle...`,
          icon: `https://api.dicebear.com/7.x/avataaars/svg?seed=${avatarSeed}`
        });
        
        notification.onclick = () => {
          window.focus();
          notification.close();
        };
      } else if (Notification.permission !== 'denied') {
        Notification.requestPermission();
      }
    }
  }, [receivingCall, callAccepted, callerName, avatarSeed]);

  return (
    <AnimatePresence>
      {showOverlay && (
        <>
          {isRinging && (
            <motion.div
              key="backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/80 backdrop-blur-sm z-[199]"
            />
          )}
          <motion.div
            key="modal"
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className={`fixed z-[200] ${
              isRinging 
                ? 'top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 sm:w-96' 
                : isMaximized
                  ? 'inset-0 w-full h-full rounded-none'
                  : `bottom-8 right-8 ${remoteStream ? 'w-[480px]' : 'w-80'} rounded-[2rem]`
            } bg-[#0B0C10] text-white shadow-2xl border border-white/5 overflow-hidden transition-all duration-500 flex flex-col`}
          >
            {isMaximized && callAccepted && (
              <div className="absolute top-0 left-0 right-0 p-6 flex justify-between items-center z-10 bg-gradient-to-b from-black/40 to-transparent">
                <div className="flex items-center gap-3">
                  <Volume2 className="w-5 h-5 text-gray-400" />
                  <span className="font-bold text-lg">{callerName}</span>
                </div>
                <div className="flex items-center gap-4">
                  <button className="flex items-center gap-2 px-4 py-2 hover:bg-white/10 rounded-lg transition-colors text-gray-400 hover:text-white">
                    <Users className="w-5 h-5" />
                    <span className="font-bold text-sm">Members</span>
                  </button>
                  <button 
                    onClick={() => setIsMaximized(false)}
                    className="p-2 hover:bg-white/10 rounded-lg transition-colors text-gray-400 hover:text-white"
                  >
                    <Minimize2 className="w-5 h-5" />
                  </button>
                </div>
              </div>
            )}

            {remoteStream && (
              <div className={`w-full bg-black relative ${isMaximized ? 'flex-1' : 'aspect-video'}`}>
                <video 
                  ref={remoteVideoRef} 
                  autoPlay 
                  playsInline 
                  className="w-full h-full object-contain"
                />
                {!isMaximized && (
                  <div className="absolute top-4 left-4 bg-black/60 backdrop-blur-md px-3 py-1 rounded-full text-xs font-bold">
                    En direct
                  </div>
                )}
                {!isMaximized && callAccepted && (
                  <button
                    onClick={() => setIsMaximized(!isMaximized)}
                    className="absolute top-4 right-4 w-8 h-8 bg-black/60 backdrop-blur-md rounded-full flex items-center justify-center hover:bg-white/20 transition-colors text-white"
                  >
                    <Maximize2 className="w-4 h-4" />
                  </button>
                )}
                {localStream && localStream.getVideoTracks().length > 0 && (
                  <div className={`absolute ${isMaximized ? 'bottom-24 right-8 w-64' : 'bottom-4 right-4 w-32'} aspect-video bg-black rounded-xl overflow-hidden border border-white/20 shadow-2xl transition-all duration-500`}>
                    <video 
                      ref={localVideoRef} 
                      autoPlay 
                      muted 
                      playsInline 
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}
              </div>
            )}

            <div className={`flex flex-col items-center text-center transition-all duration-500 ${
              isMaximized && remoteStream 
                ? 'absolute bottom-0 left-0 right-0 p-6 bg-[#0B0C10]' 
                : isMaximized 
                  ? 'flex-1 justify-center bg-[#0B0C10]' 
                  : 'p-8'
            }`}>
              {!remoteStream && (
                <div className={`${isMaximized ? 'w-48 h-48 mb-12' : 'w-20 h-20 mb-6'} bg-[#1E1F22] rounded-3xl flex items-center justify-center shadow-2xl overflow-hidden relative transition-all duration-500`}>
                  {isMaximized ? (
                    <div className="w-full h-full flex items-center justify-center bg-[#2B2D31] text-5xl font-bold text-white uppercase">
                      {callerName?.substring(0, 2)}
                    </div>
                  ) : (
                    <img 
                      src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${avatarSeed}`} 
                      alt="" 
                      className="w-full h-full object-cover" 
                    />
                  )}
                  {!isMaximized && callAccepted && (
                    <button
                      onClick={() => setIsMaximized(true)}
                      className="absolute top-2 right-2 w-8 h-8 bg-black/60 backdrop-blur-md rounded-full flex items-center justify-center hover:bg-white/20 transition-colors text-white"
                    >
                      <Maximize2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              )}
              
              {!isMaximized && (
                <>
                  <h3 className={`font-black tracking-tight mb-2 transition-all duration-500 ${isMaximized ? 'text-3xl' : 'text-xl'}`}>
                    {callAccepted ? (callerName || "Appel en cours") : (isCalling ? callerName : (callerName || "Appel entrant"))}
                  </h3>
                  
                  <p className={`text-gray-400 font-bold uppercase tracking-widest mb-8 transition-all duration-500 ${isMaximized ? 'text-base' : 'text-sm'}`}>
                    {callAccepted ? "Connecté" : (isCalling ? "Appel sortant..." : "Vous appelle...")}
                  </p>
                </>
              )}

              {isMaximized && !remoteStream && (
                <div className="mb-12">
                  <h2 className="text-2xl font-bold mb-2">{callerName}</h2>
                  <p className="text-gray-400">kiki1318</p>
                </div>
              )}

              <div className={`flex items-center gap-4 w-full ${isMaximized ? 'justify-between px-8 py-4 border-t border-white/5' : 'justify-center'}`}>
                {receivingCall && !callAccepted ? (
                  <div className="flex gap-4 justify-center w-full">
                    <button
                      onClick={() => answerCall()}
                      className="w-14 h-14 bg-green-500 rounded-2xl flex items-center justify-center hover:bg-green-600 transition-colors shadow-lg shadow-green-500/20"
                    >
                      {isVideoCall ? <Video className="w-6 h-6" /> : <Phone className="w-6 h-6" />}
                    </button>
                    <button
                      onClick={leaveCall}
                      className="w-14 h-14 bg-red-500 rounded-2xl flex items-center justify-center hover:bg-red-600 transition-colors shadow-lg shadow-red-500/20"
                    >
                      <PhoneOff className="w-6 h-6" />
                    </button>
                  </div>
                ) : isCalling && !callAccepted ? (
                  <button
                    onClick={leaveCall}
                    className="w-14 h-14 bg-red-500 rounded-2xl flex items-center justify-center hover:bg-red-600 transition-colors shadow-lg shadow-red-500/20"
                  >
                    <PhoneOff className="w-6 h-6" />
                  </button>
                ) : (
                  <>
                    <div className="flex items-center gap-6">
                      <button
                        onClick={() => setIsMuted(!isMuted)}
                        className={`flex flex-col items-center gap-2 group`}
                      >
                        <div className={`w-12 h-12 rounded-xl flex items-center justify-center transition-all ${
                          isMuted ? 'bg-red-500 text-white' : 'bg-white/5 text-gray-400 group-hover:bg-white/10 group-hover:text-white'
                        }`}>
                          {isMuted ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
                        </div>
                        {isMaximized && <span className="text-[10px] font-bold uppercase tracking-wider text-gray-500 group-hover:text-white">Mute</span>}
                      </button>

                      <button
                        onClick={() => setIsDeafened(!isDeafened)}
                        className={`flex flex-col items-center gap-2 group`}
                      >
                        <div className={`w-12 h-12 rounded-xl flex items-center justify-center transition-all ${
                          isDeafened ? 'bg-red-500 text-white' : 'bg-white/5 text-gray-400 group-hover:bg-white/10 group-hover:text-white'
                        }`}>
                          {isDeafened ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
                        </div>
                        {isMaximized && <span className="text-[10px] font-bold uppercase tracking-wider text-gray-500 group-hover:text-white">Deafen</span>}
                      </button>

                      <button
                        onClick={() => setIsVideoOff(!isVideoOff)}
                        className={`flex flex-col items-center gap-2 group`}
                      >
                        <div className={`w-12 h-12 rounded-xl flex items-center justify-center transition-all ${
                          isVideoOff ? 'bg-red-500 text-white' : 'bg-white/5 text-gray-400 group-hover:bg-white/10 group-hover:text-white'
                        }`}>
                          {isVideoOff ? <VideoOff className="w-5 h-5" /> : <Video className="w-5 h-5" />}
                        </div>
                        {isMaximized && <span className="text-[10px] font-bold uppercase tracking-wider text-gray-500 group-hover:text-white">Camera</span>}
                      </button>

                      <button
                        onClick={isScreenSharing ? stopScreenShare : startScreenShare}
                        className={`flex flex-col items-center gap-2 group`}
                      >
                        <div className={`w-12 h-12 rounded-xl flex items-center justify-center transition-all ${
                          isScreenSharing ? 'bg-blue-500 text-white' : 'bg-white/5 text-gray-400 group-hover:bg-white/10 group-hover:text-white'
                        }`}>
                          {isScreenSharing ? <MonitorOff className="w-5 h-5" /> : <Monitor className="w-5 h-5" />}
                        </div>
                        {isMaximized && <span className="text-[10px] font-bold uppercase tracking-wider text-gray-500 group-hover:text-white">Share</span>}
                      </button>
                    </div>

                    <div className="flex items-center gap-6">
                      {isMaximized && (
                        <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-gray-500">
                          <span>{latency}ms</span>
                          <span className="text-green-500">Good</span>
                        </div>
                      )}
                      <button
                        onClick={leaveCall}
                        className={`flex items-center gap-2 px-4 py-2 bg-red-500/10 text-red-500 hover:bg-red-500 hover:text-white rounded-lg transition-all font-bold text-sm`}
                      >
                        <PhoneOff className="w-4 h-4" />
                        {isMaximized && <span>Leave</span>}
                      </button>
                    </div>
                  </>
                )}
              </div>
            </div>
        
        {/* Animated background pulse */}
        {!callAccepted && (
          <div className="absolute inset-0 pointer-events-none">
            <motion.div
              animate={{ scale: [1, 1.2, 1], opacity: [0.1, 0.3, 0.1] }}
              transition={{ duration: 2, repeat: Infinity }}
              className="absolute inset-0 bg-blue-500 rounded-full blur-3xl"
            />
          </div>
        )}
      </motion.div>
      </>
      )}
    </AnimatePresence>
  );
};
