import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import Peer from 'simple-peer';
import { useChat } from './ChatContext';
import { useAuth } from './AuthContext';

interface CallContextType {
  call: any;
  callAccepted: boolean;
  myVideo: any;
  userVideo: any;
  stream: MediaStream | undefined;
  name: string;
  setName: (name: string) => void;
  callEnded: boolean;
  me: string;
  callUser: (id: string, video?: boolean) => void;
  answerCall: (video?: boolean) => void;
  leaveCall: () => void;
  startScreenShare: () => void;
  stopScreenShare: () => void;
  isScreenSharing: boolean;
  screenStream: MediaStream | null;
  remoteStream: MediaStream | null;
  receivingCall: boolean;
  caller: string;
  isVideoCall: boolean;
  isCalling: boolean;
  callTo: string;
  audioSettings: AudioSettings;
  setAudioSettings: (settings: Partial<AudioSettings>) => void;
  isDeafened: boolean;
  setIsDeafened: (val: boolean) => void;
}

interface AudioSettings {
  microphoneLevel: number;
  speakerLevel: number;
  audioQuality: 'low' | 'medium' | 'high';
  noiseSuppression: boolean;
  echoCancellation: boolean;
}

const CallContext = createContext<CallContextType | undefined>(undefined);

export const CallProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { socket } = useChat();
  const { user } = useAuth();
  
  const [stream, setStream] = useState<MediaStream>();
  const [me, setMe] = useState('');
  const [call, setCall] = useState<any>({});
  const [callAccepted, setCallAccepted] = useState(false);
  const [callEnded, setCallEnded] = useState(false);
  const [name, setName] = useState('');
  const [receivingCall, setReceivingCall] = useState(false);
  const [caller, setCaller] = useState('');
  const [isScreenSharing, setIsScreenSharing] = useState(false);
  const [screenStream, setScreenStream] = useState<MediaStream | null>(null);
  const [remoteStream, setRemoteStream] = useState<MediaStream | null>(null);
  const [isVideoCall, setIsVideoCall] = useState(false);
  const [isCalling, setIsCalling] = useState(false);
  const [callTo, setCallTo] = useState('');
  const [isDeafened, setIsDeafened] = useState(false);
  const [audioSettings, setAudioSettingsState] = useState<AudioSettings>({
    microphoneLevel: 1,
    speakerLevel: 1,
    audioQuality: 'high',
    noiseSuppression: true,
    echoCancellation: true,
  });

  const setAudioSettings = (settings: Partial<AudioSettings>) => {
    setAudioSettingsState(prev => ({ ...prev, ...settings }));
  };

  const myVideo = useRef<any>(null);
  const userVideo = useRef<any>(null);
  const connectionRef = useRef<any>(null);

  useEffect(() => {
    if (!user || !socket) return;

    setMe(user.id);
    setName(user.name);

    socket.on('incoming_call', ({ from, name: callerName, signal, video }: any) => {
      setReceivingCall(true);
      setCaller(from);
      setIsVideoCall(!!video);
      setCall({ isReceivingCall: true, from, name: callerName, signal, video });
    });

    socket.on('call_ended', () => {
      setCallEnded(true);
      if (connectionRef.current) {
        connectionRef.current.destroy();
      }
      resetState();
    });

    return () => {
      socket.off('incoming_call');
      socket.off('call_ended');
    };
  }, [user, socket]);

  const resetState = () => {
    setCallAccepted(false);
    setCallEnded(false);
    setReceivingCall(false);
    setCaller('');
    setCall({});
    setIsVideoCall(false);
    setIsScreenSharing(false);
    setRemoteStream(null);
    setIsCalling(false);
    setCallTo('');
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
      setStream(undefined);
    }
    if (screenStream) {
      screenStream.getTracks().forEach(track => track.stop());
      setScreenStream(null);
    }
    connectionRef.current = null;
  };

  const answerCall = (video: boolean = false) => {
    if (!socket) return;
    const constraints = { 
      video: video || isVideoCall, 
      audio: {
        echoCancellation: audioSettings.echoCancellation,
        noiseSuppression: audioSettings.noiseSuppression,
        autoGainControl: true
      } 
    };
    navigator.mediaDevices.getUserMedia(constraints)
      .then((currentStream) => {
        setStream(currentStream);
        setCallAccepted(true);
        setIsVideoCall(video || isVideoCall);

        const peer = new Peer({ initiator: false, trickle: false, stream: currentStream });

        peer.on('signal', (data) => {
          socket.emit('answer_call', { signal: data, to: call.from });
        });

        peer.on('stream', (rs) => {
          setRemoteStream(rs);
          if (userVideo.current) {
            userVideo.current.srcObject = rs;
          }
        });

        peer.signal(call.signal);

        connectionRef.current = peer;
      })
      .catch((err) => {
        console.error("Failed to get local stream", err);
        alert("Impossible d'accéder au microphone/caméra. Veuillez vérifier vos permissions.");
        setReceivingCall(false);
      });
  };

  const callUser = (id: string, video: boolean = false) => {
    if (!socket) return;
    const constraints = { 
      video, 
      audio: {
        echoCancellation: audioSettings.echoCancellation,
        noiseSuppression: audioSettings.noiseSuppression,
        autoGainControl: true
      } 
    };
    navigator.mediaDevices.getUserMedia(constraints)
      .then((currentStream) => {
        setStream(currentStream);
        setIsVideoCall(video);
        setIsCalling(true);
        setCallTo(id);

        const peer = new Peer({ initiator: true, trickle: false, stream: currentStream });

        peer.on('signal', (data) => {
          socket.emit('call_user', { userToCall: id, signalData: data, from: me, name, video });
        });

        peer.on('stream', (rs) => {
          setRemoteStream(rs);
          if (userVideo.current) {
            userVideo.current.srcObject = rs;
          }
        });

        socket.on('call_accepted', (signal) => {
          setCallAccepted(true);
          peer.signal(signal);
        });

        connectionRef.current = peer;
      })
      .catch((err) => {
        console.error("Failed to get local stream", err);
        alert("Impossible d'accéder au microphone/caméra. Veuillez vérifier vos permissions.");
      });
  };

  const leaveCall = () => {
    if (!socket) return;
    setCallEnded(true);
    if (connectionRef.current) {
      connectionRef.current.destroy();
    }
    socket.emit('end_call', { to: call.from || caller || callTo });
    resetState();
  };

  const startScreenShare = async () => {
    try {
      const stream = await navigator.mediaDevices.getDisplayMedia({ video: true });
      setScreenStream(stream);
      setIsScreenSharing(true);

      if (connectionRef.current) {
        const videoTrack = stream.getVideoTracks()[0];
        connectionRef.current.replaceTrack(
          connectionRef.current.streams[0].getVideoTracks()[0],
          videoTrack,
          connectionRef.current.streams[0]
        );
      }

      stream.getVideoTracks()[0].onended = () => {
        stopScreenShare();
      };
    } catch (err) {
      console.error("Error sharing screen:", err);
    }
  };

  const stopScreenShare = () => {
    if (screenStream) {
      screenStream.getTracks().forEach(track => track.stop());
      setScreenStream(null);
    }
    setIsScreenSharing(false);
    
    // Switch back to camera if needed, or just remove track
    if (connectionRef.current && stream) {
      const videoTrack = stream.getVideoTracks()[0];
      if (videoTrack) {
        connectionRef.current.replaceTrack(
          connectionRef.current.streams[0].getVideoTracks()[0],
          videoTrack,
          connectionRef.current.streams[0]
        );
      }
    }
  };

  return (
    <CallContext.Provider value={{
      call,
      callAccepted,
      myVideo,
      userVideo,
      stream,
      name,
      setName,
      callEnded,
      me,
      callUser,
      answerCall,
      leaveCall,
      startScreenShare,
      stopScreenShare,
      isScreenSharing,
      screenStream,
      remoteStream,
      receivingCall,
      caller,
      isVideoCall,
      isCalling,
      callTo,
      audioSettings,
      setAudioSettings,
      isDeafened,
      setIsDeafened
    }}>
      {children}
      {/* Hidden media elements for background playback */}
      {isVideoCall ? (
        <>
          <video ref={myVideo} autoPlay muted style={{ display: 'none' }} />
          <video ref={userVideo} autoPlay style={{ display: 'none' }} />
        </>
      ) : (
        <>
          <audio ref={myVideo} autoPlay muted style={{ display: 'none' }} />
          <audio ref={userVideo} autoPlay style={{ display: 'none' }} />
        </>
      )}
    </CallContext.Provider>
  );
};

export const useCall = () => {
  const context = useContext(CallContext);
  if (context === undefined) {
    throw new Error('useCall must be used within a CallProvider');
  }
  return context;
};
