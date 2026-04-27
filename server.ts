import express from "express";
import { createServer } from "http";
import { Server } from "socket.io";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";
import fs from "fs-extra";
import multer from "multer";
import nodemailer from "nodemailer";
import bcrypt from "bcryptjs";
import { v4 as uuidv4 } from 'uuid';
import ytdl from '@distube/ytdl-core';
import ffmpeg from 'fluent-ffmpeg';
import ffmpegPath from 'ffmpeg-static';
import passport from 'passport';
import { Strategy as GoogleStrategy } from 'passport-google-oauth20';
import session from 'express-session';
import webpush from 'web-push';

if (ffmpegPath) {
  ffmpeg.setFfmpegPath(ffmpegPath);
}

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Web Push Setup
const vapidKeys = webpush.generateVAPIDKeys();
webpush.setVapidDetails(
  'mailto:contact@fastchat.com',
  vapidKeys.publicKey,
  vapidKeys.privateKey
);

const pushSubscriptions = new Map<string, webpush.PushSubscription[]>();

const DATA_FILE = path.join(__dirname, "data.json");
const UPLOADS_DIR = path.join(__dirname, "uploads");
const OFFICIAL_SERVER_ID = "official_fastchat";

// Ensure directories exist
if (!fs.existsSync(DATA_FILE)) {
  fs.writeJsonSync(DATA_FILE, {
    registeredUsers: {},
    groups: {},
    servers: {},
    messages: [],
    tickets: []
  });
}
if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR);
}

// Multer config
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, UPLOADS_DIR);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  }
});
const upload = multer({ storage });

