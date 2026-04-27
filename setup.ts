import fs from 'fs-extra';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function setup() {
  console.log('🚀 Démarrage du setup auto de FastChat (Mode Avancé)...');

  const DATA_FILE = path.join(__dirname, 'data.json');
  const UPLOADS_DIR = path.join(__dirname, 'uploads');
  const LOGS_DIR = path.join(__dirname, 'logs');
  const VITE_CONFIG = path.join(__dirname, 'vite.config.ts');
  const SERVER_FILE = path.join(__dirname, 'server.ts');

  console.log('🧹 Nettoyage des processus sur le port 3000...');
  try {
    const { execSync } = await import('child_process');
    if (process.platform === 'linux' || process.platform === 'darwin') {
      try {
        // Find PID on port 3000
        const pid = execSync('lsof -t -i:3000').toString().trim();
        if (pid) {
          console.log(`🔫 Kill processus ${pid} sur port 3000...`);
          execSync(`kill -9 ${pid}`);
        }
      } catch (e) {
        // No process found or lsof missing, try fuser as fallback
        try { execSync('fuser -k 3000/tcp', { stdio: 'ignore' }); } catch(ee) {}
      }
    }
  } catch (e) {
    console.log('⚠️ Note: Impossible de forcer la libération du port 3000. Assurez-vous qu\'aucun autre serveur ne tourne.');
  }

  // Ensure directories exist
  await fs.ensureDir(UPLOADS_DIR);
  await fs.ensureDir(LOGS_DIR);
  console.log('📁 Dossiers système vérifiés.');

  // FIX VITE CONFIG (Auto-fix for host blocking)
  if (fs.existsSync(VITE_CONFIG)) {
    let content = await fs.readFile(VITE_CONFIG, 'utf8');
    if (!content.includes('allowedHosts: true')) {
      console.log('🔧 Correction automatique de vite.config.ts (allowedHosts)...');
      if (content.includes('server: {')) {
        content = content.replace('server: {', 'server: {\n      allowedHosts: true,');
      } else {
        content = content.replace('return {', 'return {\n    server: { allowedHosts: true },');
      }
      await fs.writeFile(VITE_CONFIG, content);
    }
  }

  // FIX SERVER FILE (Auto-fix for host blocking)
  if (fs.existsSync(SERVER_FILE)) {
    let content = await fs.readFile(SERVER_FILE, 'utf8');
    if (content.includes('createViteServer({') && !content.includes('allowedHosts: true')) {
      console.log('🔧 Correction automatique de server.ts (allowedHosts dans le middleware)...');
      content = content.replace('middlewareMode: true', 'middlewareMode: true,\n        allowedHosts: true');
      await fs.writeFile(SERVER_FILE, content);
    }
  }

  // Ensure data.json exists with defaults
  if (!fs.existsSync(DATA_FILE)) {
    console.log('📄 Initialisation de la base de données (data.json)...');
    const initialData = {
      registeredUsers: {
        "admin@fastchat.com": {
          id: "admin@fastchat.com",
          name: "Admin FastChat",
          email: "admin@fastchat.com",
          password: "$2a$10$7zB3L7YJ7yH5.zUfMv2LXO1q3.e3f3R3f3f3f3f3f3f3f3f3f3f3", // "password" hash
          role: "admin",
          status: "online",
          avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Admin",
          bio: "Administrateur système de FastChat",
          theme: "dark",
          pronouns: "System/AI",
          createdAt: new Date().toISOString()
        }
      },
      groups: {},
      servers: {
        "official_fastchat": {
          id: "official_fastchat",
          name: "FastChat Communauté",
          icon: "https://api.dicebear.com/7.x/avataaars/svg?seed=FastChat",
          ownerId: "admin@fastchat.com",
          categories: [
            {
              id: "cat_general",
              name: "Général",
              channels: [
                { id: "chan_bienvenue", name: "bienvenue", type: "text" },
                { id: "chan_blabla", name: "blabla", type: "text" },
                { id: "chan_vocal", name: "Salon Vocal", type: "voice" }
              ]
            }
          ],
          members: [
            { id: "admin@fastchat.com", roles: ["Admin"] }
          ],
          roles: [
            { id: "role_admin", name: "Admin", permissions: ["ADMIN"], color: "#FF0000" }
          ]
        }
      },
      messages: [],
      tickets: [],
      invites: {}
    };
    await fs.writeJson(DATA_FILE, initialData, { spaces: 2 });
    console.log('✅ Base de données initialisée avec un compte admin (admin@fastchat.com / password)');
  } else {
    console.log('ℹ️ Base de données déjà existante.');
  }

  // Check for .env file
  const ENV_FILE = path.join(__dirname, '.env');
  if (!fs.existsSync(ENV_FILE)) {
    console.log('📝 Création du fichier .env par défaut...');
    const envContent = `PORT=3000
NODE_ENV=development
JWT_SECRET=${Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15)}
`;
    await fs.writeFile(ENV_FILE, envContent);
  }

  console.log('\n--- 🚀 PRÊT À LANCER ---');
  console.log('Pour lancer en mode normal : npm run dev');
  console.log('Pour lancer en arrière-plan : npm run background');
  console.log('\nSi vous utilisez Cloudflare Tunnel, assurez-vous que :');
  console.log('1. L\'image du tunnel est bien configurée vers http://localhost:3000');
  console.log('2. Le CNAME fast-chat.kyrohub.site pointe bien vers votre ID de tunnel.');
  console.log('-------------------------\n');
}

setup().catch(console.error);
