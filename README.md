# 📝 CollabDoc — Real-Time Collaborative Document Editor

> A full-stack real-time collaborative document editor that allows multiple users to edit the same document simultaneously with **live cursor tracking, typing indicators, and instant synchronization** — built with **React, Node.js, MongoDB, and Socket.io**.

---

## ✨ Features

* 🔐 **JWT Authentication** — Register, login, and secure sessions
* 📝 **Rich Document Editor** — Clean writing experience with word and character count
* ⚡ **Real-Time Sync** — Changes appear instantly for all collaborators via Socket.io
* 👥 **Live Presence** — See who's viewing or editing with colored avatars
* ⌨️ **Typing Indicators** — See when collaborators are typing
* 📤 **Share & Invite** — Invite collaborators by email with editor/viewer roles
* 💾 **Auto-Save** — Documents are automatically saved to MongoDB
* 🗂️ **Document Dashboard** — Manage all your documents in one place
* 📱 **Responsive UI** — Works on desktop and tablet

---

## 🛠️ Tech Stack

| Layer                       | Technology                          |
| --------------------------- | ----------------------------------- |
| **Frontend**                | React.js, React Router, CSS Modules |
| **Backend**                 | Node.js, Express.js                 |
| **Database**                | MongoDB + Mongoose                  |
| **Real-Time Communication** | Socket.io                           |
| **Authentication**          | JWT + bcrypt                        |
| **HTTP Client**             | Axios                               |

---

## 📁 Project Structure

```text
collabdoc/
│
├── package.json                    # Root — runs both client & server
│
├── client/                         # React frontend
│   ├── public/
│   │   └── index.html
│   │
│   ├── src/
│   │   ├── App.js                  # Routes
│   │   ├── index.js                # Entry point
│   │   │
│   │   ├── context/
│   │   │   └── AuthContext.js      # Global auth state
│   │   │
│   │   ├── pages/
│   │   │   ├── LoginPage.js
│   │   │   ├── RegisterPage.js
│   │   │   ├── DashboardPage.js   # Document list
│   │   │   └── EditorPage.js       # Real-time editor
│   │   │
│   │   ├── components/
│   │   │   └── LoadingScreen.js
│   │   │
│   │   ├── hooks/
│   │   │   └── useSocket.js
│   │   │
│   │   ├── utils/
│   │   │   └── api.js              # All API calls
│   │   │
│   │   └── styles/
│   │       └── global.css
│   │
│   └── package.json
│
└── server/                         # Node.js backend
    ├── index.js                    # Entry point
    │
    ├── models/
    │   ├── User.js                 # User schema
    │   └── Document.js             # Document schema
    │
    ├── routes/
    │   ├── auth.js                 # Register/Login/Me
    │   └── documents.js            # CRUD + sharing
    │
    ├── middleware/
    │   └── auth.js                 # JWT middleware
    │
    ├── socket/
    │   └── socketHandler.js        # Real-time logic
    │
    ├── .env.example
    └── package.json
```

---

# 🚀 Setup & Installation

## Prerequisites

Before getting started, make sure you have:

* **Node.js v18+** — download from nodejs.org
* **MongoDB Atlas account** — free at mongodb.com

---

## 1️⃣ Clone the Repository

```bash
git clone https://github.com/your-username/collabdoc.git
cd collabdoc
```

---

## 2️⃣ Set Up MongoDB Atlas

1. Go to mongodb.com and sign up for a free account.
2. Create a new **Cluster** using the free **M0 tier**.
3. Click **Connect → Drivers**.
4. Copy the MongoDB connection string.

It will look similar to:

```text
mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/
```

---

## 3️⃣ Configure the Server

Navigate to the server directory:

```bash
cd server
cp .env.example .env
```

Open `.env` and configure the required environment variables:

```env
MONGODB_URI=mongodb+srv://your_username:your_password@cluster0.xxxxx.mongodb.net/collabdoc
JWT_SECRET=any_long_random_string_here
```

---

## 4️⃣ Install Dependencies

Return to the root directory and install all dependencies:

```bash
cd ..
npm run install-all
```

