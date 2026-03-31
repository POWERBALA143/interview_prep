import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import morgan from 'morgan';

import authRoutes from './routes/auth.js';
import aptitudeRoutes from './routes/aptitude.js';
import gdRoutes from './routes/gd.js';
import hrRoutes from './routes/hr.js';

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/aptitude', aptitudeRoutes);
app.use('/api/gd', gdRoutes);
app.use('/api/hr', hrRoutes);

// Health check
app.get('/api/health', (req, res) => res.json({ status: 'OK', message: 'InterviewPrep AI (Supabase Edition) running' }));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📡 Linked to Supabase: ${process.env.SUPABASE_URL}`);
});

export default app;