async function startServer() {
  const app = express();

  const httpServer = createServer(app);
  const io = new Server(httpServer, {
    cors: {
      origin: "*",
    },
  });

  const PORT = process.env.PORT ? parseInt(process.env.PORT) : 3000;

  // Load state from file
  let db;
  try {
    db = fs.readJsonSync(DATA_FILE);
  } catch (e) {
    db = { registeredUsers: {}, groups: {}, messages: [] };
  }
  
  const registeredUsers = new Map();
  if (db.registeredUsers) {
    Object.entries(db.registeredUsers).forEach(([key, value]: [string, any]) => {
      const normalizedKey = key.toLowerCase().trim();
      if (!registeredUsers.has(normalizedKey)) {
        registeredUsers.set(normalizedKey, { ...value, id: normalizedKey });
      }
    });
  }
  
  const groups = new Map(Object.entries(db.groups || {}));
  const servers = new Map(Object.entries(db.servers || {}));
  const invites = new Map(Object.entries(db.invites || {}));
  
  console.log(`[Data] Loaded ${registeredUsers.size} users, ${servers.size} servers`);
  if (servers.has(OFFICIAL_SERVER_ID)) {
    console.log(`[Data] Official server ${OFFICIAL_SERVER_ID} exists in loaded data`);
  } else {
    console.log(`[Data] Official server ${OFFICIAL_SERVER_ID} NOT found in loaded data`);
  }
  const messages: any[] = db.messages || [];
  const tickets: any[] = db.tickets || [];

  const saveData = async () => {
    try {
      await fs.writeJson(DATA_FILE, {
        registeredUsers: Object.fromEntries(registeredUsers),
        groups: Object.fromEntries(groups),
        servers: Object.fromEntries(servers),
        invites: Object.fromEntries(invites),
        messages,
        tickets
      });
      console.log(`[Server] Data saved. Users: ${registeredUsers.size}, Servers: ${servers.size}, Invites: ${invites.size}, Messages: ${messages.length}`);
    } catch (e) {
      console.error("[Server] Failed to save data", e);
    }
  };

  const defaultServerSettings = {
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
    publicUpdatesChannel: null,
    preferredLocale: "fr",
    rulesChannel: null,
    safetyAlertsChannel: null,
    discoverable: true,
  };

  // Ensure official server exists and is up to date
  const officialServerData = {
    id: OFFICIAL_SERVER_ID,
    name: "FastChat Official",
    icon: "https://api.dicebear.com/7.x/initials/svg?seed=FC&backgroundColor=5865f2",
    ownerId: "system",
    description: "Bienvenue sur le serveur officiel de FastChat ! Tout le monde y a accès.",
    isOfficial: true,
    categories: [
      {
        id: "cat_accueil",
        name: "ACCUEIL",
        channels: [
          { id: "chan_bienvenue", name: "🏠┃BIENVENUE", type: "text", description: "Bienvenue sur le serveur !" },
          { id: "chan_reglements", name: "📜┃RÈGLEMENTS", type: "text", description: "Règles du serveur" }
        ]
      },
      {
        id: "cat_infrastructure",
        name: "INFRASTRUCTURE",
        channels: [
          { id: "chan_status", name: "⚡┃STATUS-SERVER", type: "text", description: "État des services" },
          { id: "chan_support", name: "❓┃AIDE-SUPPORT", type: "text", description: "Besoin d'aide ?" },
          { id: "chan_ddos", name: "🛡️┃PROTECTION-DDOS", type: "text", description: "Informations sur la protection" }
        ]
      },
      {
        id: "cat_communaute",
        name: "COMMUNAUTÉ",
        channels: [
          { id: "chan_annonces", name: "📢┃ANNONCES", type: "text", description: "Annonces officielles" },
          { id: "chan_general", name: "💬┃GÉNÉRAL", type: "text", description: "Discutez de tout" },
          { id: "chan_media", name: "📷┃MÉDIA", type: "text", description: "Partagez vos médias" },
          { id: "chan_suggestions", name: "💡┃SUGGESTIONS", type: "text", description: "Vos idées pour FastChat" }
        ]
      },
      {
        id: "cat_gaming",
        name: "ZONE GAMING",
        channels: [
          { id: "chan_recherche", name: "🎮┃RECHERCHE-JOUEURS", type: "text", description: "Trouvez des coéquipiers" },
          { id: "chan_classements", name: "🏆┃CLASSEMENTS", type: "text", description: "Les meilleurs joueurs" },
          { id: "chan_clips", name: "🎬┃CLIPS-VIDÉOS", type: "text", description: "Vos meilleurs moments" },
          { id: "chan_vocal_gaming", name: "🔊┃VOCAL-GAMING", type: "voice", description: "Salon vocal gaming" }
        ]
      }
    ],
    roles: [
      { id: "role_everyone", name: "@everyone", color: "#99aab5", permissions: ["VIEW_CHANNEL", "SEND_MESSAGES", "READ_MESSAGE_HISTORY"], position: 0, hoist: false, mentionable: false }
    ],
    members: [],
    memberRoles: {},
    invites: [],
    bans: [],
    soundboard: [],
    bots: ["bot_mod"],
    settings: defaultServerSettings
  };

  if (!servers.has(OFFICIAL_SERVER_ID)) {
    console.log(`[Server] Creating official server ${OFFICIAL_SERVER_ID}`);
    servers.set(OFFICIAL_SERVER_ID, officialServerData);
    saveData();
  } else {
    console.log(`[Server] Updating official server ${OFFICIAL_SERVER_ID} structure`);
    // Update existing official server categories to match the new structure
    const existingServer: any = servers.get(OFFICIAL_SERVER_ID);
    existingServer.categories = officialServerData.categories;
    existingServer.name = officialServerData.name;
    existingServer.description = officialServerData.description;
    saveData();
  }

  function ensureUserInOfficialServer(user: any) {
    const server: any = servers.get(OFFICIAL_SERVER_ID);
    if (!server) {
      console.log(`[Server] Official server ${OFFICIAL_SERVER_ID} not found!`);
      return;
    }
    
    const userId = user.id.toLowerCase().trim();
    if (!server.members.includes(userId)) {
      console.log(`[Server] Adding user ${userId} to official server`);
      server.members.push(userId);
      if (!user.servers.includes(OFFICIAL_SERVER_ID)) {
        user.servers.push(OFFICIAL_SERVER_ID);
      }
      saveData();
      
      // Notify the user immediately if they are connected
      const socketId = Array.from(activeSockets.entries()).find(([_, u]) => u.id === userId)?.[0];
      if (socketId) {
        const socket = io.sockets.sockets.get(socketId);
        if (socket) {
          const userServers = Array.from(servers.values()).filter((s: any) => 
            s.members?.includes(userId)
          );
          socket.emit("servers_list", userServers);
          socket.join(OFFICIAL_SERVER_ID);
          console.log(`[Server] Pushed updated servers_list to user ${userId}`);
        }
      }
    }
  }

  // Ensure all servers have settings
  for (const [id, server] of servers.entries()) {
    if (!(server as any).settings) {
      (server as any).settings = { ...defaultServerSettings };
    }
  }

  console.log(`[Server] Loaded ${registeredUsers.size} users and ${messages.length} messages.`);

  // Active connections
  const activeSockets = new Map(); // socketId -> user
  const lastMessageTimes = new Map(); // userId -> timestamp
  const voiceParticipants = new Map(); // channelId -> Set<userId>
  const activeYoutubeStreams = new Map(); // channelId -> { stream, ffmpegProcess, queue: string[], currentUrl: string }

  // Nodemailer transporter
  const transporter = nodemailer.createTransport({
    host: 'smtp.gmail.com',
    port: 465,
    secure: true, // use SSL
    auth: {
      user: process.env.EMAIL_USER || 'servicefastchat@gmail.com',
      pass: (process.env.EMAIL_PASS || 'ggzc jklk vrvo zgvu').replace(/\s/g, '')
    },
    connectionTimeout: 10000,
    greetingTimeout: 10000,
    socketTimeout: 10000
  });

  // Serve uploads statically
  app.use("/uploads", express.static(UPLOADS_DIR));
  app.use(express.json({ limit: '50mb' }));
  app.use(express.urlencoded({ limit: '50mb', extended: true }));

  // API Routes
  app.get("/api/vapid-public-key", (req, res) => {
    res.send(vapidKeys.publicKey);
  });

  app.post("/api/subscribe", (req, res) => {
    const { subscription, userId } = req.body;
    if (!subscription || !userId) {
      return res.status(400).json({ error: "Missing subscription or userId" });
    }
    const userSubs = pushSubscriptions.get(userId) || [];
    // Check if subscription already exists
    const exists = userSubs.some(sub => sub.endpoint === subscription.endpoint);
    if (!exists) {
      userSubs.push(subscription);
      pushSubscriptions.set(userId, userSubs);
    }
    res.status(201).json({});
  });

  app.post("/api/upload", upload.single("file"), (req, res) => {
    if (!req.file) return res.status(400).json({ error: "No file uploaded" });
    const fileUrl = `/uploads/${req.file.filename}`;
    res.json({ url: fileUrl });
  });

  app.post("/api/mistral", async (req, res) => {
    try {
      const { prompt, history } = req.body;
      console.log("[Server] Mistral request received, key present:", !!process.env.MISTRAL_API_KEY);
      
      const response = await fetch("https://api.mistral.ai/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${process.env.MISTRAL_API_KEY}`
        },
        body: JSON.stringify({
          model: "mistral-large-latest",
          messages: [
            { role: "system", content: "Tu es FastAI, un assistant intelligent expert de cette application de messagerie." },
            ...history,
            { role: "user", content: prompt }
          ]
        })
      });
      
      const data = await response.json();
      console.log("[Server] Mistral response:", JSON.stringify(data));
      
      if (!response.ok) {
        throw new Error(`Mistral API error: ${JSON.stringify(data)}`);
      }
      
      res.json(data);
    } catch (error) {
      console.error("[Server] Mistral error:", error);
      res.status(500).json({ error: "Erreur lors de la communication avec Mistral." });
    }
  });

  app.post("/api/register", async (req, res) => {
    try {
      const { email: rawEmail, password, name, avatar } = req.body;
      if (!rawEmail || !password) {
        return res.status(400).json({ error: "Email et mot de passe requis." });
      }

      const email = rawEmail.toLowerCase().trim();
      if (registeredUsers.has(email)) {
        return res.status(400).json({ error: "Cet email est déjà utilisé." });
      }

      const hashedPassword = await bcrypt.hash(password, 10);
      const user = {
        id: email,
        email,
        password: hashedPassword,
        name: name || email.split('@')[0],
        avatar: avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${email}`,
        status: "offline",
        role: "user",
        badges: [],
        friends: [],
        blockedUsers: [],
        servers: [],
        diamonds: 500, // Give 500 diamonds to new users
        isBanned: false,
        createdAt: new Date().toISOString()
      };

      registeredUsers.set(email, user);
      ensureUserInOfficialServer(user);
      saveData();
      res.json({ success: true, message: "Compte créé avec succès. Vous pouvez maintenant vous connecter." });
    } catch (error) {
      console.error("[Server] Registration error:", error);
      res.status(500).json({ error: "Erreur lors de la création du compte." });
    }
  });

  app.post("/api/login", async (req, res) => {
    try {
      const { email: rawEmail, password } = req.body;
      console.log(`[Login] Attempt for email: ${rawEmail}`);
      
      if (!rawEmail || !password) {
        return res.status(400).json({ error: "Email et mot de passe requis." });
      }

      const email = rawEmail.toLowerCase().trim();
      const ip = req.headers['x-forwarded-for'] || req.socket.remoteAddress;
      
      const user: any = registeredUsers.get(email);
      if (!user) {
        console.log(`[Login] User not found: ${email}`);
        return res.status(401).json({ error: "Identifiants incorrects." });
      }

      if (!user.password) {
        console.log(`[Login] User has no password set: ${email}`);
        return res.status(401).json({ error: "Identifiants incorrects." });
      }

      if (user.isBanned) {
        return res.status(403).json({ error: "Votre compte a été banni par un administrateur." });
      }

      let isPasswordValid = false;
      try {
        isPasswordValid = await bcrypt.compare(password, user.password);
      } catch (e) {
        console.log(`[Login] Bcrypt compare failed for ${email}, might be plain text.`);
      }

      if (!isPasswordValid) {
        // Check if it's a plain text password (migration)
        if (password === user.password) {
          console.log(`[Login] Plain text password match for: ${email}. Hashing now.`);
          user.password = await bcrypt.hash(password, 10);
          registeredUsers.set(email, user);
          saveData();
          isPasswordValid = true;
        } else {
          console.log(`[Login] Invalid password for: ${email}`);
          return res.status(401).json({ error: "Identifiants incorrects." });
        }
      }

      // 3FA REMOVED - Direct login
      console.log(`[Login] Successful login for: ${email}`);
      ensureUserInOfficialServer(user);
      const { password: _, ...userWithoutPassword } = user;
      res.json(userWithoutPassword);
    } catch (error) {
      console.error("[Server] Login error:", error);
      res.status(500).json({ error: "Erreur lors de la connexion." });
    }
  });

  app.post("/api/user/update", async (req, res) => {
    try {
      const { email, updates } = req.body;
      if (!email) {
        return res.status(400).json({ error: "Email requis." });
      }

      const normalizedEmail = email.toLowerCase().trim();
      const user = registeredUsers.get(normalizedEmail);
      if (!user) {
        return res.status(404).json({ error: "Utilisateur non trouvé." });
      }

      // Update user object
      const updatedUser = { ...user, ...updates };
      registeredUsers.set(normalizedEmail, updatedUser);
      saveData();

      // Return user without password
      const { password: _, ...userWithoutPassword } = updatedUser;
      
      // Notify all connected sockets for this user to update their state
      for (const [sid, u] of activeSockets.entries()) {
        if (u.id === normalizedEmail) {
          io.to(sid).emit("user_updated", userWithoutPassword);
        }
      }

      res.json(userWithoutPassword);
    } catch (error) {
      console.error("[Server] User update error:", error);
      res.status(500).json({ error: "Erreur lors de la mise à jour du profil." });
    }
  });

  app.post("/api/user/change-password", async (req, res) => {
    try {
      const { email, currentPassword, newPassword } = req.body;
      if (!email || !currentPassword || !newPassword) {
        return res.status(400).json({ error: "Tous les champs sont requis." });
      }

      const normalizedEmail = email.toLowerCase().trim();
      const user = registeredUsers.get(normalizedEmail);
      if (!user) {
        return res.status(404).json({ error: "Utilisateur non trouvé." });
      }

      const isPasswordValid = await bcrypt.compare(currentPassword, user.password);
      if (!isPasswordValid) {
        return res.status(401).json({ error: "Mot de passe actuel incorrect." });
      }

      const hashedPassword = await bcrypt.hash(newPassword, 10);
      user.password = hashedPassword;
      saveData();

      res.json({ success: true });
    } catch (error) {
      console.error("[Server] Password change error:", error);
      res.status(500).json({ error: "Erreur lors du changement de mot de passe." });
    }
  });

  app.post("/api/tickets", (req, res) => {
    try {
      const { subject, message, userId, creator, priority, status } = req.body;
      if (!subject || !message) {
        return res.status(400).json({ error: "Sujet et message requis." });
      }

      const newTicket = {
        id: 'TKT-' + Math.random().toString(36).substr(2, 9).toUpperCase(),
        subject,
        message,
        userId: userId || 'anonymous',
        creator: creator || 'Anonyme',
        status: status || 'open',
        priority: priority || 'medium',
        createdAt: new Date().toISOString()
      };

      tickets.push(newTicket);
      saveData();
      
      // Notify admins via socket if needed
      io.emit("new_ticket", newTicket);

      res.json({ success: true, ticket: newTicket });
    } catch (error) {
      console.error("[Server] Ticket error:", error);
      res.status(500).json({ error: "Erreur lors de la création du ticket." });
    }
  });

  app.get("/api/admin/stats", (req, res) => {
    res.json({
      totalUsers: registeredUsers.size,
      totalGroups: groups.size,
      totalMessages: messages.length,
      onlineUsers: activeSockets.size,
      totalTickets: tickets.length,
      openTickets: tickets.filter(t => t.status === 'open').length,
      serverUptime: process.uptime(),
      memoryUsage: process.memoryUsage().heapUsed,
    });
  });

  app.get("/api/admin/users", (req, res) => {
    res.json(Array.from(registeredUsers.values()));
  });

  app.post("/api/user/deactivate", (req, res) => {
    const { email } = req.body;
    if (!email) return res.status(400).json({ error: "Email requis." });
    const normalizedEmail = email.toLowerCase().trim();
    const user: any = registeredUsers.get(normalizedEmail);
    if (user) {
      user.status = "offline";
      user.isActive = false;
      saveData();
      res.json({ success: true });
    } else {
      res.status(404).json({ error: "Utilisateur non trouvé." });
    }
  });

  app.post("/api/admin/ban", (req, res) => {
    const { userId: rawUserId } = req.body;
    if (!rawUserId) return res.status(400).json({ error: "ID utilisateur requis." });
    const userId = rawUserId.toLowerCase().trim();
    const user: any = registeredUsers.get(userId);
    if (user) {
      user.isBanned = true;
      user.status = "offline";
      saveData();
      
      // Disconnect user if online
      for (const [sid, u] of activeSockets.entries()) {
        if (u.id === userId) {
          io.to(sid).emit("banned");
          io.sockets.sockets.get(sid)?.disconnect();
          activeSockets.delete(sid);
        }
      }
      io.emit("users_list", Array.from(registeredUsers.values()));
      res.json({ success: true });
    } else {
      res.status(404).json({ error: "User not found" });
    }
  });

  app.post("/api/admin/unban", (req, res) => {
    const { userId: rawUserId } = req.body;
    if (!rawUserId) return res.status(400).json({ error: "ID utilisateur requis." });
    const userId = rawUserId.toLowerCase().trim();
    const user: any = registeredUsers.get(userId);
    if (user) {
      user.isBanned = false;
      saveData();
      io.emit("users_list", Array.from(registeredUsers.values()));
      res.json({ success: true });
    } else {
      res.status(404).json({ error: "User not found" });
    }
  });

  app.post("/api/admin/verify", (req, res) => {
    const { userId: rawUserId } = req.body;
    if (!rawUserId) return res.status(400).json({ error: "ID utilisateur requis." });
    const userId = rawUserId.toLowerCase().trim();
    const user: any = registeredUsers.get(userId);
    if (user) {
      user.badges = Array.from(new Set([...(user.badges || []), "VERIFIED"]));
      saveData();
      io.emit("users_list", Array.from(registeredUsers.values()));
      res.json({ success: true });
    } else {
      res.status(404).json({ error: "User not found" });
    }
  });

  // Socket.io logic
  const hasPermission = (server: any, userId: string, permission: string) => {
    if (server.ownerId === userId) return true;
    const userRoles = server.memberRoles?.[userId] || [];
    const roles = (server.roles || []).filter((r: any) => userRoles.includes(r.id) || r.id === 'role_everyone');
    return roles.some((r: any) => (r.permissions || []).includes(permission) || (r.permissions || []).includes('ADMINISTRATOR'));
  };

  io.on("connection", (socket) => {
    socket.on("join", (user) => {
      if (!user || !user.id) return;
      const userId = user.id.toLowerCase().trim();
      console.log(`[Socket] User ${userId} joined`);
      
      const regUser: any = registeredUsers.get(userId);
      if (regUser?.isBanned) {
        socket.emit("error", "Vous êtes banni.");
        socket.disconnect();
        return;
      }
      activeSockets.set(socket.id, { ...user, id: userId });
      socket.join(userId); // Join personal room for DMs
      
      if (regUser) {
        console.log(`[Socket] Ensuring official server for ${userId}`);
        ensureUserInOfficialServer(regUser);
        regUser.status = "online";
        registeredUsers.set(userId, regUser);
        
        // Join server rooms
        if (regUser.servers) {
          regUser.servers.forEach((serverId: string) => {
            socket.join(serverId);
          });
        }
      }
      
      // Send history to the user
      socket.emit("message_history", messages.filter(m => {
        const isSender = m.senderId === userId;
        const isReceiver = m.receiverId === userId;
        const isGroup = m.receiverId && m.receiverId.startsWith('group_');
        const isServerMessage = m.serverId && regUser?.servers?.includes(m.serverId);
        return isSender || isReceiver || isGroup || isServerMessage;
      }));
      
      // Send servers list (only those the user is a member of)
      const userServers = Array.from(servers.values()).filter((s: any) => 
        s.members?.includes(userId)
      );
      console.log(`[Socket] Sending ${userServers.length} servers to ${userId}`);
      socket.emit("servers_list", userServers);
      
      // Send current voice participants
      const voiceState: Record<string, string[]> = {};
      voiceParticipants.forEach((users, channelId) => {
        voiceState[channelId] = Array.from(users);
      });
      socket.emit("voice_participants_list", voiceState);
      
      io.emit("user_status_change", { userId: userId, status: "online" });
      io.emit("users_list", Array.from(registeredUsers.values()));
    });

    socket.on("send_message", (data) => {
      const userId = data.senderId.toLowerCase().trim();
      
      // Anti-spam: Max 1 message per 0.5 seconds
      const now = Date.now();
      const lastTime = lastMessageTimes.get(userId) || 0;
      if (now - lastTime < 500) {
        socket.emit("error", "Veuillez ne pas spammer. Attendez un peu.");
        return;
      }
      lastMessageTimes.set(userId, now);

      // Award diamonds: 0.5 per message
      const user = registeredUsers.get(userId);
      if (user) {
        user.diamonds = (user.diamonds || 0) + 0.5;
        // Notify the user of their new diamond balance
        const { password: _, ...userWithoutPassword } = user;
        socket.emit("user_updated", userWithoutPassword);
      }

      const message = {
        ...data,
        id: Math.random().toString(36).substr(2, 9),
        timestamp: new Date(),
        status: "sent",
        type: data.type || "text",
      };
      console.log("[Server] Received message:", JSON.stringify(message));
      messages.push(message);
      saveData();
      io.emit("new_message", message);

      // Send push notifications
      const senderName = user?.name || "Un utilisateur";
      let notificationTitle = `Nouveau message de ${senderName}`;
      let notificationBody = message.type === 'text' ? message.content : `A envoyé un message ${message.type}`;
      let notificationUrl = '/';
      let targetUserIds: string[] = [];

      if (message.receiverId) {
        targetUserIds.push(message.receiverId);
        notificationUrl = `/dm/${userId}`;
      } else if (message.groupId) {
        const group = groups.get(message.groupId) as any;
        if (group) {
          notificationTitle = `Nouveau message dans ${group.name || 'un groupe'}`;
          targetUserIds = group.participants.map((p: any) => p.id).filter((id: string) => id !== userId);
          notificationUrl = `/group/${message.groupId}`;
        }
      } else if (message.serverId && message.channelId) {
        const server = servers.get(message.serverId) as any;
        if (server) {
          let channel = null;
          if (server.categories) {
            for (const cat of server.categories) {
              const found = cat.channels?.find((c: any) => c.id === message.channelId);
              if (found) {
                channel = found;
                break;
              }
            }
          }
          notificationTitle = `Nouveau message dans ${server.name} #${channel?.name || 'général'}`;
          targetUserIds = server.members.map((m: any) => m.userId).filter((id: string) => id !== userId);
          notificationUrl = `/server/${message.serverId}/${message.channelId}`;
        }
      }

      // Send to all target users
      targetUserIds.forEach(targetId => {
        const subs = pushSubscriptions.get(targetId);
        if (subs && subs.length > 0) {
          const payload = JSON.stringify({
            title: notificationTitle,
            body: notificationBody,
            url: notificationUrl
          });
          
          subs.forEach((sub, index) => {
            webpush.sendNotification(sub, payload).catch(error => {
              console.error('Error sending push notification:', error);
              if (error.statusCode === 404 || error.statusCode === 410) {
                // Subscription has expired or is no longer valid
                subs.splice(index, 1);
                pushSubscriptions.set(targetId, subs);
              }
            });
          });
        }
      });
    });

    socket.on("delete_message", (messageId) => {
      const index = messages.findIndex(m => m.id === messageId);
      if (index !== -1) {
        messages[index].isDeleted = true;
        messages[index].content = "Ce message a été supprimé";
        saveData();
        io.emit("message_deleted", messageId);
      }
    });

    // Voice Call Signaling
    socket.on('call_user', ({ userToCall, signalData, from, name, video }) => {
      let targetSocketId = null;
      for (const [sid, u] of activeSockets.entries()) {
        if (u.id === userToCall) {
          targetSocketId = sid;
          break;
        }
      }
      if (targetSocketId) {
        io.to(targetSocketId).emit('incoming_call', { signal: signalData, from, name, video });
      }
    });

    socket.on('answer_call', (data) => {
      let targetSocketId = null;
      for (const [sid, u] of activeSockets.entries()) {
        if (u.id === data.to) {
          targetSocketId = sid;
          break;
        }
      }
      if (targetSocketId) {
        io.to(targetSocketId).emit('call_accepted', data.signal);
      }
    });

    socket.on('end_call', (data) => {
      let targetSocketId = null;
      for (const [sid, u] of activeSockets.entries()) {
        if (u.id === data.to) {
          targetSocketId = sid;
          break;
        }
      }
      if (targetSocketId) {
        io.to(targetSocketId).emit('call_ended');
      }
    });

    socket.on("add_friend", (data) => {
      const { userId, friendId } = data;
      const user: any = registeredUsers.get(userId);
      const friend: any = registeredUsers.get(friendId);
      if (user && friend) {
        // If friend already sent a request, accept it
        if (user.pendingFriendRequests?.includes(friendId)) {
          user.friends = Array.from(new Set([...(user.friends || []), friendId]));
          friend.friends = Array.from(new Set([...(friend.friends || []), userId]));
          user.pendingFriendRequests = user.pendingFriendRequests.filter((id: string) => id !== friendId);
          friend.sentFriendRequests = friend.sentFriendRequests?.filter((id: string) => id !== userId);
        } else {
          // Send request
          friend.pendingFriendRequests = Array.from(new Set([...(friend.pendingFriendRequests || []), userId]));
          user.sentFriendRequests = Array.from(new Set([...(user.sentFriendRequests || []), friendId]));
        }
        saveData();
        
        // Notify both users of their update
        for (const [sid, u] of activeSockets.entries()) {
          if (u.id === userId) io.to(sid).emit("user_updated", user);
          if (u.id === friendId) io.to(sid).emit("user_updated", friend);
        }
        
        io.emit("users_list", Array.from(registeredUsers.values()));
      }
    });

    socket.on("accept_friend", (data) => {
      const { userId, friendId } = data;
      const user: any = registeredUsers.get(userId);
      const friend: any = registeredUsers.get(friendId);
      if (user && friend) {
        user.friends = Array.from(new Set([...(user.friends || []), friendId]));
        friend.friends = Array.from(new Set([...(friend.friends || []), userId]));
        user.pendingFriendRequests = (user.pendingFriendRequests || []).filter((id: string) => id !== friendId);
        friend.sentFriendRequests = (friend.sentFriendRequests || []).filter((id: string) => id !== userId);
        saveData();
        
        for (const [sid, u] of activeSockets.entries()) {
          if (u.id === userId) io.to(sid).emit("user_updated", user);
          if (u.id === friendId) io.to(sid).emit("user_updated", friend);
        }
        io.emit("users_list", Array.from(registeredUsers.values()));
      }
    });

    socket.on("decline_friend", (data) => {
      const { userId, friendId } = data;
      const user: any = registeredUsers.get(userId);
      const friend: any = registeredUsers.get(friendId);
      if (user && friend) {
        // Handle declining a received request
        user.pendingFriendRequests = (user.pendingFriendRequests || []).filter((id: string) => id !== friendId);
        friend.sentFriendRequests = (friend.sentFriendRequests || []).filter((id: string) => id !== userId);
        
        // Handle canceling a sent request
        user.sentFriendRequests = (user.sentFriendRequests || []).filter((id: string) => id !== friendId);
        friend.pendingFriendRequests = (friend.pendingFriendRequests || []).filter((id: string) => id !== userId);
        
        saveData();
        
        for (const [sid, u] of activeSockets.entries()) {
          if (u.id === userId) io.to(sid).emit("user_updated", user);
          if (u.id === friendId) io.to(sid).emit("user_updated", friend);
        }
        io.emit("users_list", Array.from(registeredUsers.values()));
      }
    });

    socket.on("remove_friend", (data) => {
      const { userId, friendId } = data;
      const user: any = registeredUsers.get(userId);
      const friend: any = registeredUsers.get(friendId);
      if (user && friend) {
        user.friends = (user.friends || []).filter((id: string) => id !== friendId);
        friend.friends = (friend.friends || []).filter((id: string) => id !== userId);
        saveData();
        
        for (const [sid, u] of activeSockets.entries()) {
          if (u.id === userId) io.to(sid).emit("user_updated", user);
          if (u.id === friendId) io.to(sid).emit("user_updated", friend);
        }
        io.emit("users_list", Array.from(registeredUsers.values()));
      }
    });

    socket.on("ban_user", (userId) => {
      const user: any = registeredUsers.get(userId);
      if (user) {
        user.isBanned = true;
        saveData();
        
        // Disconnect the banned user
        for (const [sid, u] of activeSockets.entries()) {
          if (u.id === userId) {
            io.to(sid).emit("banned");
            const userSocket = io.sockets.sockets.get(sid);
            if (userSocket) {
              userSocket.disconnect(true);
            }
          }
        }
        io.emit("users_list", Array.from(registeredUsers.values()));
      }
    });

    socket.on("unban_user", (userId) => {
      const user: any = registeredUsers.get(userId);
      if (user) {
        user.isBanned = false;
        saveData();
        io.emit("users_list", Array.from(registeredUsers.values()));
      }
    });

    socket.on("ban_user", (userId) => {
      const user: any = registeredUsers.get(userId);
      if (user) {
        user.isBanned = true;
        saveData();
        
        // Disconnect the banned user
        for (const [sid, u] of activeSockets.entries()) {
          if (u.id === userId) {
            io.to(sid).emit("banned");
            const userSocket = io.sockets.sockets.get(sid);
            if (userSocket) {
              userSocket.disconnect(true);
            }
          }
        }
        io.emit("users_list", Array.from(registeredUsers.values()));
      }
    });

    socket.on("unban_user", (userId) => {
      const user: any = registeredUsers.get(userId);
      if (user) {
        user.isBanned = false;
        saveData();
        io.emit("users_list", Array.from(registeredUsers.values()));
      }
    });

    socket.on("update_profile", (data) => {
      const { userId, updates } = data;
      const user: any = registeredUsers.get(userId);
      if (user) {
        Object.assign(user, updates);
        saveData();
        
        // Notify the user of their update
        for (const [sid, u] of activeSockets.entries()) {
          if (u.id === userId) io.to(sid).emit("user_updated", user);
        }
        
        io.emit("users_list", Array.from(registeredUsers.values()));
      }
    });

    socket.on("create_group", (groupData) => {
      const groupId = "group_" + Math.random().toString(36).substr(2, 9);
      const group = { ...groupData, id: groupId, type: 'group' };
      groups.set(groupId, group);
      saveData();
      io.emit("new_group", group);
    });

    socket.on("create_server", (serverData) => {
      const owner = registeredUsers.get(serverData.ownerId);
      if (owner && (owner.servers || []).length >= 10) {
        socket.emit("error", "Vous avez atteint la limite de 10 serveurs.");
        return;
      }

      const serverId = "server_" + Math.random().toString(36).substr(2, 9);
      const server = { 
        ...serverData, 
        id: serverId, 
        categories: serverData.categories || [],
        roles: serverData.roles || [
          { 
            id: 'role_everyone', 
            name: '@everyone', 
            color: '#99AAB5', 
            permissions: ['SEND_MESSAGES', 'READ_MESSAGE_HISTORY', 'CONNECT', 'SPEAK', 'USE_VAD'],
            position: 0,
            hoist: false,
            mentionable: false
          }
        ],
        members: [serverData.ownerId],
        memberRoles: {
          [serverData.ownerId]: [] // Owner doesn't need roles but can have them
        },
        bots: ["bot_mod", "bot_music", "bot_fun"],
        invites: [],
        bans: [],
        settings: serverData.settings || { ...defaultServerSettings }
      };
      servers.set(serverId, server);
      
      if (owner) {
        owner.servers = Array.from(new Set([...(owner.servers || []), serverId]));
      }
      
      saveData();
      socket.emit("server_created", server);
      socket.emit("user_updated", owner);
    });

    socket.on("delete_server", (serverId) => {
      const server: any = servers.get(serverId);
      if (server) {
        // Remove server from all members' lists
        server.members.forEach((userId: string) => {
          const user: any = registeredUsers.get(userId);
          if (user && user.servers) {
            user.servers = user.servers.filter((id: string) => id !== serverId);
          }
        });
        
        servers.delete(serverId);
        saveData();
        io.emit("server_deleted", serverId);
        
        // Notify all members
        server.members.forEach((userId: string) => {
          const user: any = registeredUsers.get(userId);
          if (user) {
            for (const [sid, u] of activeSockets.entries()) {
              if (u.id === userId) io.to(sid).emit("user_updated", user);
            }
          }
        });
      }
    });

    socket.on("update_server", (data) => {
      const { serverId, updates } = data;
      const server: any = servers.get(serverId);
      if (server) {
        Object.assign(server, updates);
        saveData();
        io.to(serverId).emit("server_updated", server);
      }
    });

    socket.on("create_forum_thread", (data) => {
      const { serverId, channelId, title, content, tags, authorId } = data;
      const server: any = servers.get(serverId);
      if (server) {
        const channel = server.categories.flatMap((c: any) => c.channels).find((ch: any) => ch.id === channelId);
        if (channel && channel.type === 'forum') {
          const newThread = {
            id: Math.random().toString(36).substr(2, 9),
            title,
            content,
            authorId,
            createdAt: new Date().toISOString(),
            tags: tags || [],
            messages: [],
            isPinned: false,
            isLocked: false,
            views: 0
          };
          if (!channel.threads) channel.threads = [];
          channel.threads.push(newThread);
          saveData();
          io.to(serverId).emit("forum_thread_created", { channelId, thread: newThread });
        }
      }
    });

    socket.on("create_forum_post", (data) => {
      const { serverId, channelId, threadId, content, authorId } = data;
      const server: any = servers.get(serverId);
      if (server) {
        const channel = server.categories.flatMap((c: any) => c.channels).find((ch: any) => ch.id === channelId);
        if (channel && channel.type === 'forum') {
          const thread = channel.threads?.find((t: any) => t.id === threadId);
          if (thread) {
            const newPost = {
              id: Math.random().toString(36).substr(2, 9),
              content,
              authorId,
              createdAt: new Date().toISOString()
            };
            if (!thread.messages) thread.messages = [];
            thread.messages.push(newPost);
            saveData();
            io.to(serverId).emit("forum_post_created", { channelId, threadId, post: newPost });
          }
        }
      }
    });

    socket.on("create_channel", (data) => {
      const { serverId, categoryId, channel } = data;
      const server: any = servers.get(serverId);
      if (server) {
        const category = server.categories.find((c: any) => c.id === categoryId);
        if (category) {
          const newChannel = {
            ...channel,
            id: "channel_" + Math.random().toString(36).substr(2, 9),
            messages: []
          };
          category.channels.push(newChannel);
          saveData();
          io.to(serverId).emit("server_updated", server);
        }
      }
    });

    socket.on("delete_category", (data) => {
      const { serverId, categoryId, userId } = data;
      const server: any = servers.get(serverId);
      if (server && server.ownerId === userId) {
        server.categories = server.categories.filter((cat: any) => cat.id !== categoryId);
        saveData();
        io.to(serverId).emit("server_updated", server);
      }
    });

    socket.on("create_invite", (data) => {
      const { serverId, userId, maxAge, maxUses } = data;
      const server: any = servers.get(serverId);
      if (server) {
        const invite = {
          id: 'inv_' + Math.random().toString(36).substr(2, 9),
          code: Math.random().toString(36).substr(2, 6).toUpperCase(),
          serverId,
          createdBy: userId,
          uses: 0,
          maxAge: maxAge || 0, // 0 = never
          maxUses: maxUses || 0, // 0 = unlimited
          createdAt: new Date().toISOString()
        };
        server.invites = [...(server.invites || []), invite];
        saveData();
        io.to(serverId).emit("server_updated", server);
        socket.emit("invite_created", invite);
      }
    });

    socket.on("delete_invite", (data) => {
      const { serverId, inviteId } = data;
      const server: any = servers.get(serverId);
      if (server) {
        server.invites = (server.invites || []).filter((i: any) => i.id !== inviteId);
        saveData();
        io.to(serverId).emit("server_updated", server);
      }
    });

    socket.on("upload_emoji", (data) => {
      const { serverId, emoji } = data;
      const server: any = servers.get(serverId);
      if (server) {
        const newEmoji = {
          ...emoji,
          id: "emoji_" + Math.random().toString(36).substr(2, 9)
        };
        server.emojis = [...(server.emojis || []), newEmoji];
        saveData();
        io.to(serverId).emit("server_updated", server);
      }
    });

    socket.on("delete_emoji", (data) => {
      const { serverId, emojiId } = data;
      const server: any = servers.get(serverId);
      if (server) {
        server.emojis = (server.emojis || []).filter((e: any) => e.id !== emojiId);
        saveData();
        io.to(serverId).emit("server_updated", server);
      }
    });

    socket.on("add_audit_log", (data) => {
      const { serverId, entry } = data;
      const server: any = servers.get(serverId);
      if (server) {
        const newEntry = {
          ...entry,
          id: "log_" + Math.random().toString(36).substr(2, 9),
          timestamp: new Date().toISOString()
        };
        server.auditLog = [newEntry, ...(server.auditLog || [])].slice(0, 100);
        saveData();
        io.to(serverId).emit("server_updated", server);
      }
    });

    socket.on("join_server", (data) => {
      let { inviteCode, userId } = data;
      
      // Extract code from URL if provided
      if (inviteCode.includes('/')) {
        inviteCode = inviteCode.split('/').filter(Boolean).pop() || inviteCode;
      }

      let targetServer: any = null;
      let targetInvite: any = null;
      for (const s of servers.values() as any) {
        const invite = s.invites?.find((inv: any) => inv.code === inviteCode);
        if (invite) {
          targetServer = s;
          targetInvite = invite;
          break;
        }
      }

      if (targetServer && targetInvite) {
        // Check bans
        if (targetServer.bans?.includes(userId)) {
          socket.emit("error", "Vous êtes banni de ce serveur.");
          return;
        }

        // Check expiration
        if (targetInvite.maxAge > 0) {
          const createdAt = new Date(targetInvite.createdAt).getTime();
          const now = new Date().getTime();
          if (now - createdAt > targetInvite.maxAge * 1000) {
            socket.emit("error", "Ce code d'invitation a expiré.");
            return;
          }
        }

        // Check usage limits
        if (targetInvite.maxUses > 0 && targetInvite.uses >= targetInvite.maxUses) {
          socket.emit("error", "Ce code d'invitation a atteint sa limite d'utilisation.");
          return;
        }

        // Increment uses
        targetInvite.uses = (targetInvite.uses || 0) + 1;

        targetServer.members = Array.from(new Set([...(targetServer.members || []), userId]));
        const user = registeredUsers.get(userId);
        if (user) {
          user.servers = Array.from(new Set([...(user.servers || []), targetServer.id]));
        }
        saveData();
        io.to(targetServer.id).emit("server_updated", targetServer);
        socket.join(targetServer.id);
        socket.emit("user_updated", user);
        socket.emit("server_joined", targetServer.id);
      } else {
        socket.emit("error", "Code d'invitation invalide.");
      }
    });

    socket.on("ban_server_user", (data) => {
      const { serverId, userId, bannerId, reason } = data;
      const server: any = servers.get(serverId);
      if (server && server.ownerId === bannerId) {
        server.members = (server.members || []).filter((id: string) => id !== userId);
        
        // Ensure bans is an array of objects
        const existingBans = server.bans || [];
        const isAlreadyBanned = existingBans.some((b: any) => typeof b === 'string' ? b === userId : b.userId === userId);
        
        if (!isAlreadyBanned) {
          server.bans = [...existingBans, {
            userId,
            reason: reason || "Aucune raison spécifiée",
            timestamp: new Date(),
            bannedBy: bannerId
          }];
        }
        
        const user = registeredUsers.get(userId);
        if (user) {
          user.servers = (user.servers || []).filter((id: string) => id !== serverId);
        }
        saveData();
        io.to(serverId).emit("server_updated", server);
        // Notify banned user if online
        for (const [sid, u] of activeSockets.entries()) {
          if (u.id === userId) {
            io.to(sid).emit("user_updated", user);
            io.to(sid).emit("error", `Vous avez été banni du serveur ${server.name}.`);
          }
        }
      }
    });

    socket.on("unban_server_user", (data) => {
      const { serverId, userId, adminId } = data;
      const server: any = servers.get(serverId);
      if (server && server.ownerId === adminId) {
        server.bans = (server.bans || []).filter((b: any) => typeof b === 'string' ? b !== userId : b.userId !== userId);
        saveData();
        io.to(serverId).emit("server_updated", server);
      }
    });

    socket.on("delete_server", (data) => {
      const serverId = typeof data === 'string' ? data : data.serverId;
      const userId = typeof data === 'string' ? null : data.userId;
      const server: any = servers.get(serverId);
      
      if (server && (!userId || server.ownerId === userId)) {
        // Remove server from all members' lists
        for (const memberId of server.members) {
          const user = registeredUsers.get(memberId);
          if (user) {
            user.servers = (user.servers || []).filter((id: string) => id !== serverId);
          }
        }
        servers.delete(serverId);
        saveData();
        io.emit("server_deleted", serverId);
        // Update all users who were members
        for (const [sid, u] of activeSockets.entries()) {
          const user = registeredUsers.get(u.id);
          io.to(sid).emit("user_updated", user);
        }
      }
    });

    socket.on("speaking_state", ({ serverId, channelId, userId, isSpeaking }) => {
      io.emit("user_speaking", { serverId, channelId, userId, isSpeaking });
    });

    socket.on("voice_data", (data) => {
      // Broadcast to everyone in the voice channel room except the sender
      socket.to(`voice_${data.channelId}`).emit("voice_data", data);
    });

    socket.on("play_sound", (data) => {
      const { serverId, soundId, url } = data;
      // Broadcast to everyone in the server or specific voice channel if we had that info
      // For now, broadcast to the server room
      io.to(serverId).emit("play_sound", { serverId, soundId, url, userId: activeSockets.get(socket.id)?.id });
    });

    socket.on("screen_data", (data) => {
      socket.to(`voice_${data.channelId}`).emit("screen_data", data);
    });

    socket.on("private_call", (data) => {
      const { to, from, type } = data;
      // Find target socket
      for (const [sid, u] of activeSockets.entries()) {
        if (u.id === to) {
          io.to(sid).emit("private_call", { from, type });
          break;
        }
      }
    });

    socket.on("accept_call", (data) => {
      const { to, from } = data;
      for (const [sid, u] of activeSockets.entries()) {
        if (u.id === to) {
          io.to(sid).emit("call_accepted", { from });
          break;
        }
      }
    });

    socket.on("reject_call", (data) => {
      const { to } = data;
      for (const [sid, u] of activeSockets.entries()) {
        if (u.id === to) {
          io.to(sid).emit("call_rejected");
          break;
        }
      }
    });

    socket.on("end_call", (data) => {
      const { to } = data;
      for (const [sid, u] of activeSockets.entries()) {
        if (u.id === to) {
          io.to(sid).emit("call_ended");
          break;
        }
      }
    });

    socket.on("update_role", (data) => {
      const { serverId, roleId, roleData, adminId } = data;
      const server: any = servers.get(serverId);
      if (server && hasPermission(server, adminId, 'MANAGE_ROLES')) {
        server.roles = (server.roles || []).map((r: any) => 
          r.id === roleId ? { ...r, ...roleData } : r
        );
        saveData();
        io.to(serverId).emit("server_updated", server);
      }
    });

    socket.on("delete_role", (data) => {
      const { serverId, roleId, adminId } = data;
      const server: any = servers.get(serverId);
      if (server && hasPermission(server, adminId, 'MANAGE_ROLES')) {
        server.roles = (server.roles || []).filter((r: any) => r.id !== roleId);
        saveData();
        io.to(serverId).emit("server_updated", server);
      }
    });

    socket.on("delete_channel", (data) => {
      const { serverId, channelId, userId } = data;
      const server: any = servers.get(serverId);
      if (server && server.ownerId === userId) {
        server.categories = server.categories.map((cat: any) => ({
          ...cat,
          channels: cat.channels.filter((ch: any) => ch.id !== channelId)
        }));
        saveData();
        io.to(serverId).emit("server_updated", server);
      }
    });

    socket.on("create_role", (data) => {
      const { serverId, roleData, userId } = data;
      const server: any = servers.get(serverId);
      if (server && hasPermission(server, userId, 'MANAGE_ROLES')) {
        const newRole = {
          id: 'role_' + Math.random().toString(36).substr(2, 9),
          position: (server.roles || []).length,
          hoist: false,
          mentionable: false,
          permissions: [],
          ...roleData
        };
        server.roles = [...(server.roles || []), newRole];
        saveData();
        io.to(serverId).emit("server_updated", server);
      }
    });

    socket.on("reorder_roles", (data) => {
      const { serverId, roles, userId } = data;
      const server: any = servers.get(serverId);
      if (server && hasPermission(server, userId, 'MANAGE_ROLES')) {
        server.roles = roles;
        saveData();
        io.to(serverId).emit("server_updated", server);
      }
    });

    socket.on("assign_role", (data) => {
      const { serverId, userId, roleId, adminId } = data;
      console.log(`[AssignRole] Request: server=${serverId}, user=${userId}, role=${roleId}, admin=${adminId}`);
      const server: any = servers.get(serverId);
      if (server && hasPermission(server, adminId, 'MANAGE_ROLES')) {
        console.log(`[AssignRole] Permission granted for admin=${adminId}`);
        if (!server.memberRoles) server.memberRoles = {};
        if (!server.memberRoles[userId]) server.memberRoles[userId] = [];
        if (!server.memberRoles[userId].includes(roleId)) {
          server.memberRoles[userId].push(roleId);
          saveData();
          io.to(serverId).emit("server_updated", server);
          console.log(`[AssignRole] Role ${roleId} assigned to ${userId}`);
        } else {
          console.log(`[AssignRole] User ${userId} already has role ${roleId}`);
        }
      } else {
        console.log(`[AssignRole] Permission denied or server not found for admin=${adminId}`);
      }
    });

    socket.on("remove_role", (data) => {
      const { serverId, userId, roleId, adminId } = data;
      console.log(`[RemoveRole] Request: server=${serverId}, user=${userId}, role=${roleId}, admin=${adminId}`);
      const server: any = servers.get(serverId);
      if (server && hasPermission(server, adminId, 'MANAGE_ROLES')) {
        console.log(`[RemoveRole] Permission granted for admin=${adminId}`);
        if (server.memberRoles && server.memberRoles[userId]) {
          server.memberRoles[userId] = server.memberRoles[userId].filter((id: string) => id !== roleId);
          saveData();
          io.to(serverId).emit("server_updated", server);
          console.log(`[RemoveRole] Role ${roleId} removed from ${userId}`);
        }
      } else {
        console.log(`[RemoveRole] Permission denied or server not found for admin=${adminId}`);
      }
    });

    socket.on("add_bot_to_server", (data) => {
      const { serverId, botId, adminId } = data;
      const server: any = servers.get(serverId);
      const isOfficialBot = ["bot_mod", "bot_music", "bot_fun"].includes(botId);
      if (server && (hasPermission(server, adminId, 'MANAGE_SERVER') || isOfficialBot)) {
        if (!server.bots) server.bots = [];
        if (!server.bots.includes(botId)) {
          server.bots.push(botId);
          saveData();
          io.to(serverId).emit("server_updated", server);
        }
      }
    });

    socket.on("join_voice", (data) => {
      const { serverId, channelId, userId } = data;
      socket.join(`voice_${channelId}`);
      
      if (!voiceParticipants.has(channelId)) {
        voiceParticipants.set(channelId, new Set());
      }
      voiceParticipants.get(channelId).add(userId);

      io.to(`voice_${channelId}`).emit("user_joined_voice", { userId, channelId, serverId });
    });

    socket.on("get_voice_state", () => {
      const voiceState: Record<string, string[]> = {};
      voiceParticipants.forEach((users, channelId) => {
        voiceState[channelId] = Array.from(users);
      });
      socket.emit("voice_participants_list", voiceState);
    });

    socket.on("leave_voice", (data) => {
      const { serverId, channelId, userId } = data;
      socket.leave(`voice_${channelId}`);
      
      if (voiceParticipants.has(channelId)) {
        voiceParticipants.get(channelId).delete(userId);
        if (voiceParticipants.get(channelId).size === 0) {
          voiceParticipants.delete(channelId);
          
          // Stop YouTube stream if no users left
          if (activeYoutubeStreams.has(channelId)) {
            const streamInfo = activeYoutubeStreams.get(channelId);
            if (streamInfo.ffmpegProcess) streamInfo.ffmpegProcess.kill();
            activeYoutubeStreams.delete(channelId);
            io.to(`voice_${channelId}`).emit("bot_stopped", { botId: 'bot_music', channelId });
          }
        }
      }

      io.to(`voice_${channelId}`).emit("user_left_voice", { userId, channelId, serverId });
    });

    socket.on("play_youtube", async (data) => {
      const { channelId, url, serverId, botId = 'bot_music' } = data;
      
      if (!channelId || !url) return;

      // If already playing, add to queue
      if (activeYoutubeStreams.has(channelId)) {
        const streamInfo = activeYoutubeStreams.get(channelId);
        streamInfo.queue.push(url);
        io.to(`voice_${channelId}`).emit("bot_message", { 
          botId, 
          content: `Ajouté à la file d'attente : ${url}`,
          channelId 
        });
        return;
      }

      const playStream = async (targetUrl: string, existingQueue: string[] = []) => {
        try {
          const info = await ytdl.getInfo(targetUrl);
          const format = ytdl.chooseFormat(info.formats, { quality: 'highestaudio', filter: 'audioonly' });
          
          if (!format) {
            io.to(`voice_${channelId}`).emit("bot_message", { 
              botId, 
              content: "Impossible de trouver un format audio pour cette vidéo.",
              channelId 
            });
            return;
          }

          io.to(`voice_${channelId}`).emit("bot_message", { 
            botId, 
            content: `Lecture en cours : **${info.videoDetails.title}**`,
            channelId 
          });

          // Sync YouTube video ID with all clients in the channel
          const videoId = ytdl.getVideoID(targetUrl);
          io.to(`voice_${channelId}`).emit("youtube_video_id", { channelId, videoId });

          // Notify everyone that the bot is starting to speak
          io.to(`voice_${channelId}`).emit("user_speaking", { 
            serverId, 
            channelId, 
            userId: botId, 
            isSpeaking: true,
            volume: 100
          });

          // Join the voice channel if not already there
          if (!voiceParticipants.has(channelId)) {
            voiceParticipants.set(channelId, new Set());
          }
          voiceParticipants.get(channelId).add(botId);
          io.to(`voice_${channelId}`).emit("user_joined_voice", { userId: botId, channelId, serverId });

          const audioStream = ytdl(targetUrl, { format });
          
          const ffmpegProcess = ffmpeg(audioStream)
            .toFormat('webm')
            .audioCodec('libopus')
            .audioBitrate(128)
            .on('error', (err) => {
              console.error(`[Bot ${botId}] FFmpeg error:`, err);
              stopStream();
            })
            .on('end', () => {
              const streamInfo = activeYoutubeStreams.get(channelId);
              if (streamInfo && streamInfo.queue.length > 0) {
                const nextUrl = streamInfo.queue.shift();
                const remainingQueue = streamInfo.queue;
                activeYoutubeStreams.delete(channelId);
                playStream(nextUrl!, remainingQueue);
              } else {
                stopStream();
              }
            });

          const ffStream = ffmpegProcess.pipe();
          
          activeYoutubeStreams.set(channelId, { 
            stream: ffStream, 
            ffmpegProcess, 
            queue: existingQueue,
            currentUrl: targetUrl 
          });

          ffStream.on('data', (chunk) => {
            const base64Data = chunk.toString('base64');
            io.to(`voice_${channelId}`).emit("voice_data", {
              userId: botId,
              audioData: `data:audio/webm;codecs=opus;base64,${base64Data}`,
              mimeType: 'audio/webm; codecs=opus',
              channelId
            });
          });

        } catch (error) {
          console.error(`[Bot ${botId}] Play error:`, error);
          io.to(`voice_${channelId}`).emit("bot_message", { 
            botId, 
            content: "Erreur lors de la lecture de la vidéo YouTube.",
            channelId 
          });
          stopStream();
        }
      };

      const stopStream = () => {
        // Notify everyone that the bot stopped speaking
        io.to(`voice_${channelId}`).emit("user_speaking", { 
          serverId, 
          channelId, 
          userId: botId, 
          isSpeaking: false,
          volume: 0
        });

        if (activeYoutubeStreams.has(channelId)) {
          const streamInfo = activeYoutubeStreams.get(channelId);
          if (streamInfo.ffmpegProcess) streamInfo.ffmpegProcess.kill();
          activeYoutubeStreams.delete(channelId);
        }
        
        // Clear YouTube video ID for all clients in the channel
        io.to(`voice_${channelId}`).emit("youtube_video_id", { channelId, videoId: null });

        if (voiceParticipants.has(channelId)) {
          voiceParticipants.get(channelId).delete(botId);
          if (voiceParticipants.get(channelId).size === 0) {
            voiceParticipants.delete(channelId);
          }
        }
        io.to(`voice_${channelId}`).emit("user_left_voice", { userId: botId, channelId, serverId });
      };

      playStream(url);
    });

    socket.on("stop_youtube", (data) => {
      const { channelId, botId = 'bot_music' } = data;
      if (activeYoutubeStreams.has(channelId)) {
        const streamInfo = activeYoutubeStreams.get(channelId);
        if (streamInfo.ffmpegProcess) streamInfo.ffmpegProcess.kill();
        activeYoutubeStreams.delete(channelId);
        
        // Clear YouTube video ID for all clients in the channel
        io.to(`voice_${channelId}`).emit("youtube_video_id", { channelId, videoId: null });

        // Notify everyone that the bot stopped speaking
        io.to(`voice_${channelId}`).emit("user_speaking", { 
          channelId, 
          userId: botId, 
          isSpeaking: false,
          volume: 0
        });

        if (voiceParticipants.has(channelId)) {
          voiceParticipants.get(channelId).delete(botId);
        }
        io.to(`voice_${channelId}`).emit("user_left_voice", { userId: botId, channelId });
        io.to(`voice_${channelId}`).emit("bot_message", { 
          botId, 
          content: "Lecture arrêtée.",
          channelId 
        });
      }
    });

    socket.on("skip_youtube", (data) => {
      const { channelId } = data;
      if (activeYoutubeStreams.has(channelId)) {
        const streamInfo = activeYoutubeStreams.get(channelId);
        if (streamInfo.ffmpegProcess) streamInfo.ffmpegProcess.kill();
        // The 'end' event on ffmpegProcess will trigger the next song in queue
      }
    });

    socket.on("typing", (data) => {
      socket.broadcast.emit("user_typing", data);
    });

    socket.on("update_status", (data) => {
      const { userId, status } = data;
      const user: any = registeredUsers.get(userId);
      if (user) {
        user.status = status;
        saveData();
        io.emit("user_status_change", { userId, status });
        
        // Notify the user of their update
        for (const [sid, u] of activeSockets.entries()) {
          if (u.id === userId) io.to(sid).emit("user_updated", user);
        }
      }
    });

    socket.on("disconnect", () => {
      const user = activeSockets.get(socket.id);
      if (user) {
        const userId = user.id;
        const regUser: any = registeredUsers.get(userId);
        if (regUser) {
          regUser.status = "offline";
          regUser.lastSeen = new Date();
        }

        // Remove from all voice channels
        voiceParticipants.forEach((users, channelId) => {
          if (users.has(userId)) {
            users.delete(userId);
            io.to(`voice_${channelId}`).emit("user_left_voice", { userId, channelId });
            if (users.size === 0) {
              voiceParticipants.delete(channelId);
            }
          }
        });

        io.emit("user_status_change", { userId: userId, status: "offline" });
        activeSockets.delete(socket.id);
        saveData();
      }
    });
  });

  // Vite middleware for development
  const isDev = process.env.NODE_ENV !== "production";
  console.log(`[Server] Running in ${isDev ? "DEVELOPMENT" : "PRODUCTION"} mode`);

  // Move all admin routes and others HERE to be before Vite
  app.get("/api/admin/tickets", (req, res) => {
    res.json(tickets);
  });

  app.get("/api/admin/export", (req, res) => {
    res.json(db);
  });

  app.post("/api/admin/tickets/status", (req, res) => {
    const { ticketId, status } = req.body;
    const ticket = tickets.find(t => t.id === ticketId);
    if (ticket) {
      ticket.status = status;
      saveData();
      res.json({ success: true });
    } else {
      res.status(404).json({ error: "Ticket non trouvé" });
    }
  });

  app.post("/api/admin/tickets/delete", (req, res) => {
    const { ticketId } = req.body;
    const index = tickets.findIndex(t => t.id === ticketId);
    if (index !== -1) {
      tickets.splice(index, 1);
      saveData();
      res.json({ success: true });
    } else {
      res.status(404).json({ error: "Ticket non trouvé" });
    }
  });

  // Compatibility routes for 3FA (disabled but frontend might call)
  app.post("/api/verify-3fa", (req, res) => {
    const { email } = req.body;
    const user = registeredUsers.get(email.toLowerCase().trim());
    if (user) {
      const { password: _, ...userWithoutPassword } = user;
      res.json(userWithoutPassword);
    } else {
      res.status(404).json({ error: "Utilisateur non trouvé" });
    }
  });

  app.post("/api/resend-3fa", (req, res) => {
    res.json({ success: true, message: "Code renvoyé (simulation)" });
  });

  if (isDev) {
    const vite = await createViteServer({
      server: { 
        middlewareMode: true,
        allowedHosts: true
      },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  // Clear expired custom statuses every minute
  setInterval(() => {
    let changed = false;
    const now = new Date().getTime();
    for (const [userId, user] of registeredUsers.entries()) {
      if (user.customStatus?.expiresAt) {
        const expiresAt = new Date(user.customStatus.expiresAt).getTime();
        if (now > expiresAt) {
          user.customStatus = undefined;
          changed = true;
          for (const [sid, u] of activeSockets.entries()) {
            if (u.id === userId) io.to(sid).emit("user_updated", user);
          }
        }
      }
    }
    if (changed) {
      saveData();
      io.emit("users_list", Array.from(registeredUsers.values()));
    }
  }, 60000);

  httpServer.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
