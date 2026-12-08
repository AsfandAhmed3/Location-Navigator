const express = require('express');
const cookieParser = require('cookie-parser');
const morgan = require('morgan');
const env = require('./config/env');
const {
  helmetMiddleware,
  corsMiddleware,
  apiLimiter,
  mongoSanitizeMiddleware,
} = require('./middleware/security');
const { errorHandler } = require('./middleware/errorHandler');

const authRoutes = require('./routes/authRoutes');
const trackingLinkRoutes = require('./routes/trackingLinkRoutes');
const publicTrackRoutes = require('./routes/publicTrackRoutes');
const analyticsRoutes = require('./routes/analyticsRoutes');

const app = express();

// Trust reverse proxy securely (e.g., Render, Nginx, Cloudflare)
app.set('trust proxy', env.trustProxy);

// Security & request parsing middleware
app.use(helmetMiddleware);
app.use(corsMiddleware);
app.use(express.json({ limit: '100kb' }));
app.use(cookieParser());
app.use(mongoSanitizeMiddleware);

if (env.nodeEnv !== 'test') {
  app.use(morgan('dev'));
}

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.use('/api', apiLimiter);
app.use('/api/auth', authRoutes);
app.use('/api/links', trackingLinkRoutes);
app.use('/api/track', publicTrackRoutes);
app.use('/api', analyticsRoutes);

app.use((_req, res) => {
  res.status(404).json({ message: 'API endpoint not found.' });
});

app.use(errorHandler);

module.exports = app;
