# Deployment Guide

## 1. Prerequisites
- GitHub Account
- MongoDB Atlas Account (Free Tier)
- Render or Railway Account (for Backend)
- Vercel or Netlify Account (for Frontend)

## 2. Database (MongoDB Atlas)
1.  Create a cluster on [MongoDB Atlas](https://www.mongodb.com/cloud/atlas).
2.  Go to "Database Access" -> Create a new user (remember password).
3.  Go to "Network Access" -> Allow Access from Anywhere (`0.0.0.0/0`).
4.  Go to "Database" -> Connect -> Drivers -> **Copy the Connection String**.
    - It looks like: `mongodb+srv://<username>:<password>@cluster0.mongodb.net/myFirstDatabase`
    - Replace `<password>` with your real password.

## 3. Backend (Render.com)
1.  Create a **Web Service** on Render connected to your GitHub repo.
2.  Root Directory: `server`
3.  Build Command: `npm install`
4.  Start Command: `node index.js`
5.  **Environment Variables** (Scroll down to "Advanced"):
    - Key: `PORT`, Value: `5000` (or leave empty, Render handles it)
    - Key: `MONGO_URI`, Value: `(Paste your Atlas Connection String here)`
    - Key: `JWT_SECRET`, Value: `(Create a strong secret key)`
    - Key: `NODE_ENV`, Value: `production`

## 4. Frontend (Vercel)
1.  Import project to Vercel.
2.  Framework Preset: **Vite**.
3.  Root Directory: `client`
4.  **Environment Variables**:
    - Key: `VITE_API_URL`, Value: `https://<your-render-backend-url>/api`
    - Key: `VITE_SERVER_URL`, Value: `https://<your-render-backend-url>`
5.  Deploy.

## 5. Final Check
Once deployed, visit your Vercel URL. It should talk to your Render backend, which talks to MongoDB Atlas.
