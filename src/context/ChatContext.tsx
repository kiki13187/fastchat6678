import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import { Message, Discussion, User, Server, Channel, Category, Sound, Bot, Ticket, defaultServerSettings, AuditLogEntry, Emoji, ServerPermission, Role } from '../lib/mock-data';
import { useAuth } from './AuthContext';
import { io, Socket } from 'socket.io-client';
import { FastAIService } from '../services/fastaiService';
import { NotificationService } from '../services/NotificationService';

interface ChatContextType {
  discussions: Discussion[];
  activeDiscussionId: string | null;
  setActiveDiscussionId: (id: string | null) => void;
  servers: Server[];
  activeServerId: string | null;
  setActiveServerId: (id: string | null) => void;
  activeChannelId: string | null;
  setActiveChannelId: (id: string | null) => void;
  messages: Message[];
  sendMessage: (content: string, type?: "text" | "voice" | "image" | "file", mediaUrl?: string, duration?: number, targetId?: string) => void;
  deleteMessage: (messageId: string) => void;
  isTyping: boolean;
  sendTyping: (isTyping: boolean) => void;
  createGroup: (name: string, participants: User[]) => void;
  createServer: (name: string, icon: string, categories?: any[], description?: string) => void;
  updateServer: (serverId: string, updates: Partial<Server>) => void;
  deleteServer: (serverId: string) => void;
  addFriend: (friendId: string) => void;
  acceptFriend: (friendId: string) => void;
  declineFriend: (friendId: string) => void;
  removeFriend: (friendId: string) => void;
  banUser: (userId: string) => void;
  unbanUser: (userId: string) => void;
  updateProfile: (updates: Partial<User>) => void;
  joinVoice: (serverId: string, channelId: string) => void;
  leaveVoice: (serverId: string, channelId: string) => void;
  startScreenShare: (serverId: string, channelId: string) => void;
  stopScreenShare: (serverId: string, channelId: string) => void;
  startCamera: (serverId: string, channelId: string) => void;
  stopCamera: (serverId: string, channelId: string) => void;
  startPrivateCall: (targetId: string) => void;
  endPrivateCall: () => void;
  acceptCall: () => void;
  rejectCall: () => void;
  isScreenSharing: boolean;
  isCameraOn: boolean;
  screenStream: MediaStream | null;
  cameraStream: MediaStream | null;
  incomingCall: { from: User; discussionId: string } | null;
  activeCall: { target: User; type: 'voice' | 'video' } | null;
  remoteScreens: Record<string, string>; // userId -> base64 frame
  remoteCameras: Record<string, string>; // userId -> base64 frame
  createInvite: (serverId: string, maxAge?: number, maxUses?: number) => void;
  deleteInvite: (serverId: string, inviteId: string) => void;
  joinServer: (inviteCode: string) => Promise<boolean>;
  banServerUser: (serverId: string, userId: string, reason?: string) => void;
  unbanServerUser: (serverId: string, userId: string) => void;
  deleteChannel: (serverId: string, channelId: string) => void;
  deleteCategory: (serverId: string, categoryId: string) => void;
  createRole: (serverId: string, roleData: any) => void;
  updateRole: (serverId: string, roleId: string, roleData: any) => void;
  deleteRole: (serverId: string, roleId: string) => void;
  assignRole: (serverId: string, userId: string, roleId: string) => void;
  removeRole: (serverId: string, userId: string, roleId: string) => void;
  reorderRoles: (serverId: string, roles: Role[]) => void;
  uploadEmoji: (serverId: string, emoji: { name: string; url: string; animated: boolean }) => void;
  deleteEmoji: (serverId: string, emojiId: string) => void;
  addAuditLogEntry: (serverId: string, entry: Omit<AuditLogEntry, 'id' | 'timestamp'>) => void;
  hasPermission: (serverId: string, permission: ServerPermission) => boolean;
  voiceParticipants: Record<string, string[]>;
  speakingParticipants: Record<string, boolean>;
  participantVolumes: Record<string, number>;
  audioVolumes: Record<string, number>;
  setAudioVolume: (userId: string, volume: number) => void;
  isMuted: boolean;
  toggleMute: () => void;
  isDeafened: boolean;
  toggleDeafen: () => void;
  isHeld: boolean;
  toggleHold: () => void;
  uploadSound: (serverId: string, sound: { name: string; emoji: string; url: string }) => void;
  playSound: (serverId: string, soundId: string) => void;
  addBotToServer: (serverId: string, bot: string | Bot) => void;
  createForumThread: (serverId: string, channelId: string, title: string, content: string, tags: string[]) => void;
  createForumPost: (serverId: string, channelId: string, threadId: string, content: string) => void;
  createTicket: (serverId: string) => void;
  availableBots: Bot[];
  users: User[];
  socket: Socket | null;
  melodyStreaming: boolean;
  youtubeVideoId: string | null;
  setYoutubeVideoId: (id: string | null) => void;
  playYoutube: (url: string) => void;
  stopYoutube: () => void;
  skipYoutube: () => void;
  youtubeQueue: string[];
  setYoutubeQueue: (queue: string[]) => void;
  sendReaction: (messageId: string, emoji: string) => void;
  sendVoiceReaction: (serverId: string, channelId: string, emoji: string) => void;
  audioQuality: 'low' | 'medium' | 'high' | 'ultra' | 'auto';
  setAudioQuality: (quality: 'low' | 'medium' | 'high' | 'ultra' | 'auto') => void;
  currentBitrate: number;
  noiseSuppression: boolean;
  setNoiseSuppression: (enabled: boolean) => void;
  echoCancellation: boolean;
  setEchoCancellation: (enabled: boolean) => void;
  autoGainControl: boolean;
  setAutoGainControl: (enabled: boolean) => void;
  musicMode: boolean;
  setMusicMode: (enabled: boolean) => void;
}

const ChatContext = createContext<ChatContextType | undefined>(undefined);

