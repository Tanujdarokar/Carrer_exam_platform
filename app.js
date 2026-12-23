const express = require('express');
const cors = require('cors');
const authRoutes = require('./routes/auth.routes');
const examRoutes = require('./routes/exam.routes');
const hrRoutes = require('./routes/hr.routes');
const proctorRoutes = require('./routes/proctor.routes');
const errorHandler = require('./middleware/errorHandler');

const app = express();

app.use(cors({ origin: '*' }));
app.use(express.json({ limit: '15mb' }));
app.use(express.urlencoded({ extended: true, limit: '15mb' }));

// Health Check
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'UP', service: 'HireGuard Core Backend', timestamp: new Date() });
});

// API Routes
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/exams', examRoutes);
app.use('/api/v1/hr', hrRoutes);
app.use('/api/v1/proctor', proctorRoutes);

// Centralized Error Handling
app.use(errorHandler);

module.exports = app;

