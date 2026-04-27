# 🚀 FastChat - High-Performance Real-Time Communication Platform

FastChat is a modern, full-stack communication platform inspired by Discord, designed for high-performance real-time messaging, voice communication, and AI-driven interactions. Built with a focus on speed, security, and a premium user experience.

![FastChat Preview](https://picsum.photos/seed/fastchat/1200/600)

## ✨ Key Features

### 💬 Real-Time Messaging
- **Instant Delivery:** Sub-millisecond message propagation using Socket.IO.
- **Rich Content:** Support for Markdown, emojis, and file attachments.
- **Threaded Conversations:** Organised discussions with intuitive navigation.
- **Status Tracking:** Real-time presence indicators (Online, Idle, DND, Offline).

### 🎙️ Advanced Voice Channels
- **Low Latency:** High-quality voice streams with minimal delay.
- **YouTube Integration:** Integrated music bot to play, skip, and sync YouTube videos in voice channels.
- **Visual Feedback:** Real-time speaking indicators and volume controls.

### 🤖 AI-Powered Intelligence
- **Gemini Integration:** Built-in AI assistant for smart replies, summarization, and task automation.
- **Slash Commands:** Powerful `/` commands for bot interaction and system controls.

### 🛡️ Security & Administration
- **3FA Authentication:** Enhanced security with Three-Factor Authentication.
- **Admin Dashboard:** Comprehensive panel for user management, server moderation, and system monitoring.
- **Role-Based Access:** Granular permissions for servers and channels.

### 🎨 Premium UI/UX
- **Modern Design:** Sleek, dark-themed interface with smooth Framer Motion animations.
- **Custom Themes:** Support for AMOLED, Blue Gradient, and Light modes.
- **Responsive:** Fully optimized for Desktop, Tablet, and Mobile devices.

---

## 🛠️ Tech Stack

### Frontend
- **Framework:** React 19 + Vite
- **Styling:** Tailwind CSS 4
- **Animations:** Framer Motion
- **Icons:** Lucide React
- **State Management:** React Context API

### Backend
- **Runtime:** Node.js + TSX
- **Server:** Express
- **Real-Time:** Socket.IO
- **Media Processing:** FFmpeg + @distube/ytdl-core
- **Database:** JSON-based persistence (Scalable to MongoDB/PostgreSQL)

---

## 🚀 Getting Started

### Prerequisites
- Node.js (v18 or higher)
- FFmpeg installed on your system (for voice/music features)

### Installation

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Automated Setup**
   Run the following command to initialize the database and environment:
   ```bash
   npm run setup
   ```
   *Note: This runs automatically when you start the dev server.*

3. **Run the development server**
   ```bash
   npm run dev
   ```

5. **Build for production**
   ```bash
   npm run build
   npm start
   ```

---

## 📱 Mobile Support
FastChat is fully responsive and can be installed as a PWA (Progressive Web App) for a native-like experience on iOS and Android.

## 📄 License
This project is licensed under the Apache-2.0 License.

---

Developed with ❤️ by [Kiki](https://kyrohub.site)
