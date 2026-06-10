import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';

dotenv.config();

import authRoutes from './routes/auth.routes';
import menuRoutes from './routes/menu.routes';
import ordersRoutes from './routes/orders.routes';
import inventoryRoutes from './routes/inventory.routes';
import reservationsRoutes from './routes/reservations.routes';
import reportsRoutes from './routes/reports.routes';
import usersRoutes from './routes/users.routes';
import branchesRoutes from './routes/branches.routes';
import reviewsRoutes from './routes/reviews.routes';

const app = express();

const allowedOrigin = process.env.FRONTEND_URL || 'http://localhost:5173';
app.use(cors({
  origin: allowedOrigin,
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));
app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/menu', menuRoutes);
app.use('/api/orders', ordersRoutes);
app.use('/api/inventory', inventoryRoutes);
app.use('/api/reservations', reservationsRoutes);
app.use('/api/reports', reportsRoutes);
app.use('/api/users', usersRoutes);
app.use('/api/branches', branchesRoutes);
app.use('/api/reviews', reviewsRoutes);

app.get('/api/health', (_req, res) => res.json({ status: 'ok' }));

export default app;
