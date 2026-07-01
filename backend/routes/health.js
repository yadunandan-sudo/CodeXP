const express = require('express');
const mongoose = require('mongoose');

const router = express.Router();

const dbStateNames = {
  0: 'disconnected',
  1: 'connected',
  2: 'connecting',
  3: 'disconnecting',
  99: 'uninitialized',
};

router.get('/', (req, res) => {
  const dbState = mongoose.connection.readyState;
  res.json({
    status: 'ok',
    service: 'xpcode-backend',
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
    db: {
      state: dbStateNames[dbState] || String(dbState),
      readyState: dbState,
    },
  });
});

module.exports = router;
