export enum ServerPermission {
  ADMINISTRATOR = "ADMINISTRATOR",
  MANAGE_SERVER = "MANAGE_SERVER",
  MANAGE_ROLES = "MANAGE_ROLES",
  MANAGE_CHANNELS = "MANAGE_CHANNELS",
  KICK_MEMBERS = "KICK_MEMBERS",
  BAN_MEMBERS = "BAN_MEMBERS",
  CREATE_INVITE = "CREATE_INVITE",
  CHANGE_NICKNAME = "CHANGE_NICKNAME",
  MANAGE_NICKNAMES = "MANAGE_NICKNAMES",
  MANAGE_EMOJIS = "MANAGE_EMOJIS",
  VIEW_AUDIT_LOG = "VIEW_AUDIT_LOG",
  SEND_MESSAGES = "SEND_MESSAGES",
  EMBED_LINKS = "EMBED_LINKS",
  ATTACH_FILES = "ATTACH_FILES",
  ADD_REACTIONS = "ADD_REACTIONS",
  USE_EXTERNAL_EMOJIS = "USE_EXTERNAL_EMOJIS",
  MENTION_EVERYONE = "MENTION_EVERYONE",
  MANAGE_MESSAGES = "MANAGE_MESSAGES",
  READ_MESSAGE_HISTORY = "READ_MESSAGE_HISTORY",
  SEND_TTS_MESSAGES = "SEND_TTS_MESSAGES",
  CONNECT = "CONNECT",
  SPEAK = "SPEAK",
  STREAM = "STREAM",
  USE_VAD = "USE_VAD",
  PRIORITY_SPEAKER = "PRIORITY_SPEAKER",
  MUTE_MEMBERS = "MUTE_MEMBERS",
  DEAFEN_MEMBERS = "DEAFEN_MEMBERS",
  MOVE_MEMBERS = "MOVE_MEMBERS"
}

export interface Role {
  id: string;
  name: string;
  color: string;
  permissions: ServerPermission[];
  position: number;
  hoist: boolean;
  mentionable: boolean;
}

export interface Channel {
  id: string;
  name: string;
  type: "text" | "voice" | "forum";
  categoryId?: string;
  serverId: string;
  topic?: string;
  threads?: ForumThread[];
}

export interface ForumThread {
  id: string;
  title: string;
  content: string;
  authorId: string;
  createdAt: Date;
  lastMessageAt: Date;
  messageCount: number;
  tags: string[];
  isPinned?: boolean;
  isLocked?: boolean;
  messages?: any[];
}

export interface Category {
  id: string;
  name: string;
  serverId: string;
  channels: Channel[];
}

export interface Invite {
  id: string;
  code: string;
  serverId: string;
  createdBy: string;
  expiresAt?: Date;
  maxUses?: number;
  uses: number;
}

export interface Sound {
  id: string;
  name: string;
  emoji: string;
  url: string;
  serverId: string;
}

export interface BotCommand {
  name: string;
  description: string;
  usage?: string;
}

export interface Bot {
  id: string;
  name: string;
  avatar: string;
  description: string;
  permissions: string[];
  isOfficial: boolean;
  category: "Moderation" | "Music" | "Tickets" | "Fun" | "Utility";
  commands?: BotCommand[];
}

export interface Ticket {
  id: string;
  serverId: string;
  channelId: string;
  createdBy: string;
  status: "open" | "closed";
  createdAt: Date;
}

export interface ServerSettings {
  verificationLevel: "none" | "low" | "medium" | "high" | "very_high";
  explicitContentFilter: "disabled" | "members_without_roles" | "all_members";
  defaultNotifications: "all_messages" | "only_mentions";
  afkChannelId?: string;
  afkTimeout: 60 | 300 | 900 | 1800 | 3600;
  systemChannelId?: string;
  systemChannelFlags: {
    welcomeMessage: boolean;
    boostMessage: boolean;
    setupTips: boolean;
    replySuggestions: boolean;
  };
  rulesChannelId?: string;
  publicUpdatesChannelId?: string;
  preferredLocale: string;
  discoverable: boolean;
  invitesDisabled: boolean;
  widgetEnabled: boolean;
  widgetChannelId?: string;
  banner?: string;
  splash?: string;
  discoverySplash?: string;
  vanityUrlCode?: string;
  premiumProgressBarEnabled: boolean;
  raidProtectionEnabled: boolean;
  slowmodeEnabled: boolean;
  slowmodeInterval: number;
  nsfwLevel: 0 | 1 | 2 | 3;
  boostLevel: 0 | 1 | 2 | 3;
  maxMembers: number;
  maxVideoChannelUsers: number;
  hideMutedChannels: boolean;
  showAllChannels: boolean;
  onboardingEnabled: boolean;
  onboardingSteps: OnboardingStep[];
}