---

## 5️⃣ Run the Application

Start both the frontend and backend:

```bash
npm run dev
```

The application will start the following services:

| Service      | URL                     |
| ------------ | ----------------------- |
| **Backend**  | `http://localhost:5000` |
| **Frontend** | `http://localhost:3000` |

Open the following URL in your browser:

```text
http://localhost:3000
```

✅ The application is now ready to use.

---

# 🔧 Available Scripts

## Root Directory

| Command               | Description                                    |
| --------------------- | ---------------------------------------------- |
| `npm run dev`         | Run both client and server in development mode |
| `npm run install-all` | Install all dependencies                       |

## Server

Run these commands from the `server/` directory:

| Command       | Description                                 |
| ------------- | ------------------------------------------- |
| `npm run dev` | Start server with auto-reload using nodemon |
| `npm start`   | Start server without auto-reload            |

## Client

Run these commands from the `client/` directory:

| Command         | Description                        |
| --------------- | ---------------------------------- |
| `npm start`     | Start the React development server |
| `npm run build` | Create a production build          |

---

# 🔑 API Endpoints

## Authentication

| Method | URL                  | Description      |
| ------ | -------------------- | ---------------- |
| `POST` | `/api/auth/register` | Create account   |
| `POST` | `/api/auth/login`    | Login            |
| `GET`  | `/api/auth/me`       | Get current user |

## Documents

| Method   | URL                                        | Description              |
| -------- | ------------------------------------------ | ------------------------ |
| `GET`    | `/api/documents`                           | Get all user's documents |
| `POST`   | `/api/documents`                           | Create new document      |
| `GET`    | `/api/documents/:id`                       | Get single document      |
| `PUT`    | `/api/documents/:id`                       | Update document          |
| `DELETE` | `/api/documents/:id`                       | Delete document          |
| `POST`   | `/api/documents/:id/collaborators`         | Invite collaborator      |
| `DELETE` | `/api/documents/:id/collaborators/:userId` | Remove collaborator      |

---

# ⚡ Socket Events

| Event             | Direction       | Description             |
| ----------------- | --------------- | ----------------------- |
| `join-document`   | Client → Server | Join a document room    |
| `load-document`   | Server → Client | Receive initial content |
| `send-changes`    | Client → Server | Send text changes       |
| `receive-changes` | Server → Client | Receive others' changes |
| `title-change`    | Client → Server | Update document title   |
| `title-updated`   | Server → Client | Receive title update    |
| `active-users`    | Server → Client | List of users in room   |
| `typing`          | Client → Server | Send typing status      |
| `user-typing`     | Server → Client | Receive typing status   |

---

# 🔒 Authentication Flow

CollabDoc uses **JWT-based authentication** to secure both REST API requests and Socket.io connections.

```text
User Registers / Logs In
          ↓
Server Returns JWT Token
          ↓
Token Stored in localStorage
          ↓
API Requests
          ↓
Authorization: Bearer <token>
          ↓
Socket.io Connection
          ↓
Authenticated Using Same Token
```

### Authentication Details

* User registers or logs in → server returns a JWT token
* Token is stored in `localStorage`
* Every API request sends the token in the `Authorization: Bearer <token>` header
* Every Socket.io connection authenticates using the same token
* Token expires after **7 days**

---

# 🌐 Deployment

## Backend — Railway / Render

1. Push the code to GitHub.
2. Connect the repository to Railway or Render.
3. Configure the following environment variables:

```env
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
CLIENT_URL=your_frontend_url
```

4. Deploy the backend.

---

## Frontend — Vercel / Netlify

1. In `client/.env`, configure the backend URL:

```env
REACT_APP_SERVER_URL=your_backend_url
```

2. Build the frontend:

```bash
npm run build
```

3. Deploy the generated `build/` folder to Vercel or Netlify.

---

# 📄 License

**MIT License** — free to use, modify, and distribute.

---

## 💡 Project Overview

> Built as a portfolio project demonstrating **full-stack development**, **real-time WebSocket communication**, **JWT authentication**, and **MongoDB data persistence**.
