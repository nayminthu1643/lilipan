# ✨ ဂုရုကြီး - AI Assistant

A beautiful, secure, production-quality AI chatbot powered by Google Gemini.

![ဂုရုကြီး](https://img.shields.io/badge/AI-ဂုရုကြီး-blueviolet?style=for-the-badge)
![Gemini](https://img.shields.io/badge/Powered_by-Gemini_2.0_Flash-blue?style=for-the-badge)
![Vercel](https://img.shields.io/badge/Deploy_on-Vercel-black?style=for-the-badge)

## ✅ Features

- 🤖 **Real AI Chat** — Powered by Google Gemini 2.0 Flash
- 🎨 **Dark Neon UI** — Futuristic design with glowing effects
- 📱 **Fully Responsive** — Works on mobile and desktop
- 🔒 **Secure Backend** — API key hidden in serverless functions
- 👨‍💼 **Admin Dashboard** — Manage settings, view history, block users
- 📋 **Message Tools** — Copy, share, and code block support
- ⚡ **Rate Limiting** — Built-in abuse prevention
- 🌐 **Markdown Support** — Rich text rendering with code highlighting

## 🚀 Deploy to Vercel (Step by Step)

### Step 1: Create GitHub Repository

1. Go to [github.com/new](https://github.com/new)
2. Create a new repository (e.g., `guru-gyi-ai`)
3. Make it **Private** (recommended to protect your API key)

### Step 2: Push Code to GitHub

```bash
git init
git add .
git commit -m "ဂုရုကြီး AI Assistant"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO.git
git push -u origin main
```

### Step 3: Deploy on Vercel

1. Go to [vercel.com](https://vercel.com) and sign in with GitHub
2. Click **"Add New Project"**
3. Import your GitHub repository
4. Vercel will auto-detect it as a **Vite** project
5. Click **"Deploy"** — that's it!

> ⚠️ **IMPORTANT**: Make sure the repository is **Private** since the API key is in the code. For extra security, you can also set the API key as a Vercel environment variable instead.

### Optional: Use Environment Variables (More Secure)

Instead of hardcoding, you can set these in Vercel Dashboard → Settings → Environment Variables:

| Variable | Value | Description |
|----------|-------|-------------|
| `GEMINI_API_KEY` | Your Gemini key | Overrides the built-in key |
| `ADMIN_PASSWORD` | Your password | Overrides the built-in password |

## 🔐 Admin Panel

- Click the **Admin** button in the header
- Login with password: `King@1234`
- **Settings Tab**: Change the system prompt & API key
- **History Tab**: View all chat conversations
- **Blocked Tab**: Block/unblock users by IP

## 🛠 Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 19, Vite, Tailwind CSS 4 |
| Backend | Vercel Serverless Functions (Node.js) |
| AI | Google Gemini 2.0 Flash |
| Storage | JSON files in `/tmp` |

## 📁 Project Structure

```
├── api/
│   ├── chat.js          # AI chat endpoint (proxies to Gemini)
│   └── admin.js         # Admin dashboard API
├── src/
│   ├── App.tsx           # Main app component
│   ├── main.tsx          # Entry point
│   ├── index.css         # Styles & animations
│   ├── types.ts          # TypeScript types
│   ├── utils/cn.ts       # Utility functions
│   └── components/
│       ├── Header.tsx         # App header with logo
│       ├── ChatInterface.tsx  # Chat UI
│       ├── MessageBubble.tsx  # Message rendering
│       └── AdminPanel.tsx     # Admin dashboard
├── index.html            # HTML entry
├── vercel.json           # Vercel configuration
└── package.json
```

## 💻 Local Development

```bash
npm install
npm run dev
```

For API routes to work locally, use Vercel CLI:
```bash
npm i -g vercel
vercel dev
```

---

Built with ❤️ by ဂုရုကြီး Team