export const ChatProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, logout, syncUser } = useAuth();
  const [discussions, setDiscussions] = useState<Discussion[]>([]);
  const [activeDiscussionId, setActiveDiscussionId] = useState<string | null>(null);
  const [servers, setServers] = useState<Server[]>([]);
  const [activeServerId, setActiveServerId] = useState<string | null>(null);
  const [activeChannelId, setActiveChannelId] = useState<string | null>(null);
  const [allMessages, setAllMessages] = useState<Record<string, Message[]>>({});
  const [users, setUsers] = useState<User[]>([]);
  const [isTyping, setIsTyping] = useState(false);
  const [socket, setSocket] = useState<Socket | null>(null);
  const [voiceParticipants, setVoiceParticipants] = useState<Record<string, string[]>>({});
  const [speakingParticipants, setSpeakingParticipants] = useState<Record<string, boolean>>({});
  const [participantVolumes, setParticipantVolumes] = useState<Record<string, number>>({});
  const [audioVolumes, setAudioVolumes] = useState<Record<string, number>>({});
  const [isMuted, setIsMuted] = useState(false);
  const [isDeafened, setIsDeafened] = useState(false);
  const [isHeld, setIsHeld] = useState(false);
  const [melodyStreaming, setMelodyStreaming] = useState(false);
  const [youtubeVideoId, setYoutubeVideoId] = useState<string | null>(null);
  const [youtubeQueue, setYoutubeQueue] = useState<string[]>([]);
  const [audioQuality, setAudioQuality] = useState<'low' | 'medium' | 'high' | 'ultra' | 'auto'>('auto');
  const [currentBitrate, setCurrentBitrate] = useState<number>(64);
  const [noiseSuppression, setNoiseSuppression] = useState(true);
  const [echoCancellation, setEchoCancellation] = useState(true);
  const [autoGainControl, setAutoGainControl] = useState(true);
  const [musicMode, setMusicMode] = useState(false);

  // Audio constraints update
  useEffect(() => {
    if (!activeServerId || !activeChannelId || !streamRef.current || !socket || !user) return;
    
    const restartStream = async () => {
      console.log('Restarting stream with new constraints');
      if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
        mediaRecorderRef.current.stop();
      }
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }
      
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ 
          audio: musicMode ? {
            echoCancellation: false,
            noiseSuppression: false,
            autoGainControl: false,
            channelCount: 2,
            sampleRate: 48000,
            sampleSize: 16
          } : {
            echoCancellation,
            noiseSuppression,
            autoGainControl
          }
        });
        streamRef.current = stream;
        
        // Re-setup VAD
        if (audioContextRef.current) {
          audioContextRef.current.close();
        }
        const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
        audioContextRef.current = audioContext;
        const source = audioContext.createMediaStreamSource(stream);
        const analyser = audioContext.createAnalyser();
        analyser.fftSize = 256;
        source.connect(analyser);
        analyserRef.current = analyser;

        // Restart recorder
        const mediaRecorder = new MediaRecorder(stream, {
          mimeType: 'audio/webm;codecs=opus',
          audioBitsPerSecond: currentBitrate * 1000
        });
        
        mediaRecorder.ondataavailable = (event) => {
          if (event.data.size > 0 && socket) {
            socket.emit('voice_data', {
              serverId: activeServerId,
              channelId: activeChannelId,
              userId: user.id,
              data: event.data
            });
          }
        };
        
        mediaRecorderRef.current = mediaRecorder;
        mediaRecorder.start(100);
      } catch (err) {
        console.error('Failed to restart stream:', err);
      }
    };

    restartStream();
  }, [musicMode, noiseSuppression, echoCancellation, autoGainControl, currentBitrate, activeServerId, activeChannelId, socket, user]);

  const calculateBitrate = (serverId: string, channelId: string) => {
    if (audioQuality !== 'auto') {
      switch (audioQuality) {
        case 'low': return 32;
        case 'medium': return 64;
        case 'high': return 128;
        case 'ultra': return 256;
        default: return 64;
      }
    }

    const participants = voiceParticipants[`${serverId}-${channelId}`]?.length || 0;
    const isMusicPlaying = melodyStreaming || !!youtubeVideoId;

    if (isMusicPlaying) {
      if (participants > 10) return 96;
      return 192;
    }

    if (participants > 15) return 24;
    if (participants > 8) return 48;
    if (participants > 4) return 96;
    return 128;
  };

  useEffect(() => {
    if (activeServerId && activeChannelId) {
      setCurrentBitrate(calculateBitrate(activeServerId, activeChannelId));
    }
  }, [audioQuality, voiceParticipants, activeServerId, activeChannelId]);
  const melodyAudioRef = useRef<HTMLAudioElement | null>(null);
  const melodyDisconnectTimerRef = useRef<NodeJS.Timeout | null>(null);
  const youtubePlayerRef = useRef<any>(null);

  const extractYoutubeId = (url: string) => {
    const regExp = /^.*((youtu.be\/)|(v\/)|(\/u\/\w\/)|(embed\/)|(watch\?))\??v?=?([^#&?]*).*/;
    const match = url.match(regExp);
    return (match && match[7].length === 11) ? match[7] : url;
  };

  const [availableBots, setAvailableBots] = useState<Bot[]>([
    {
      id: "bot_mod",
      name: "ShieldBot",
      avatar: "https://api.dicebear.com/7.x/bottts/svg?seed=Shield",
      description: "Modération avancée et protection du serveur.",
      permissions: ["MANAGE_MESSAGES", "BAN_MEMBERS"],
      isOfficial: true,
      category: "Moderation",
      commands: [
        { name: "ban", description: "Bannir un utilisateur", usage: "/ban @user" },
        { name: "kick", description: "Expulser un utilisateur", usage: "/kick @user" },
        { name: "clear", description: "Supprimer des messages", usage: "/clear 10" }
      ]
    },
    {
      id: "bot_music",
      name: "Melody",
      avatar: "https://api.dicebear.com/7.x/bottts/svg?seed=Melody",
      description: "Écoutez de la musique en haute qualité.",
      permissions: ["CONNECT", "SPEAK"],
      isOfficial: true,
      category: "Music",
      commands: [
        { name: "play", description: "Jouer une musique", usage: "/play [url/titre]" },
        { name: "skyrock", description: "Écouter Skyrock en direct", usage: "/skyrock" },
        { name: "join", description: "Rejoindre le salon vocal", usage: "/join" },
        { name: "skip", description: "Passer à la suivante", usage: "/skip" },
        { name: "queue", description: "Voir la file d'attente", usage: "/queue" }
      ]
    },
    {
      id: "bot_youtube",
      name: "YouTube Bot",
      avatar: "https://api.dicebear.com/7.x/bottts/svg?seed=YouTube",
      description: "Regardez et écoutez des vidéos YouTube ensemble.",
      permissions: ["CONNECT", "SPEAK", "STREAM"],
      isOfficial: true,
      category: "Music",
      commands: [
        { name: "yt", description: "Jouer une vidéo YouTube", usage: "/yt [url/id]" },
        { name: "ytstop", description: "Arrêter la vidéo", usage: "/ytstop" },
        { name: "ytqueue", description: "Voir la file d'attente YouTube", usage: "/ytqueue" }
      ]
    },
    {
      id: "bot_fun",
      name: "JokeMaster",
      avatar: "https://api.dicebear.com/7.x/bottts/svg?seed=Joke",
      description: "Blagues, memes et mini-jeux.",
      permissions: ["SEND_MESSAGES"],
      isOfficial: false,
      category: "Fun",
      commands: [
        { name: "joke", description: "Raconte une blague", usage: "/joke" },
        { name: "meme", description: "Affiche un meme aléatoire", usage: "/meme" },
        { name: "roll", description: "Lance un dé", usage: "/roll [faces]" },
        { name: "ping", description: "Vérifier la latence", usage: "/ping" }
      ]
    }
  ]);

  const setAudioVolume = (userId: string, volume: number) => {
    setAudioVolumes(prev => ({ ...prev, [userId]: volume }));
    const player = remotePlayersRef.current[userId];
    if (player && player.audioElement) {
      player.audioElement.volume = volume / 100;
    }
  };

  const toggleMute = () => {
    setIsMuted(prev => {
      const next = !prev;
      // If we unmute while deafened, we should undeafen
      if (!next && isDeafened) {
        setIsDeafened(false);
      }
      return next;
    });
  };

  const toggleDeafen = () => {
    setIsDeafened(prev => {
      const next = !prev;
      // If we deafen, we should also mute
      if (next) {
        setIsMuted(true);
      }
      return next;
    });
  };

  const createTicket = (serverId: string) => {
    if (!user) return;
    const server = servers.find(s => s.id === serverId);
    if (!server) return;

    const ticketId = `ticket_${Math.random().toString(36).substr(2, 9)}`;
    const channelId = `chan_${Math.random().toString(36).substr(2, 9)}`;
    
    const newChannel: Channel = {
      id: channelId,
      name: `ticket-${user?.name?.toLowerCase() || 'user'}`,
      type: 'text',
      serverId
    };

    setServers(prev => prev.map(s => {
      if (s.id === serverId) {
        return {
          ...s,
          categories: s.categories.map(c => {
            if (c.name === 'TICKETS' || c.id === 'cat_tickets') {
              return { ...c, channels: [...c.channels, newChannel] };
            }
            return c;
          })
        };
      }
      return s;
    }));

    setActiveChannelId(channelId);
    setActiveServerId(serverId);
    
    if (socket) {
      socket.emit('message', {
        channelId,
        serverId,
        content: `Ticket créé par ${user.name}. Un modérateur va vous répondre sous peu.`,
        type: 'text'
      });
    }
  };

  const uploadSound = (serverId: string, soundData: { name: string; emoji: string; url: string }) => {
    const newSound: Sound = {
      id: `sound_${Math.random().toString(36).substr(2, 9)}`,
      ...soundData,
      serverId
    };

    setServers(prev => prev.map(s => {
      if (s.id === serverId) {
        return { ...s, soundboard: [...(s.soundboard || []), newSound] };
      }
      return s;
    }));
  };

  const playSound = (serverId: string, soundId: string) => {
    const server = servers.find(s => s.id === serverId);
    const sound = server?.soundboard?.find(snd => snd.id === soundId);
    if (sound && socket) {
      socket.emit('play_sound', { serverId, soundId, url: sound.url });
    }
  };

  const addBotToServer = (serverId: string, bot: string | Bot) => {
    const botId = typeof bot === 'string' ? bot : bot.id;
    
    if (typeof bot !== 'string') {
      setAvailableBots(prev => {
        if (prev.some(b => b.id === bot.id)) return prev;
        return [...prev, bot];
      });
    }

    setServers(prev => prev.map(s => {
      if (s.id === serverId) {
        if (s.bots?.includes(botId)) return s;
        if (socket && user) {
          socket.emit('add_bot_to_server', { serverId, botId, adminId: user.id });
        }
        return { ...s, bots: [...(s.bots || []), botId] };
      }
      return s;
    }));

    if (socket) {
      socket.emit('update_server', { 
        serverId, 
        updates: { bots: [...(servers.find(s => s.id === serverId)?.bots || []), botId] } 
      });
    }
  };

  const createForumThread = (serverId: string, channelId: string, title: string, content: string, tags: string[]) => {
    if (socket && user) {
      socket.emit('create_forum_thread', {
        serverId,
        channelId,
        title,
        content,
        tags,
        authorId: user.id
      });
    }
  };

  const createForumPost = (serverId: string, channelId: string, threadId: string, content: string) => {
    if (socket && user) {
      socket.emit('create_forum_post', {
        serverId,
        channelId,
        threadId,
        content,
        authorId: user.id
      });
    }
  };

  const toggleHold = () => {
    setIsHeld(prev => {
      const next = !prev;
      // If we hold, we should also mute and deafen
      if (next) {
        setIsMuted(true);
        setIsDeafened(true);
      }
      return next;
    });
  };

  const sendReaction = (messageId: string, emoji: string) => {
    if (socket && user) {
      socket.emit('send_reaction', { messageId, emoji, userId: user.id });
    }
  };

  const sendVoiceReaction = (serverId: string, channelId: string, emoji: string) => {
    if (socket) {
      socket.emit('send_reaction', { serverId, channelId, emoji });
    }
  };

  const [isScreenSharing, setIsScreenSharing] = useState(false);
  const [screenStream, setScreenStream] = useState<MediaStream | null>(null);
  const [isCameraOn, setIsCameraOn] = useState(false);
  const [cameraStream, setCameraStream] = useState<MediaStream | null>(null);
  const [incomingCall, setIncomingCall] = useState<{ from: User; discussionId: string } | null>(null);
  const [activeCall, setActiveCall] = useState<{ target: User; type: 'voice' | 'video' } | null>(null);
  const [remoteScreens, setRemoteScreens] = useState<Record<string, string>>({});
  const [remoteCameras, setRemoteCameras] = useState<Record<string, string>>({});
  
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  const remotePlayersRef = useRef<Record<string, { mediaSource: MediaSource, sourceBuffer: SourceBuffer | null, queue: ArrayBuffer[], audioElement: HTMLAudioElement }>>({});

  const activeMessages = activeChannelId 
    ? allMessages[activeChannelId] || [] 
    : (activeDiscussionId ? allMessages[activeDiscussionId] || [] : []);

  useEffect(() => {
    // Load from cache
    const cachedMessages = localStorage.getItem('chat_messages_cache');
    const cachedServers = localStorage.getItem('chat_servers_cache');
    const cachedDiscussions = localStorage.getItem('chat_discussions_cache');

    if (cachedMessages) {
      try {
        setAllMessages(JSON.parse(cachedMessages));
      } catch (e) {
        console.error('Failed to parse message cache', e);
      }
    }
    if (cachedServers) {
      try {
        setServers(JSON.parse(cachedServers));
      } catch (e) {
        console.error('Failed to parse server cache', e);
      }
    }
    if (cachedDiscussions) {
      try {
        setDiscussions(JSON.parse(cachedDiscussions));
      } catch (e) {
        console.error('Failed to parse discussion cache', e);
      }
    }
  }, []);

  useEffect(() => {
    if (Object.keys(allMessages).length > 0) {
      localStorage.setItem('chat_messages_cache', JSON.stringify(allMessages));
    }
  }, [allMessages]);

  useEffect(() => {
    if (servers.length > 0) {
      localStorage.setItem('chat_servers_cache', JSON.stringify(servers));
    }
  }, [servers]);

  useEffect(() => {
    if (discussions.length > 0) {
      localStorage.setItem('chat_discussions_cache', JSON.stringify(discussions));
    }
  }, [discussions]);

  useEffect(() => {
    if (!user) return;

    const newSocket = io({
      transports: ['websocket']
    });
    setSocket(newSocket);
    (window as any).socket = newSocket;
    (window as any).createTicket = createTicket;
    (window as any).activeServerId = activeServerId;

    newSocket.emit('join', user);
    newSocket.emit('get_voice_state');

    newSocket.on('users_list', (usersList: User[]) => {
      setUsers(usersList);
      const otherUsers = usersList.filter(u => u.id !== user.id);
      
      // Add FastAI to the list
      const fastAI: User = {
        id: 'fastai',
        name: 'FastAI (Assistant)',
        avatar: 'https://api.dicebear.com/7.x/bottts/svg?seed=FastAI',
        status: 'online',
        role: 'user',
        badges: ['VERIFIED', 'STAFF'],
        friends: [],
        blockedUsers: []
      };

      setDiscussions(prev => {
        const existingGroups = prev.filter(d => d.id.startsWith('group_'));
        const userDiscussions = [fastAI, ...otherUsers].map(u => {
          const existing = prev.find(d => d.id === u.id);
          return {
            id: u.id,
            participants: [u],
            unreadCount: existing?.unreadCount || 0,
            lastMessage: existing?.lastMessage
          };
        });
        return [...userDiscussions, ...existingGroups];
      });
    });

    newSocket.on('new_group', (group: any) => {
      setDiscussions(prev => [...prev, {
        id: group.id,
        participants: group.participants,
        unreadCount: 0,
        name: group.name,
        type: 'group'
      }]);
    });

    newSocket.on('servers_list', (serversList: Server[]) => {
      console.log(`[ChatContext] Received ${serversList.length} servers from socket`);
      serversList.forEach(s => console.log(` - Server: ${s.name} (${s.id}), Official: ${s.isOfficial}`));
      setServers(serversList);
    });

    newSocket.on('voice_participants_list', (voiceState: Record<string, string[]>) => {
      setVoiceParticipants(voiceState);
    });

    newSocket.on('server_created', (server: Server) => {
      setServers(prev => [...prev, server]);
    });

    newSocket.on('message_reaction', ({ messageId, emoji, userId }: { messageId: string, emoji: string, userId: string }) => {
      setAllMessages(prev => {
        const updatedMessages = { ...prev };
        for (const channelId in updatedMessages) {
          updatedMessages[channelId] = updatedMessages[channelId].map(msg => {
            if (msg.id === messageId) {
              const reactions = msg.reactions || [];
              const existingReactionIndex = reactions.findIndex(r => r.emoji === emoji && r.userId === userId);
              let newReactions;
              if (existingReactionIndex > -1) {
                newReactions = reactions.filter((_, index) => index !== existingReactionIndex);
              } else {
                newReactions = [...reactions, { emoji, userId }];
              }
              return { ...msg, reactions: newReactions };
            }
            return msg;
          });
        }
        return updatedMessages;
      });
    });

    newSocket.on('server_deleted', (serverId: string) => {
      setServers(prev => prev.filter(s => s.id !== serverId));
      if (activeServerId === serverId) {
        setActiveServerId(null);
        setActiveChannelId(null);
      }
    });

    newSocket.on('server_updated', (server: Server) => {
      setServers(prev => {
        const exists = prev.some(s => s.id === server.id);
        if (exists) {
          return prev.map(s => s.id === server.id ? server : s);
        }
        // If the user is a member but doesn't have it in the list yet
        if (server.members.includes(user.id)) {
          return [...prev, server];
        }
        return prev;
      });
    });

    newSocket.on('user_joined_voice', ({ userId, channelId }: any) => {
      setVoiceParticipants(prev => {
        const updatedParticipants = Array.from(new Set([...(prev[channelId] || []), userId]));
        
        // Melody Auto-Disconnect Cancel Logic
        const isMelodyInChannel = updatedParticipants.includes('bot_music');
        const realUsers = updatedParticipants.filter(id => !id.startsWith('bot_'));
        
        if (isMelodyInChannel && realUsers.length > 0) {
          if (melodyDisconnectTimerRef.current) {
            clearTimeout(melodyDisconnectTimerRef.current);
            melodyDisconnectTimerRef.current = null;
          }
        }

        return {
          ...prev,
          [channelId]: updatedParticipants
        };
      });
    });

    newSocket.on('user_left_voice', ({ userId, channelId }: any) => {
      setVoiceParticipants(prev => {
        const updatedParticipants = (prev[channelId] || []).filter(id => id !== userId);
        
        // Melody Auto-Disconnect Logic
        const isMelodyInChannel = updatedParticipants.includes('bot_music');
        const realUsers = updatedParticipants.filter(id => !id.startsWith('bot_'));
        
        if (isMelodyInChannel && realUsers.length === 0) {
          // No real users left, start 30s timer
          if (!melodyDisconnectTimerRef.current) {
            melodyDisconnectTimerRef.current = setTimeout(() => {
              newSocket.emit('leave_voice', { serverId: activeServerId, channelId, userId: 'bot_music' });
              setMelodyStreaming(false);
              melodyDisconnectTimerRef.current = null;
            }, 30000);
          }
        } else if (isMelodyInChannel && realUsers.length > 0) {
          // Real users back, cancel timer
          if (melodyDisconnectTimerRef.current) {
            clearTimeout(melodyDisconnectTimerRef.current);
            melodyDisconnectTimerRef.current = null;
          }
        }

        return {
          ...prev,
          [channelId]: updatedParticipants
        };
      });
    });

    newSocket.on('user_speaking', ({ userId, isSpeaking, volume }: any) => {
      setSpeakingParticipants(prev => ({
        ...prev,
        [userId]: isSpeaking
      }));
      if (volume !== undefined) {
        setParticipantVolumes(prev => ({
          ...prev,
          [userId]: volume
        }));
      }
    });

    newSocket.on('voice_data', async ({ userId, audioData, mimeType }: any) => {
      if (user && userId !== user.id) {
        if (isDeafened) return; // Don't play if deafened
        try {
          // audioData is a DataURL: data:audio/webm;codecs=opus;base64,...
          const base64 = audioData.includes(',') ? audioData.split(',')[1] : audioData;
          if (!base64) return;
          
          const binaryString = atob(base64);
          const bytes = new Uint8Array(binaryString.length);
          for (let i = 0; i < binaryString.length; i++) {
            bytes[i] = binaryString.charCodeAt(i);
          }
          const arrayBuffer = bytes.buffer;

          let player = remotePlayersRef.current[userId];
          
          if (!player) {
            const mediaSource = new MediaSource();
            const audio = new Audio();
            audio.src = URL.createObjectURL(mediaSource);
            audio.volume = (participantVolumes[userId] ?? 100) / 100;
            audio.play().catch(() => {});
            
            player = { mediaSource, sourceBuffer: null, queue: [], audioElement: audio };
            remotePlayersRef.current[userId] = player;

            mediaSource.addEventListener('sourceopen', () => {
              const actualMimeType = mimeType || 'audio/webm; codecs=opus';
              if (MediaSource.isTypeSupported(actualMimeType)) {
                const sb = mediaSource.addSourceBuffer(actualMimeType);
                player!.sourceBuffer = sb;
                
                sb.addEventListener('updateend', () => {
                  if (player!.queue.length > 0 && !sb.updating) {
                    sb.appendBuffer(player!.queue.shift()!);
                  }
                });

                if (player!.queue.length > 0) {
                  sb.appendBuffer(player!.queue.shift()!);
                }
              }
            });
          }

          if (player.sourceBuffer && !player.sourceBuffer.updating) {
            player.sourceBuffer.appendBuffer(arrayBuffer);
          } else {
            player.queue.push(arrayBuffer);
          }
        } catch (e) {
          console.error('Error playing remote audio:', e);
        }
      }
    });

    newSocket.on('screen_data', ({ userId, frame }: any) => {
      setRemoteScreens(prev => ({ ...prev, [userId]: frame }));
    });

    newSocket.on('camera_data', ({ userId, frame }: any) => {
      setRemoteCameras(prev => ({ ...prev, [userId]: frame }));
    });

    newSocket.on('private_call', ({ from, type }: any) => {
      setIncomingCall({ from, discussionId: from.id });
    });

    newSocket.on('call_accepted', ({ from }: any) => {
      setActiveCall({ target: from, type: 'voice' });
      setIncomingCall(null);
      // Start voice logic for private call
      joinPrivateVoice(from.id);
    });

    newSocket.on('call_rejected', () => {
      setActiveCall(null);
      setIncomingCall(null);
    });

    newSocket.on('call_ended', () => {
      setActiveCall(null);
      setIncomingCall(null);
      leavePrivateVoice();
    });

    newSocket.on('play_youtube', ({ videoId }: any) => {
      setYoutubeVideoId(videoId);
    });

    newSocket.on('stop_youtube', () => {
      setYoutubeVideoId(null);
    });

    newSocket.on('reaction', ({ userId, emoji }: any) => {
      // We'll handle this in the VoiceCallView component via window event or similar if needed,
      // but for now let's just dispatch a custom event that VoiceCallView can listen to.
      const event = new CustomEvent('voice_reaction', { detail: { userId, emoji } });
      window.dispatchEvent(event);
    });

    newSocket.on('play_sound', ({ serverId, soundId, url, userId }: any) => {
      if (user && userId !== user.id) {
        if (isDeafened) return;
        const audio = new Audio(url);
        audio.play().catch(e => console.error('Error playing soundboard sound:', e));
      }
    });

    newSocket.on('bot_message', ({ botId, content, channelId }: any) => {
      // Create a system message from the bot
      const botMessage: Message = {
        id: 'bot_' + Date.now(),
        content,
        senderId: botId,
        timestamp: new Date(),
        type: 'text',
        channelId: channelId,
        serverId: activeServerId || undefined,
        isRead: true,
        status: 'sent'
      };
      
      if (channelId) {
        setAllMessages(prev => ({
          ...prev,
          [channelId]: [...(prev[channelId] || []), botMessage]
        }));
      }
    });

    newSocket.on('new_message', (message: Message) => {
      const isMyMessage = message.senderId === user.id || message.receiverId === user.id || !!message.channelId;
      if (!isMyMessage) return;

      const chatPartnerId = message.channelId || (message.senderId === user.id ? message.receiverId : message.senderId);
      if (!chatPartnerId) return;

      setAllMessages(prev => ({
        ...prev,
        [chatPartnerId]: [...(prev[chatPartnerId] || []), message]
      }));

      // Show notification if message is from someone else
      if (message.senderId !== user.id) {
        const sender = users.find(u => u.id === message.senderId) || 
                       availableBots.find(b => b.id === message.senderId);
        
        NotificationService.show(sender?.name || 'Nouveau message', {
          body: message.content,
          tag: chatPartnerId, // Group notifications by conversation
        });
      }

      if (!message.channelId) {
        setDiscussions(prev => {
          const exists = prev.some(d => d.id === chatPartnerId);
          if (exists) {
            return prev.map(d => 
              d.id === chatPartnerId ? { 
                ...d, 
                lastMessage: message, 
                unreadCount: (message.senderId !== user.id && activeDiscussionId !== chatPartnerId) ? d.unreadCount + 1 : d.unreadCount 
              } : d
            );
          } else {
            // If it's a new DM from someone not in our list yet
            // We might need to wait for users_list to populate the participant info
            // but for now we can add a placeholder discussion
            return [{
              id: chatPartnerId,
              participants: [], // Will be populated by users_list
              unreadCount: 1,
              lastMessage: message
            }, ...prev];
          }
        });
      }

      // Notification sound
      if (message.senderId !== user.id && user.soundEnabled !== false) {
        const audio = new Audio('https://assets.mixkit.co/active_storage/sfx/2354/2354-preview.mp3');
        audio.play().catch(() => {});
      }
    });

    newSocket.on('message_history', (history: Message[]) => {
      const groupedMessages: Record<string, Message[]> = {};
      const lastMessages: Record<string, Message> = {};

      history.forEach(msg => {
        const chatPartnerId = msg.channelId || (msg.senderId === user.id ? msg.receiverId : msg.senderId);
        if (!chatPartnerId) return;
        
        if (!groupedMessages[chatPartnerId]) groupedMessages[chatPartnerId] = [];
        groupedMessages[chatPartnerId].push(msg);
        
        if (!msg.channelId) {
          if (!lastMessages[chatPartnerId] || new Date(msg.timestamp) > new Date(lastMessages[chatPartnerId].timestamp)) {
            lastMessages[chatPartnerId] = msg;
          }
        }
      });

      setAllMessages(groupedMessages);
      
      setDiscussions(prev => {
        const newDiscussions = [...prev];
        Object.keys(lastMessages).forEach(id => {
          const index = newDiscussions.findIndex(d => d.id === id);
          if (index !== -1) {
            newDiscussions[index] = { ...newDiscussions[index], lastMessage: lastMessages[id] };
          } else if (!id.startsWith('chan_')) {
            // It's a DM discussion that's not in our list yet
            newDiscussions.push({
              id,
              participants: [], // Will be populated by users_list
              unreadCount: 0,
              lastMessage: lastMessages[id]
            });
          }
        });
        return newDiscussions;
      });
    });

    newSocket.on('message_deleted', (messageId: string) => {
      setAllMessages(prev => {
        const newAllMessages = { ...prev };
        Object.keys(newAllMessages).forEach(key => {
          newAllMessages[key] = newAllMessages[key].map(m => 
            m.id === messageId ? { ...m, isDeleted: true, content: "Ce message a été supprimé" } : m
          );
        });
        return newAllMessages;
      });
    });

    newSocket.on('user_typing', ({ userId, isTyping }: { userId: string, isTyping: boolean }) => {
      if (userId === activeDiscussionId) {
        setIsTyping(isTyping);
      }
    });

    newSocket.on('banned', () => {
      alert("Votre compte a été banni.");
      logout();
    });

    newSocket.on('user_updated', (updatedUser: User) => {
      if (user && updatedUser.id === user.id) {
        // If diamonds increased, show a small toast or notification
        if (updatedUser.diamonds !== undefined && user.diamonds !== undefined && updatedUser.diamonds > user.diamonds) {
          const diff = updatedUser.diamonds - user.diamonds;
          // We can use a simple console log or if there's a toast system, use it.
          // The app seems to use standard alerts in some places, but let's see if there's a better way.
          console.log(`+${diff}💎 gagnés !`);
        }
        syncUser(updatedUser);
      }
    });

    newSocket.on('error', (msg: string) => {
      alert(msg);
    });

    newSocket.on('forum_thread_created', ({ channelId, thread }: { channelId: string, thread: any }) => {
      setServers(prev => prev.map(s => {
        const newCategories = s.categories.map(c => {
          const newChannels = c.channels.map(ch => {
            if (ch.id === channelId) {
              return { ...ch, threads: [...(ch.threads || []), thread] };
            }
            return ch;
          });
          return { ...c, channels: newChannels };
        });
        return { ...s, categories: newCategories };
      }));
    });

    newSocket.on('forum_post_created', ({ channelId, threadId, post }: { channelId: string, threadId: string, post: any }) => {
      setServers(prev => prev.map(s => {
        const newCategories = s.categories.map(c => {
          const newChannels = c.channels.map(ch => {
            if (ch.id === channelId) {
              const newThreads = (ch.threads || []).map(t => {
                if (t.id === threadId) {
                  return { ...t, messages: [...(t.messages || []), post] };
                }
                return t;
              });
              return { ...ch, threads: newThreads };
            }
            return ch;
          });
          return { ...c, channels: newChannels };
        });
        return { ...s, categories: newCategories };
      }));
    });

    // Custom Status Expiration Check
    const expirationInterval = setInterval(() => {
      if (user?.customStatus?.expiresAt) {
        const expiresAt = new Date(user.customStatus.expiresAt);
        if (expiresAt < new Date()) {
          updateProfile({ customStatus: undefined });
        }
      }
    }, 60000); // Check every minute

    // Automatic Voice State Refresh
    const voiceRefreshInterval = setInterval(() => {
      newSocket.emit('get_voice_state');
    }, 30000); // Check every 30 seconds

    newSocket.on('youtube_video_id', (data: { channelId: string, videoId: string | null }) => {
      const userVoiceChannelId = Object.keys(voiceParticipants).find(cid => voiceParticipants[cid].includes(user?.id || ''));
      if (data.channelId === userVoiceChannelId) {
        setYoutubeVideoId(data.videoId);
      }
    });

    return () => {
      newSocket.disconnect();
      clearInterval(expirationInterval);
      clearInterval(voiceRefreshInterval);
    };
  }, [user, activeDiscussionId]);

  useEffect(() => {
    if (melodyStreaming) {
      if (!melodyAudioRef.current) {
        melodyAudioRef.current = new Audio('https://icecast.skyrock.net/s/natio_mp3_128k');
        melodyAudioRef.current.crossOrigin = "anonymous";
      }
      melodyAudioRef.current.play().catch(err => {
        console.error("Skyrock stream error:", err);
        setMelodyStreaming(false);
      });
    } else {
      if (melodyAudioRef.current) {
        melodyAudioRef.current.pause();
        melodyAudioRef.current.src = "";
        melodyAudioRef.current = null;
      }
    }
    return () => {
      if (melodyAudioRef.current) {
        melodyAudioRef.current.pause();
      }
    };
  }, [melodyStreaming]);

  useEffect(() => {
    if (youtubeVideoId && socket) {
      // Find the voice channel the user is in
      const userVoiceChannelId = Object.keys(voiceParticipants).find(cid => voiceParticipants[cid].includes(user?.id || ''));
      if (userVoiceChannelId) {
        // Find server owning this channel
        const serverOwningChannel = servers.find(s => 
          s.categories.some(cat => cat.channels.some(ch => ch.id === userVoiceChannelId))
        );
        const targetServerId = serverOwningChannel?.id || activeServerId;
        
        if (targetServerId) {
          socket.emit('join_voice', { serverId: targetServerId, channelId: userVoiceChannelId, userId: 'bot_youtube' });
        }
      }
    } else if (!youtubeVideoId && socket) {
      // Leave all voice channels for the bot
      Object.keys(voiceParticipants).forEach(cid => {
        if (voiceParticipants[cid].includes('bot_youtube')) {
          const serverOwningChannel = servers.find(s => 
            s.categories.some(cat => cat.channels.some(ch => ch.id === cid))
          );
          socket.emit('leave_voice', { serverId: serverOwningChannel?.id || activeServerId, channelId: cid, userId: 'bot_youtube' });
        }
      });
    }
  }, [youtubeVideoId, socket, voiceParticipants, user, servers, activeServerId]);

  const playYoutube = (url: string) => {
    if (!socket || !user) return;
    const videoId = extractYoutubeId(url);
    setYoutubeVideoId(videoId);
    
    // Find the voice channel the user is in
    const userVoiceChannelId = Object.keys(voiceParticipants).find(cid => voiceParticipants[cid].includes(user.id));
    if (userVoiceChannelId) {
      const serverOwningChannel = servers.find(s => 
        s.categories.some(cat => cat.channels.some(ch => ch.id === userVoiceChannelId))
      );
      const targetServerId = serverOwningChannel?.id || activeServerId;
      
      if (targetServerId) {
        socket.emit('join_voice', { serverId: targetServerId, channelId: userVoiceChannelId, userId: 'bot_youtube' });
        socket.emit('play_youtube', { channelId: userVoiceChannelId, url, serverId: targetServerId, botId: 'bot_youtube' });
      }
    }
  };

  const stopYoutube = () => {
    if (!socket || !user) return;
    setYoutubeVideoId(null);
    
    const userVoiceChannelId = Object.keys(voiceParticipants).find(cid => voiceParticipants[cid].includes(user.id));
    if (userVoiceChannelId) {
      socket.emit('stop_youtube', { channelId: userVoiceChannelId, botId: 'bot_youtube' });
    }
  };

  const skipYoutube = () => {
    if (!socket || !user) return;
    const userVoiceChannelId = Object.keys(voiceParticipants).find(cid => voiceParticipants[cid].includes(user.id));
    if (userVoiceChannelId) {
      socket.emit('skip_youtube', { channelId: userVoiceChannelId });
    }
  };

  const handleSlashCommand = (content: string) => {
    if (!content.startsWith('/') || !user || !socket) return false;
    if (!activeServerId && !activeDiscussionId) return false;

    const [commandName, ...args] = content.slice(1).split(' ');
    const botWithCommand = availableBots.find(b => b.commands?.some(c => c.name === commandName));

    if (botWithCommand) {
      // Find the voice channel the user is in, regardless of active context
      const userVoiceChannelId = Object.keys(voiceParticipants).find(cid => voiceParticipants[cid].includes(user.id));
      
      // Determine target server/discussion for the bot to join
      let targetServerId = activeServerId;

      if (userVoiceChannelId && !targetServerId) {
        if (userVoiceChannelId.startsWith('private_')) {
          targetServerId = 'private';
        } else {
          // Find server owning this channel
          const serverOwningChannel = servers.find(s => 
            s.categories.some(cat => cat.channels.some(ch => ch.id === userVoiceChannelId))
          );
          if (serverOwningChannel) {
            targetServerId = serverOwningChannel.id;
          }
        }
      }

      // Auto-add bot to the server where the command is executed
      if (activeServerId) {
        const server = servers.find(s => s.id === activeServerId);
        if (server && !server.bots?.includes(botWithCommand.id)) {
          addBotToServer(activeServerId, botWithCommand.id);
        }
      }

      // For voice commands, also ensure bot is added to the target server if different
      if (targetServerId && targetServerId !== 'private' && targetServerId !== activeServerId) {
        const tServer = servers.find(s => s.id === targetServerId);
        if (tServer && !tServer.bots?.includes(botWithCommand.id)) {
          addBotToServer(targetServerId, botWithCommand.id);
        }
      }

      let reply = "";
      switch (commandName) {
        case 'ping':
          reply = "Pong! 🏓 Latence : 42ms";
          break;
        case 'joke':
          reply = "Pourquoi les plongeurs plongent-ils toujours en arrière et jamais en avant ? Parce que sinon ils tombent dans le bateau ! 🛥️";
          break;
        case 'roll':
          const faces = parseInt(args[0]) || 6;
          reply = `🎲 Vous avez lancé un dé à ${faces} faces et obtenu : **${Math.floor(Math.random() * faces) + 1}**`;
          break;
        case 'clear':
          reply = `🧹 ${args[0] || 10} messages ont été supprimés (simulation).`;
          break;
        case 'meme':
          reply = "Voici un meme pour vous ! 🖼️ [Image simulée]";
          break;
        case 'yt':
          const ytInput = args[0];
          if (ytInput && userVoiceChannelId) {
            playYoutube(ytInput);
            reply = `📺 Lancement de la vidéo YouTube : **${extractYoutubeId(ytInput)}**`;
          } else if (!userVoiceChannelId) {
            reply = "❌ Vous devez être dans un salon vocal pour lancer une vidéo !";
          } else {
            reply = "❌ Veuillez fournir une URL ou un ID YouTube. Usage: `/yt <url/id>`";
          }
          break;
        case 'ytstop':
          if (userVoiceChannelId) {
            stopYoutube();
            reply = "⏹️ Arrêt de la vidéo YouTube.";
          } else {
            reply = "❌ Vous devez être dans un salon vocal pour arrêter la vidéo !";
          }
          break;
        case 'ytqueue':
          reply = youtubeQueue.length > 0 
            ? `📜 File d'attente YouTube : \n${youtubeQueue.map((id, i) => `${i + 1}. ${id}`).join('\n')}`
            : "📜 La file d'attente YouTube est vide.";
          break;
        case 'play':
          const playUrl = args[0];
          if (playUrl && userVoiceChannelId) {
            reply = `🎵 Recherche de : **${playUrl}**...`;
            socket.emit('play_youtube', { channelId: userVoiceChannelId, url: playUrl, serverId: targetServerId, botId: 'bot_music' });
          } else if (!userVoiceChannelId) {
            reply = "❌ Vous devez être dans un salon vocal pour jouer de la musique !";
          } else {
            reply = "❌ Veuillez fournir une URL YouTube valide. Usage: `/play <url>`";
          }
          break;
        case 'stop':
          if (userVoiceChannelId) {
            reply = "⏹️ Arrêt de la musique.";
            socket.emit('stop_youtube', { channelId: userVoiceChannelId, botId: 'bot_music' });
          } else {
            reply = "❌ Vous devez être dans un salon vocal pour arrêter la musique !";
          }
          break;
        case 'skip':
          if (userVoiceChannelId) {
            reply = "⏭️ Passage au morceau suivant.";
            socket.emit('skip_youtube', { channelId: userVoiceChannelId });
          } else {
            reply = "❌ Vous devez être dans un salon vocal pour passer un morceau !";
          }
          break;
        case 'skyrock':
          reply = "📻 Lancement de **Skyrock** ! *Premier sur le rap !* 🎤";
          if (userVoiceChannelId && targetServerId) {
            socket.emit('join_voice', { serverId: targetServerId, channelId: userVoiceChannelId, userId: 'bot_music' });
            setMelodyStreaming(true);
          } else {
            reply = "❌ Vous devez être dans un salon vocal pour lancer Skyrock !";
          }
          break;
        case 'join':
          if (userVoiceChannelId && targetServerId) {
            reply = `👋 **${botWithCommand.name}** a rejoint votre salon vocal.`;
            socket.emit('join_voice', { serverId: targetServerId, channelId: userVoiceChannelId, userId: botWithCommand.id });
          } else {
            reply = "❌ Vous devez être dans un salon vocal pour que je puisse vous rejoindre !";
          }
          break;
        default:
          reply = `Commande \`/${commandName}\` exécutée par **${botWithCommand.name}**.`;
      }

      const botMessage = {
        senderId: botWithCommand.id,
        content: reply,
        receiverId: !activeServerId ? activeDiscussionId : undefined,
        channelId: activeChannelId || undefined,
        serverId: activeServerId || undefined,
        type: 'text' as const,
        timestamp: new Date(),
        status: 'sent' as const,
        isRead: false
      };

      socket.emit('send_message', botMessage);
      return true;
    }

    return false;
  };

  const sendMessage = async (content: string, type: "text" | "voice" | "image" | "file" = "text", mediaUrl?: string, duration?: number, targetId?: string) => {
    if (!user || !socket) return;

    const receiverId = targetId || (activeChannelId ? undefined : activeDiscussionId);
    const channelId = targetId ? undefined : activeChannelId;
    const serverId = targetId ? undefined : activeServerId;

    if (!receiverId && !channelId) return;

    // Handle Slash Commands
    if (type === 'text' && content.startsWith('/')) {
      const handled = handleSlashCommand(content);
      if (handled) {
        // Still send the user's command message so others see it
        const commandMessage = {
          senderId: user.id,
          content,
          channelId: channelId || undefined,
          serverId: serverId || undefined,
          type,
          timestamp: new Date(),
          status: 'sent' as const,
          isRead: false
        };
        socket.emit('send_message', commandMessage);
        return;
      }
    }

    const messageData = {
      senderId: user.id,
      content,
      receiverId: channelId ? undefined : receiverId,
      channelId: channelId || undefined,
      serverId: serverId || undefined,
      type,
      mediaUrl,
      duration
    };

    socket.emit('send_message', messageData);

    // FastAI Integration
    const isAIDM = activeDiscussionId === 'fastai';
    const isMentioned = typeof content === 'string' && content.toLowerCase().includes('@fastai');

    console.log("isAIDM:", isAIDM, "isMentioned:", isMentioned, "activeDiscussionId:", activeDiscussionId);
    if (isAIDM || isMentioned) {
      console.log("FastAI triggered");
      // Show typing indicator for AI
      setIsTyping(true);
      
      // Get history for AI context
      const history = activeMessages.slice(-10).map(m => ({
        role: m.senderId === 'fastai' ? 'model' as const : 'user' as const,
        parts: [{ text: typeof m.content === 'string' ? m.content : JSON.stringify(m.content) }]
      }));

      const aiResponse = await FastAIService.generateReply(content, history);
      console.log("aiResponse in ChatContext:", aiResponse);
      
      // Handle function calls
      if (aiResponse.functionCalls) {
        for (const call of aiResponse.functionCalls) {
          if (call.name === 'createServer') {
            const { name, description, icon } = call.args as { name: string, description?: string, icon?: string };
            createServer(name, icon || 'https://api.dicebear.com/7.x/initials/svg?seed=' + name, [], description);
          }
        }
      }

      const aiMessageData = {
        senderId: 'fastai',
        content: aiResponse.text,
        receiverId: activeChannelId ? undefined : user.id,
        channelId: activeChannelId || activeDiscussionId,
        serverId: activeServerId || undefined,
        type: 'text' as const,
        timestamp: new Date(),
        status: 'sent',
        isRead: true
      };

      socket.emit('send_message', aiMessageData);
      setIsTyping(false);
    }
  };

  const deleteMessage = (messageId: string) => {
    if (!socket) return;
    socket.emit('delete_message', messageId);
  };

  const sendTyping = (typing: boolean) => {
    if (!activeDiscussionId || !user || !socket) return;
    socket.emit('typing', { userId: user.id, isTyping: typing });
  };

  const createGroup = (name: string, participants: User[]) => {
    if (!socket || !user) return;
    socket.emit('create_group', {
      name,
      participants: [user, ...participants],
      createdBy: user.id
    });
  };

  const createServer = (name: string, icon: string, categories?: any[], description?: string) => {
    if (!socket || !user) return;
    socket.emit('create_server', {
      name,
      icon,
      description,
      ownerId: user.id,
      settings: defaultServerSettings,
      categories: categories || [
        {
          id: 'cat_' + Math.random().toString(36).substr(2, 9),
          name: 'SALONS TEXTUELS',
          channels: [
            {
              id: 'chan_' + Math.random().toString(36).substr(2, 9),
              name: 'général',
              type: 'text'
            }
          ]
        },
        {
          id: 'cat_' + Math.random().toString(36).substr(2, 9),
          name: 'SALONS VOCAUX',
          channels: [
            {
              id: 'chan_' + Math.random().toString(36).substr(2, 9),
              name: 'Général',
              type: 'voice'
            }
          ]
        }
      ]
    });
  };

  const updateServer = (serverId: string, updates: Partial<Server>) => {
    if (!socket || !user) return;
    socket.emit('update_server', { serverId, updates });
  };

  const deleteServer = (serverId: string) => {
    if (!socket || !user) return;
    
    // Optimistic update
    setServers(prev => prev.filter(s => s.id !== serverId));
    if (activeServerId === serverId) {
      setActiveServerId(null);
      setActiveChannelId(null);
    }

    socket.emit('delete_server', serverId);
  };

  const joinVoice = async (serverId: string, channelId: string) => {
    if (!socket || !user) return;
    console.log('Joining voice channel:', channelId);
    socket.emit('join_voice', { serverId, channelId, userId: user.id });

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        audio: musicMode ? {
          echoCancellation: false,
          noiseSuppression: false,
          autoGainControl: false,
          channelCount: 2,
          sampleRate: 48000,
          sampleSize: 16
        } : {
          echoCancellation,
          noiseSuppression,
          autoGainControl
        }
      });
      streamRef.current = stream;
      
      // Setup VAD for UI feedback
      const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
      audioContextRef.current = audioContext;
      
      const source = audioContext.createMediaStreamSource(stream);
      const analyser = audioContext.createAnalyser();
      analyser.fftSize = 256;
      source.connect(analyser);
      analyserRef.current = analyser;

      const bufferLength = analyser.frequencyBinCount;
      const dataArray = new Uint8Array(bufferLength);

      let lastSpeakingState = false;
      let lastSpeakingStateVolume = 0;

      let lastUpdateTime = 0;
      const checkSpeaking = () => {
        if (!analyserRef.current) return;
        analyserRef.current.getByteFrequencyData(dataArray);
        
        let sum = 0;
        for (let i = 0; i < bufferLength; i++) {
          sum += dataArray[i];
        }
        const average = sum / bufferLength;
        const isSpeaking = (isMuted || isHeld) ? false : average > 10;

        const now = Date.now();
        if (now - lastUpdateTime > 100) {
          // Update local volume for visualization
          setParticipantVolumes(prev => ({
            ...prev,
            [user.id]: average
          }));
          lastUpdateTime = now;

          if (isSpeaking !== lastSpeakingState || (isSpeaking && Math.abs(average - lastSpeakingStateVolume) > 5)) {
            lastSpeakingState = isSpeaking;
            lastSpeakingStateVolume = average;
            socket.emit('speaking_state', { serverId, channelId, userId: user.id, isSpeaking, volume: average });
          }
        }

        animationFrameRef.current = requestAnimationFrame(checkSpeaking);
      };

      checkSpeaking();

      // Setup MediaRecorder for reliable audio transmission
      const mimeType = MediaRecorder.isTypeSupported('audio/webm;codecs=opus') 
        ? 'audio/webm;codecs=opus' 
        : (MediaRecorder.isTypeSupported('audio/webm') ? 'audio/webm' : 'audio/mp4');
      
      const mediaRecorder = new MediaRecorder(stream, { 
        mimeType,
        audioBitsPerSecond: currentBitrate * 1000
      });
      mediaRecorderRef.current = mediaRecorder;

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0 && socket && !isMuted && !isHeld) {
          const reader = new FileReader();
          reader.onloadend = () => {
            const base64data = reader.result;
            socket.emit('voice_data', {
              serverId,
              channelId,
              userId: user.id,
              audioData: base64data,
              mimeType
            });
          };
          reader.readAsDataURL(event.data);
        }
      };

      // Send chunks every 100ms for lower latency
      mediaRecorder.start(100);

    } catch (err) {
      console.error('Failed to get microphone access:', err);
      alert("Impossible d'accéder au micro. Veuillez vérifier les permissions.");
    }
  };

  const leaveVoice = (serverId: string, channelId: string) => {
    if (!socket || !user) return;
    socket.emit('leave_voice', { serverId, channelId, userId: user.id });

    if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
    }
    if (audioContextRef.current) {
      audioContextRef.current.close();
      audioContextRef.current = null;
    }

    // Cleanup remote players
    Object.values(remotePlayersRef.current).forEach(player => {
      if (player.mediaSource.readyState === 'open') {
        player.mediaSource.endOfStream();
      }
    });
    remotePlayersRef.current = {};
    
    socket.emit('speaking_state', { serverId, channelId, userId: user.id, isSpeaking: false });
  };

  const startScreenShare = async (serverId: string, channelId: string) => {
    if (!socket || !user) return;
    try {
      const stream = await navigator.mediaDevices.getDisplayMedia({ video: true });
      setScreenStream(stream);
      setIsScreenSharing(true);

      const videoTrack = stream.getVideoTracks()[0];
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      const video = document.createElement('video');
      video.srcObject = stream;
      video.muted = true;
      video.playsInline = true;
      video.play().catch(err => console.error("Hidden screen video play error:", err));

      let lastFrameTime = 0;
      const sendFrame = () => {
        if (!videoTrack.enabled || !stream.active) return;
        
        const now = Date.now();
        if (now - lastFrameTime > 66) { // ~15 FPS
          canvas.width = 640;
          canvas.height = 360;
          ctx?.drawImage(video, 0, 0, canvas.width, canvas.height);
          const frame = canvas.toDataURL('image/jpeg', 0.5);
          socket.emit('screen_data', { serverId, channelId, userId: user.id, frame });
          lastFrameTime = now;
        }
        requestAnimationFrame(sendFrame);
      };
      
      video.onloadedmetadata = () => {
        sendFrame();
      };

      videoTrack.onended = () => {
        stopScreenShare(serverId, channelId);
      };

    } catch (err) {
      console.error('Failed to start screen share:', err);
    }
  };

  const stopScreenShare = (serverId: string, channelId: string) => {
    if (screenStream) {
      screenStream.getTracks().forEach(track => track.stop());
      setScreenStream(null);
    }
    setIsScreenSharing(false);
    if (socket) {
      socket.emit('screen_data', { serverId, channelId, userId: user.id, frame: null });
    }
  };

  const startCamera = async (serverId: string, channelId: string) => {
    if (!socket || !user) return;
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      setCameraStream(stream);
      setIsCameraOn(true);

      const videoTrack = stream.getVideoTracks()[0];
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      const video = document.createElement('video');
      video.srcObject = stream;
      video.muted = true;
      video.playsInline = true;
      video.play().catch(err => console.error("Hidden camera video play error:", err));

      let lastFrameTime = 0;
      const sendFrame = () => {
        if (!videoTrack.enabled || !stream.active) return;
        
        const now = Date.now();
        if (now - lastFrameTime > 66) { // ~15 FPS
          canvas.width = 640;
          canvas.height = 480;
          ctx?.drawImage(video, 0, 0, canvas.width, canvas.height);
          const frame = canvas.toDataURL('image/jpeg', 0.4);
          socket.emit('camera_data', { serverId, channelId, userId: user.id, frame });
          lastFrameTime = now;
        }
        requestAnimationFrame(sendFrame);
      };
      
      video.onloadedmetadata = () => {
        sendFrame();
      };

      videoTrack.onended = () => {
        stopCamera(serverId, channelId);
      };

    } catch (err) {
      console.error('Failed to start camera:', err);
    }
  };

  const stopCamera = (serverId: string, channelId: string) => {
    if (cameraStream) {
      cameraStream.getTracks().forEach(track => track.stop());
      setCameraStream(null);
    }
    setIsCameraOn(false);
    if (socket) {
      socket.emit('camera_data', { serverId, channelId, userId: user.id, frame: null });
    }
  };

  const startPrivateCall = (targetId: string) => {
    if (!socket || !user) return;
    const target = discussions.find(d => d.id === targetId)?.participants[0];
    if (!target) return;

    setActiveCall({ target, type: 'voice' });
    socket.emit('private_call', { to: targetId, from: user, type: 'voice' });
  };

  const endPrivateCall = () => {
    if (!socket || !user || !activeCall) return;
    socket.emit('end_call', { to: activeCall.target.id });
    setActiveCall(null);
    leavePrivateVoice();
  };

  const acceptCall = () => {
    if (!socket || !user || !incomingCall) return;
    socket.emit('accept_call', { to: incomingCall.from.id, from: user });
    setActiveCall({ target: incomingCall.from, type: 'voice' });
    setIncomingCall(null);
    joinPrivateVoice(incomingCall.from.id);
  };

  const rejectCall = () => {
    if (!socket || !user || !incomingCall) return;
    socket.emit('reject_call', { to: incomingCall.from.id });
    setIncomingCall(null);
  };

  const joinPrivateVoice = async (targetId: string) => {
    // Similar to joinVoice but for private call
    // We can use a special channelId like `private_${targetId}`
    joinVoice('private', `private_${targetId}`);
  };

  const leavePrivateVoice = () => {
    if (activeCall) {
      leaveVoice('private', `private_${activeCall.target.id}`);
    }
  };

  const addFriend = (friendId: string) => {
    if (!socket || !user) return;
    socket.emit('add_friend', { userId: user.id, friendId });
  };

  const acceptFriend = (friendId: string) => {
    if (!socket || !user) return;
    socket.emit('accept_friend', { userId: user.id, friendId });
  };

  const declineFriend = (friendId: string) => {
    if (!socket || !user) return;
    socket.emit('decline_friend', { userId: user.id, friendId });
  };

  const removeFriend = (friendId: string) => {
    if (!socket || !user) return;
    socket.emit('remove_friend', { userId: user.id, friendId });
  };

  const banUser = (userId: string) => {
    if (!socket || user?.role !== 'admin') return;
    socket.emit('ban_user', userId);
  };

  const unbanUser = (userId: string) => {
    if (!socket || user?.role !== 'admin') return;
    socket.emit('unban_user', userId);
  };

  const updateProfile = (updates: Partial<User>) => {
    if (!socket || !user) return;
    socket.emit('update_profile', { userId: user.id, updates });
  };

  const createInvite = (serverId: string, maxAge?: number, maxUses?: number) => {
    if (!socket || !user) return;
    socket.emit('create_invite', { serverId, userId: user.id, maxAge, maxUses });
  };

  const deleteInvite = (serverId: string, inviteId: string) => {
    if (!socket || !user) return;
    socket.emit('delete_invite', { serverId, inviteId });
  };

  const joinServer = async (inviteCode: string) => {
    if (!socket || !user) return false;
    return new Promise<boolean>((resolve) => {
      socket.emit('join_server', { inviteCode, userId: user.id });
      
      const handleJoined = (serverId: string) => {
        socket.off('server_joined', handleJoined);
        socket.off('error', handleError);
        setActiveServerId(serverId);
        resolve(true);
      };

      const handleError = (msg: string) => {
        if (msg.includes("invalide") || msg.includes("expiré") || msg.includes("limite") || msg.includes("banni")) {
          socket.off('server_joined', handleJoined);
          socket.off('error', handleError);
          resolve(false);
        }
      };

      socket.on('server_joined', handleJoined);
      socket.on('error', handleError);

      // Timeout after 5 seconds
      setTimeout(() => {
        socket.off('server_joined', handleJoined);
        socket.off('error', handleError);
        resolve(false);
      }, 5000);
    });
  };

  const banServerUser = (serverId: string, userId: string, reason?: string) => {
    if (!socket || !user) return;
    socket.emit('ban_server_user', { serverId, userId, bannerId: user.id, reason });
  };

  const unbanServerUser = (serverId: string, userId: string) => {
    if (!socket || !user) return;
    socket.emit('unban_server_user', { serverId, userId, adminId: user.id });
  };

  const deleteChannel = (serverId: string, channelId: string) => {
    if (!socket || !user) return;
    
    // Optimistic update
    setServers(prev => prev.map(s => {
      if (s.id === serverId) {
        return {
          ...s,
          categories: s.categories.map(c => ({
            ...c,
            channels: c.channels.filter(ch => ch.id !== channelId)
          }))
        };
      }
      return s;
    }));

    if (activeChannelId === channelId) {
      setActiveChannelId(null);
    }

    socket.emit('delete_channel', { serverId, channelId, userId: user.id });
  };

  const deleteCategory = (serverId: string, categoryId: string) => {
    if (!socket || !user) return;

    // Optimistic update
    setServers(prev => prev.map(s => {
      if (s.id === serverId) {
        return {
          ...s,
          categories: s.categories.filter(c => c.id !== categoryId)
        };
      }
      return s;
    }));

    socket.emit('delete_category', { serverId, categoryId, userId: user.id });
  };

  const createRole = (serverId: string, roleData: any) => {
    if (!socket || !user) return;
    socket.emit('create_role', { serverId, roleData, userId: user.id });
  };

  const updateRole = (serverId: string, roleId: string, roleData: any) => {
    if (!socket || !user) return;
    socket.emit('update_role', { serverId, roleId, roleData, adminId: user.id });
  };

  const deleteRole = (serverId: string, roleId: string) => {
    if (!socket || !user) return;
    socket.emit('delete_role', { serverId, roleId, adminId: user.id });
  };

  const assignRole = (serverId: string, userId: string, roleId: string) => {
    if (!socket || !user) {
      console.warn('[AssignRole] Socket or user not found', { socket: !!socket, user: !!user });
      return;
    }
    console.log(`[AssignRole] Emitting assign_role: server=${serverId}, user=${userId}, role=${roleId}, admin=${user.id}`);
    socket.emit('assign_role', { serverId, userId, roleId, adminId: user.id });
  };

  const removeRole = (serverId: string, userId: string, roleId: string) => {
    if (!socket || !user) {
      console.warn('[RemoveRole] Socket or user not found', { socket: !!socket, user: !!user });
      return;
    }
    console.log(`[RemoveRole] Emitting remove_role: server=${serverId}, user=${userId}, role=${roleId}, admin=${user.id}`);
    socket.emit('remove_role', { serverId, userId, roleId, adminId: user.id });
  };

  const reorderRoles = (serverId: string, roles: Role[]) => {
    if (!socket || !user) return;
    socket.emit('reorder_roles', { serverId, roles, userId: user.id });
  };

  const uploadEmoji = (serverId: string, emojiData: { name: string; url: string; animated: boolean }) => {
    if (!socket || !user) return;
    socket.emit('upload_emoji', { serverId, emoji: emojiData });
  };

  const deleteEmoji = (serverId: string, emojiId: string) => {
    if (!socket || !user) return;
    socket.emit('delete_emoji', { serverId, emojiId });
  };

  const addAuditLogEntry = (serverId: string, entry: Omit<AuditLogEntry, 'id' | 'timestamp'>) => {
    if (!socket || !user) return;
    socket.emit('add_audit_log', { serverId, entry });
  };

  const refreshVoiceState = () => {
    if (!socket) return;
    socket.emit('get_voice_state');
  };

  const hasPermission = (serverId: string, permission: ServerPermission): boolean => {
    if (!user) return false;
    const server = servers.find(s => s.id === serverId);
    if (!server) return false;

    // Owner has all permissions
    if (server.ownerId === user.id) return true;

    const userRoles = server.memberRoles?.[user.id] || [];
    const roles = server.roles.filter(r => userRoles.includes(r.id) || r.id === 'role_everyone');

    // Check if any role has the permission or ADMINISTRATOR
    return roles.some(r => 
      r.permissions.includes(ServerPermission.ADMINISTRATOR) || 
      r.permissions.includes(permission)
    );
  };

  return (
    <ChatContext.Provider value={{ 
      discussions, 
      activeDiscussionId, 
      setActiveDiscussionId, 
      servers,
      activeServerId,
      setActiveServerId,
      activeChannelId,
      setActiveChannelId,
      messages: activeMessages, 
      sendMessage,
      deleteMessage,
      isTyping,
      sendTyping,
      createGroup,
      createServer,
      updateServer,
      deleteServer,
      addFriend,
      acceptFriend,
      declineFriend,
      removeFriend,
      banUser,
      unbanUser,
      updateProfile,
      joinVoice,
      leaveVoice,
      startScreenShare,
      stopScreenShare,
      startCamera,
      stopCamera,
      isCameraOn,
      startPrivateCall,
      endPrivateCall,
      acceptCall,
      rejectCall,
      isScreenSharing,
      screenStream,
      cameraStream,
      incomingCall,
      activeCall,
      remoteScreens,
      remoteCameras,
      melodyStreaming,
      youtubeVideoId,
      setYoutubeVideoId,
      playYoutube,
      stopYoutube,
      skipYoutube,
      youtubeQueue,
      setYoutubeQueue,
      sendReaction,
      sendVoiceReaction,
      audioQuality,
      setAudioQuality,
      currentBitrate,
      noiseSuppression,
      setNoiseSuppression,
      echoCancellation,
      setEchoCancellation,
      autoGainControl,
      setAutoGainControl,
      musicMode,
      setMusicMode,
      createInvite,
      deleteInvite,
      joinServer,
      banServerUser,
      unbanServerUser,
      deleteChannel,
      deleteCategory,
      createRole,
      updateRole,
      deleteRole,
      assignRole,
      removeRole,
      reorderRoles,
      uploadEmoji,
      deleteEmoji,
      addAuditLogEntry,
      hasPermission,
      voiceParticipants,
      speakingParticipants,
      participantVolumes,
      audioVolumes,
      setAudioVolume,
      isMuted,
      toggleMute,
      isDeafened,
      toggleDeafen,
      isHeld,
      toggleHold,
      uploadSound,
      playSound,
      addBotToServer,
      createForumThread,
      createForumPost,
      createTicket,
      availableBots,
      users,
      socket
    }}>
      {children}
    </ChatContext.Provider>
  );
};

export const useChat = () => {
  const context = useContext(ChatContext);
  if (context === undefined) {
    throw new Error('useChat must be used within a ChatProvider');
  }
  return context;
};
