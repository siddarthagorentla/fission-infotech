# Mini Event Platform

A full-stack MERN application for managing events with strict capacity enforcement and concurrency handling.

## Features
- **User Authentication**: Secure Sign Up & Login using JWT.
- **Event Management**: Create, View, Edit, Delete events (with image upload).
- **RSVP System**: Join/Leave events with real-time capacity checks.
- **Concurrency Handling**: Robust protection against overbooking and race conditions.
- **Responsive Design**: Premium "Dark Mode" aesthetic using Vanilla CSS variables.

## Tech Stack
- **Frontend**: React (Vite), Vanilla CSS (Custom System)
- **Backend**: Node.js, Express.js
- **Database**: MongoDB (Mongoose)
- **Image Storage**: Local Filesystem (Demo) / Ready for Cloudinary

## Setup Instructions

### Prerequisites
- Node.js installed
- MongoDB installed and running locally on port 27017 (or update `.env`)

### 1. Server Setup
```bash
cd server
npm install
# Create a .env file if not exists (see .env.example)
npm start
```
The server will run on `http://localhost:5000`.

### 2. Client Setup
```bash
cd client
npm install
npm run dev
```
The client will run on `http://localhost:5173`.

---

## Technical Explanation: Concurrency & RSVP Logic

One of the critical challenges in an event platform is ensuring that the number of RSVPs never exceeds the capacity, especially when multiple users try to book the last spot simultaneously (Race Condition).

### Service Strategy
We implemented **Optimistic Concurrency Control (OCC)** using Mongoose's versioning system.

1. **Read & Check**: The server retrieves the Event document. It checks:
   - If the user is already an attendee (Duplicate check).
   - If `attendees.length < capacity` (Capacity check).
2. **Modify**: If checks pass, the user ID is pushed to the `attendees` array in memory.
3. **Save with Versioning**: We call `event.save()`. Mongoose automatically checks the `__v` (version key) field.
   - If the document hasn't changed since Step 1, the save succeeds, and `__v` is incremented.
   - If another user modified the document (e.g., took the last spot) between Step 1 and Step 3, the `__v` in the database will not match the `__v` held in memory.
4. **Collision Handling**: MongoDB rejects the write, and Mongoose throws a `VersionError`.
5. **Response**: We catch this error and return a `409 Conflict` response, telling the client to retry. On retry, the client fetches the updated data, sees the event is full, and correctly prevents the overbooking.

This approach is non-blocking and highly efficient for typical traffic patterns compared to pessimistic locking.

---

## API Endpoints
- `GET /api/events` - Get all events
- `POST /api/events` - Create event (Auth required, Multipart form)
- `POST /api/events/:id/rsvp` - Join event (Auth required)
- `DELETE /api/events/:id/rsvp` - Leave event
