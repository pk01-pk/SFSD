const express = require('express');
const cors    = require('cors');
const helmet  = require('helmet');
const morgan  = require('morgan');

const { errorHandler, notFound } = require('./middleware/errorHandler');

const authRoutes         = require('./routes/auth');
const studentRoutes      = require('./routes/students');
const donorRoutes        = require('./routes/donors');
const applicationRoutes  = require('./routes/applications');
const sponsorshipRoutes  = require('./routes/sponsorships');
const donationRoutes     = require('./routes/donations');
const notificationRoutes = require('./routes/notifications');
const adminRoutes        = require('./routes/admin');
const publicRoutes       = require('./routes/public');

const app = express();

app.use(helmet());
const allowedOrigins = [
  'http://localhost:3000',
  'http://localhost:5173',
  ...(process.env.FRONTEND_URL ? [process.env.FRONTEND_URL] : []),
];
app.use(cors({
  origin: allowedOrigins,
  credentials: true
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

if (process.env.NODE_ENV !== 'test') {
  app.use(morgan('dev'));
}

app.get('/api/health', (req, res) => {
  res.json({
    success:   true,
    message:   'SFSD API is running',
    version:   '1.0.0',
    database:  'MySQL',
    timestamp: new Date().toISOString()
  });
});

app.use('/api/auth',          authRoutes);
app.use('/api/students',      studentRoutes);
app.use('/api/donors',        donorRoutes);
app.use('/api/applications',  applicationRoutes);
app.use('/api/sponsorships',  sponsorshipRoutes);
app.use('/api/donations',     donationRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/admin',         adminRoutes);
app.use('/api/public',        publicRoutes);

app.use(notFound);
app.use(errorHandler);

module.exports = app;