export interface OnboardingStep {
  id: string;
  title: string;
  description: string;
  options: string[];
  required: boolean;
}

export interface AuditLogEntry {
  id: string;
  action: string;
  userId: string;
  targetId?: string;
  targetType?: string;
  changes?: { field: string; old: any; new: any }[];
  timestamp: Date;
  reason?: string;
}

export interface Emoji {
  id: string;
  name: string;
  url: string;
  serverId: string;
  createdBy: string;
  animated: boolean;
}

export interface ServerDiscovery {
  categories: string[];
  keywords: string[];
  primaryCategory?: string;
}

export interface Ban {
  userId: string;
  reason?: string;
  timestamp: Date;
  bannedBy: string;
}

export interface Server {
  id: string;
  name: string;
  icon: string;
  ownerId: string;
  description?: string;
  isOfficial?: boolean;
  categories: Category[];
  roles: Role[];
  members: string[]; // User IDs
  memberRoles: Record<string, string[]>; // userId -> roleIds
  invites: Invite[];
  bans: Ban[]; 
  soundboard: Sound[];
  bots: string[]; // Bot IDs
  emojis?: Emoji[];
  auditLog?: AuditLogEntry[];
  settings: ServerSettings;
  discovery?: ServerDiscovery;
}

export interface CustomStatus {
  text: string;
  emoji?: string;
  expiresAt?: string; // ISO string
}

export interface ProfileBanner {
  type: "color" | "gradient" | "image";
  value: string; // Hex color, CSS gradient, or image URL
}

export interface User {
  id: string;
  name: string;
  avatar: string;
  status: "online" | "offline" | "away" | "busy" | "invisible";
  customStatus?: CustomStatus;
  banner?: ProfileBanner;
  lastSeen?: Date;
  bio?: string;
  pronouns?: string;
  theme?: "light" | "dark" | "system" | "amoled" | "blue-gradient";
  notifications?: boolean;
  sound?: boolean;
  preview?: boolean;
  dmSound?: boolean;
  soundEnabled?: boolean;
  language?: string;
  fontSize?: "small" | "medium" | "large";
  bubbleColor?: string;
  showReadReceipts?: boolean;
  showLastSeen?: boolean;
  role: "admin" | "user";
  email?: string;
  badges?: string[];
  friends?: string[];
  pendingFriendRequests?: string[];
  sentFriendRequests?: string[];
  blockedUsers?: string[];
  isBanned?: boolean;
  servers?: string[]; // Server IDs
  diamonds?: number;
  unlockedFeatures?: string[];
  lastIp?: string;
  lastLogin?: string;
  age?: number;
  contentFilter?: boolean;
  inputMode?: 'voice_activity' | 'push_to_talk';
  directMessages?: 'everyone' | 'friends' | 'none';
  compactMode?: boolean;
  voiceInput?: string;
  voiceOutput?: string;
  inputVolume?: number;
  outputVolume?: number;
  sessions?: any[];
  authorizedApps?: any[];
  connections?: any[];
  notificationSettings?: {
    desktop: boolean;
    sounds: boolean;
    emails: boolean;
  };
}

export interface Message {
  id: string;
  senderId: string;
  receiverId?: string;
  groupId?: string;
  channelId?: string;
  serverId?: string;
  content: string;
  type: "text" | "voice" | "image" | "file";
  mediaUrl?: string;
  duration?: number;
  timestamp: Date;
  isRead: boolean;
  isDeleted?: boolean;
  status: "sent" | "delivered" | "read";
  reactions?: { emoji: string; userId: string }[];
}

export interface Discussion {
  id: string;
  participants: User[];
  lastMessage?: Message;
  unreadCount: number;
  type?: 'individual' | 'group';
  name?: string;
}

export const defaultServerSettings: ServerSettings = {
  verificationLevel: "none",
  explicitContentFilter: "disabled",
  defaultNotifications: "all_messages",
  afkTimeout: 300,
  systemChannelFlags: {
    welcomeMessage: true,
    boostMessage: true,
    setupTips: true,
    replySuggestions: true,
  },
  preferredLocale: "fr",
  discoverable: false,
  invitesDisabled: false,
  widgetEnabled: false,
  premiumProgressBarEnabled: false,
  raidProtectionEnabled: false,
  slowmodeEnabled: false,
  slowmodeInterval: 0,
  nsfwLevel: 0,
  boostLevel: 0,
  maxMembers: 500000,
  maxVideoChannelUsers: 25,
  hideMutedChannels: false,
  showAllChannels: true,
  onboardingEnabled: false,
  onboardingSteps: [],
};

