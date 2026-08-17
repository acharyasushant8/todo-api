const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');

const taskRoutes = require('./routes/taskRoutes');
const { notFoundHandler, globalErrorHandler } = require('./middleware/errorHandler');

const app = express();

// ---- Global middleware layers ----
app.use(helmet()); // secure HTTP headers
app.use(cors({ origin: process.env.CORS_ORIGIN || '*' }));
app.use(express.json()); // safely parse incoming JSON bodies
app.use(express.urlencoded({ extended: true }));

if (process.env.NODE_ENV !== 'test') {
  app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'));
}

// ---- Health check ----
app.get('/health', (req, res) => {
  res.status(200).json({ success: true, message: 'API is healthy' });
});

// ---- API routes ----
app.use('/api/tasks', taskRoutes);

// ---- 404 + global error handler (must be registered last) ----
app.use(notFoundHandler);
app.use(globalErrorHandler);

module.exports = app;
