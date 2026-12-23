const dns = require('dns');
dns.setServers(['8.8.8.8', '1.1.1.1']);

const path = require('path');
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
require('dotenv').config();

const authRoutes = require('./routes/auth');
const profileRoutes = require('./routes/profile');
const flatmatesRoutes = require('./routes/flatmates');
const connectionsRoutes = require('./routes/connections');
const favouritesRoutes = require('./routes/favourites');
const messagesRoutes = require('./routes/messages');
const roomsRoutes = require('./routes/rooms');

const app = express();

app.use(cors());
app.use(express.json());

app.get('/api/health', (req, res) => {
  const readyState = mongoose.connection.readyState;
  res.json({
    status: 'ok',
    dbConnected: readyState === 1,
    message:
      readyState === 1
        ? 'RoomieMatch API & MongoDB connected'
        : 'API running — waiting for valid MONGO_URI in backend/.env',
  });
});

app.use('/api', (req, res, next) => {
  if (req.path === '/health') return next();
  if (mongoose.connection.readyState !== 1) {
    return res.status(503).json({
      message:
        'Database not connected. Please set your MongoDB connection string in backend/.env and restart the server.',
    });
  }
  next();
});

app.use('/api/auth', authRoutes);
app.use('/api/profile', profileRoutes);
app.use('/api/flatmates', flatmatesRoutes);
app.use('/api/connections', connectionsRoutes);
app.use('/api/favourites', favouritesRoutes);
app.use('/api/messages', messagesRoutes);
app.use('/api/rooms', roomsRoutes);

// In production the API also serves the built frontend
const DIST = path.join(__dirname, '../frontend/dist');
app.use(express.static(DIST));
app.use((req, res, next) => {
  if (req.method !== 'GET' || req.path.startsWith('/api')) return next();
  res.sendFile(path.join(DIST, 'index.html'), (err) => err && next());
});

const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI || '';

async function startServer() {
  const isPlaceholder =
    !MONGO_URI || MONGO_URI.includes('<username>') || MONGO_URI.includes('<password>');

  if (isPlaceholder) {
    console.warn('⚠️  MONGO_URI is not configured yet. Add your MongoDB connection string to backend/.env');
  } else {
    try {
      await mongoose.connect(MONGO_URI);
      console.log('✅ Connected to MongoDB');
    } catch (err) {
      console.error('❌ MongoDB connection failed:', err.message);
    }
  }

  app.listen(PORT, () => {
    console.log(`🚀 RoomieMatch backend listening on http://localhost:${PORT}`);
  });
}

startServer();