export const currentUser: User = {
  id: "me",
  name: "Kiki",
  avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Kiki",
  status: "online",
  role: "user",
};

export const users: User[] = [
  {
    id: "1",
    name: "Alice Freeman",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Alice",
    status: "online",
    role: "user",
  },
  {
    id: "2",
    name: "Bob Ross",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Bob",
    status: "offline",
    lastSeen: new Date(Date.now() - 1000 * 60 * 60 * 2), // 2 hours ago
    role: "user",
  },
  {
    id: "3",
    name: "Charlie Brown",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Charlie",
    status: "away",
    role: "user",
  },
  {
    id: "4",
    name: "Diana Prince",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Diana",
    status: "online",
    role: "user",
  },
  {
    id: "fastai",
    name: "FastAI",
    avatar: "https://api.dicebear.com/7.x/bottts/svg?seed=FastAI",
    status: "online",
    role: "user",
    badges: ["VERIFIED"],
    customStatus: { text: "Intelligence Artificielle", emoji: "🤖" },
    bio: "Je suis votre assistant IA personnel. Posez-moi n'importe quelle question !"
  }
];

export const initialMessages: Record<string, Message[]> = {
  "1": [
    {
      id: "m1",
      senderId: "1",
      content: "Salut ! Comment ça va ?",
      timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24),
      isRead: true,
      status: "read",
      type: "text",
    },
    {
      id: "m2",
      senderId: "me",
      content: "Ça va super, et toi ?",
      timestamp: new Date(Date.now() - 1000 * 60 * 60 * 23),
      isRead: true,
      status: "read",
      type: "text",
    },
    {
      id: "m3",
      senderId: "1",
      content: "Je prépare le projet FastChat, c'est génial !",
      timestamp: new Date(Date.now() - 1000 * 60 * 5),
      isRead: false,
      status: "delivered",
      type: "text",
    },
  ],
  "2": [
    {
      id: "m4",
      senderId: "2",
      content: "Tu as vu le dernier épisode ?",
      timestamp: new Date(Date.now() - 1000 * 60 * 60 * 48),
      isRead: true,
      status: "read",
      type: "text",
    },
  ],
  "3": [
    {
      id: "m5",
      senderId: "3",
      content: "On se voit demain ?",
      timestamp: new Date(Date.now() - 1000 * 60 * 60 * 12),
      isRead: true,
      status: "read",
      type: "text",
    },
  ],
  "fastai": [
    {
      id: "ai1",
      senderId: "fastai",
      content: "Bonjour ! Je suis FastAI, votre assistant intelligent. Comment puis-je vous aider aujourd'hui ?",
      timestamp: new Date(Date.now() - 1000 * 60 * 60),
      isRead: true,
      status: "read",
      type: "text",
    }
  ],
  "4": [],
};

export const discussions: Discussion[] = users.map((user) => ({
  id: user.id,
  participants: [user],
  lastMessage: initialMessages[user.id]?.[initialMessages[user.id].length - 1],
  unreadCount: initialMessages[user.id]?.filter(m => m.senderId !== "me" && !m.isRead).length || 0,
}));

export const availableBots: Bot[] = [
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
      { name: "skyrock", description: "Lancer la radio Skyrock", usage: "/skyrock" },
      { name: "join", description: "Rejoindre le salon vocal", usage: "/join" },
      { name: "skip", description: "Passer à la suivante", usage: "/skip" },
      { name: "queue", description: "Voir la file d'attente", usage: "/queue" }
    ]
  },
  {
    id: "bot_youtube",
    name: "YouTube Bot",
    avatar: "https://api.dicebear.com/7.x/bottts/svg?seed=YouTube",
    description: "Diffusez des vidéos YouTube dans le salon vocal.",
    permissions: ["CONNECT", "SPEAK"],
    isOfficial: true,
    category: "Music",
    commands: [
      { name: "yt", description: "Lancer une vidéo YouTube", usage: "/yt [url/id]" },
      { name: "ytstop", description: "Arrêter la vidéo YouTube", usage: "/ytstop" },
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
      { name: "roll", description: "Lance un dé", usage: "/roll [faces]" }
    ]
  }
];
