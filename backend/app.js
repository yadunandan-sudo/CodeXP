const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const path = require('path');

const healthRoutes = require('./routes/health');
const authRoutes = require('./routes/auth');
const userRoutes = require('./routes/users');
const taskRoutes = require('./routes/tasks');
const recommendationRoutes = require('./routes/recommendations');
const { authMiddleware } = require('./middleware/authMiddleware');
const { notFoundHandler, errorHandler } = require('./middleware/errorHandler');

const app = express();

app.use(cors());
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));

if (process.env.NODE_ENV !== 'test') {
  app.use(morgan('dev'));
}

app.use('/api/health', healthRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/tasks', taskRoutes);
app.use('/api/users', authMiddleware, userRoutes);
app.use('/api/recommendations', authMiddleware, recommendationRoutes);
const learningRoutes = require('./routes/learning');
app.use('/api/learning', authMiddleware, learningRoutes);

const frontendDistPath = path.join(__dirname, '..', 'frontend', 'dist');
const publicPath = path.join(__dirname, 'public');

app.use(express.static(frontendDistPath));
app.use(express.static(publicPath));

app.get('*', (req, res, next) => {
  if (req.path.startsWith('/api')) {
    return next();
  }
  return res.sendFile(path.join(frontendDistPath, 'index.html'), (error) => {
    if (error) {
      res.sendFile(path.join(publicPath, 'index.html'));
    }
  });
});

app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;
