import 'dotenv/config';
import path from 'path';
import express from 'express';
import cors from 'cors';
import authRoutes from './routes/authRoutes';
import providerRoutes from './routes/providerRoutes';
import userRoutes from './routes/userRoutes';
import servicesRoutes from './routes/servicesRoutes';
import userBookingRoutes from './routes/userBookingRoutes';
import adminRoutes from './routes/adminRoutes';
import { errorHandler } from './middleware/errorHandler';
import * as categoryController from './controllers/categoryController';

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use('/uploads', express.static(path.join(process.cwd(), 'uploads')));

app.use('/auth', authRoutes);
app.get('/categories', categoryController.listCategories);
app.use('/services', servicesRoutes);
app.use('/user', userRoutes);
app.use('/bookings', userBookingRoutes);
app.use('/provider', providerRoutes);
app.use('/admin', adminRoutes);

app.get('/health', (_req, res) => {
  res.json({ success: true, message: 'OK' });
});

app.use(errorHandler);

export default app;
