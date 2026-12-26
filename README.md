<h1 align="center">✨ Fullstack Chat & Video Calling App ✨</h1>

![Demo App](/frontend/public/screenshot-for-readme.png)

Highlights:

- 🌐 Real-time Messaging with Typing Indicators & Reactions
- 📹 1-on-1 and Group Video Calls with Screen Sharing & Recording
- 📞 Calls ring with Accept / Decline, a camera and microphone check, and missed calls in the chat
- 🤝 Partner search that puts people first who speak what you learn and learn what you speak
- 📥 Friends list with unread badges, last message and who is online
- 🔐 JWT Authentication & Protected Routes
- 🌍 Language Exchange Platform with 32 Unique UI Themes
- ⚡ Tech Stack: React + Express + MongoDB + TailwindCSS + TanStack Query
- 🧠 Global State Management with Zustand
- 🚨 Error Handling (Frontend & Backend)
- 🚀 Free Deployment
- 🎯 Built with Scalable Technologies like Stream
- ⏳ And much more!

---

## 🧪 .env Setup

### Backend (`/backend`)

```
PORT=5001
MONGO_URI=your_mongo_uri
STEAM_API_KEY=your_steam_api_key
STEAM_API_SECRET=your_steam_api_secret
JWT_SECRET_KEY=your_jwt_secret
NODE_ENV=development
```

`APPS_AI_URL` is optional: the address of the AI service that translates messages and checks grammar in the chat.
Without it these buttons do not appear.

### Frontend (`/frontend`)

```
VITE_STREAM_API_KEY=your_stream_api_key
```

---

## 🔧 Run the Backend

```bash
cd backend
npm install
npm run dev
```

## 💻 Run the Frontend

```bash
cd frontend
npm install
npm run dev
```

## ▲ Deploy on Vercel

One project serves both parts: the Vite build as static files and the Express app as the function `api/index.js`.
`vercel.json` already contains the build settings, so import the repository with these project settings:

- Root Directory: the repository root (leave empty)
- Framework Preset: Other
- Node.js version: 24.x (set by `engines` in `package.json`)

Add the variables listed in `.env.example` under Settings → Environment Variables, then deploy.
MongoDB Atlas must accept connections from Vercel, whose addresses change: Network Access → `0.0.0.0/0`.
Open `/api/health` to check the deployment: it names any missing variable or reports that the database is unavailable.
