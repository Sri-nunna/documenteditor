📝 CollabDoc — Real-Time Collaborative Document Editor
> A full-stack real-time collaborative document editor. Multiple users can edit the same document simultaneously with live cursor tracking, typing indicators, and instant sync — built with React, Node.js, MongoDB, and Socket.io.
---
✨ Features
🔐 JWT Authentication — Register, login, secure sessions
📝 Rich Document Editor — Clean writing experience with word/char count
⚡ Real-Time Sync — Changes appear instantly for all collaborators via Socket.io
👥 Live Presence — See who's viewing/editing with colored avatars
⌨️ Typing Indicators — See when collaborators are typing
📤 Share & Invite — Invite collaborators by email with editor/viewer roles
💾 Auto-Save — Documents saved to MongoDB automatically
🗂️ Document Dashboard — Manage all your documents in one place
📱 Responsive UI — Works on desktop and tablet
---
🛠️ Tech Stack
Layer	Technology
Frontend	React.js, React Router, CSS Modules
Backend	Node.js, Express.js
Database	MongoDB + Mongoose
Real-time	Socket.io
Auth	JWT + bcrypt
HTTP Client	Axios
---
📁 Project Structure
```
collabdoc/
│
├── package.json                 ← Root — runs both client & server
│
├── client/                      ← React frontend
│   ├── public/
│   │   └── index.html
│   ├── src/
│   │   ├── App.js               ← Routes
│   │   ├── index.js             ← Entry point
│   │   ├── context/
│   │   │   └── AuthContext.js   ← Global auth state
│   │   ├── pages/
│   │   │   ├── LoginPage.js
│   │   │   ├── RegisterPage.js
│   │   │   ├── DashboardPage.js ← Document list
│   │   │   └── EditorPage.js    ← Real-time editor
│   │   ├── components/
│   │   │   └── LoadingScreen.js
│   │   ├── hooks/
│   │   │   └── useSocket.js
│   │   ├── utils/
│   │   │   └── api.js           ← All API calls
│   │   └── styles/
│   │       └── global.css
│   └── package.json
│
└── server/                      ← Node.js backend
    ├── index.js                 ← Entry point
    ├── models/
    │   ├── User.js              ← User schema
    │   └── Document.js         ← Document schema
    ├── routes/
    │   ├── auth.js              ← Register/Login/Me
    │   └── documents.js        ← CRUD + sharing
    ├── middleware/
    │   └── auth.js             ← JWT middleware
    ├── socket/
    │   └── socketHandler.js    ← Real-time logic
    ├── .env.example
    └── package.json
```
---
🚀 Setup & Installation
Prerequisites
Node.js v18+ — download from nodejs.org
MongoDB Atlas account — free at mongodb.com
Step 1 — Clone the repo
```bash
git clone https://github.com/your-username/collabdoc.git
cd collabdoc
```
Step 2 — Set up MongoDB Atlas (free)
Go to mongodb.com → Sign up free
Create a new Cluster (free tier M0)
Click Connect → Drivers → copy the connection string
It looks like: `mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/`
Step 3 — Configure the server
```bash
cd server
cp .env.example .env
```
Open `.env` and fill in:
```
MONGODB_URI=mongodb+srv://your_username:your_password@cluster0.xxxxx.mongodb.net/collabdoc
JWT_SECRET=any_long_random_string_here
```
Step 4 — Install all dependencies
```bash
cd ..
npm run install-all
```
Step 5 — Run the app
```bash
npm run dev
```
This starts:
Backend on `http://localhost:5000`
Frontend on `http://localhost:3000`
Open `http://localhost:3000` in your browser ✅
---
🔧 Available Scripts
From the root folder:
Command	Description
`npm run dev`	Run both client and server in dev mode
`npm run install-all`	Install all dependencies
From `server/`:
Command	Description
`npm run dev`	Server with auto-reload (nodemon)
`npm start`	Server without auto-reload
From `client/`:
Command	Description
`npm start`	React dev server
`npm run build`	Production build
---
🔑 API Endpoints
Auth
Method	URL	Description
POST	`/api/auth/register`	Create account
POST	`/api/auth/login`	Login
GET	`/api/auth/me`	Get current user
Documents
Method	URL	Description
GET	`/api/documents`	Get all user's documents
POST	`/api/documents`	Create new document
GET	`/api/documents/:id`	Get single document
PUT	`/api/documents/:id`	Update document
DELETE	`/api/documents/:id`	Delete document
POST	`/api/documents/:id/collaborators`	Invite collaborator
DELETE	`/api/documents/:id/collaborators/:userId`	Remove collaborator
Socket Events
Event	Direction	Description
`join-document`	Client → Server	Join a document room
`load-document`	Server → Client	Receive initial content
`send-changes`	Client → Server	Send text changes
`receive-changes`	Server → Client	Receive others' changes
`title-change`	Client → Server	Update document title
`title-updated`	Server → Client	Receive title update
`active-users`	Server → Client	List of users in room
`typing`	Client → Server	Send typing status
`user-typing`	Server → Client	Receive typing status
---
🔒 How Auth Works
User registers/logs in → server returns a JWT token
Token stored in localStorage
Every API request sends token in `Authorization: Bearer <token>` header
Every Socket.io connection authenticates using the same token
Token expires after 7 days
---
🌐 Deployment
Deploy Backend (Railway / Render)
Push code to GitHub
Connect repo to Railway or Render
Set environment variables: `MONGODB_URI`, `JWT_SECRET`, `CLIENT_URL`
Deploy
Deploy Frontend (Vercel / Netlify)
In `client/.env`, set `REACT_APP_SERVER_URL` to your backend URL
Run `npm run build` in `client/`
Deploy the `build/` folder to Vercel or Netlify
---
📄 License
MIT License — free to use, modify, and distribute.
---
> Built as a portfolio project demonstrating full-stack development with real-time WebSocket communication, JWT authentication, and MongoDB data persistence.