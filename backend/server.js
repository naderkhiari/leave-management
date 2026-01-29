import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import rateLimit from 'express-rate-limit';
import cookieParser from 'cookie-parser';
import './cron/imports.js';

import employeeRoutes from './routes/employee.routes.js';
import userRoutes from './routes/user.routes.js';
import leaveRoutes from './routes/leave.routes.js';
import messageRoutes from './routes/message.routes.js';
import nonWorkingDayRoutes from './routes/nonWorkingDay.routes.js';

const app = express();

app.use(cors({
  origin: 'http://localhost:3000', 
  credentials: true              
}));
app.use(express.json());
app.use(cookieParser());
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 9999, // limit each IP to 100 requests per windowMs
  message: 'Too many requests from this IP, please try again after 15 minutes'
});
app.use(apiLimiter);

app.use('/api/employees', employeeRoutes);
app.use('/api/users', userRoutes);
app.use('/api/leaves', leaveRoutes);
app.use('/api/messages', messageRoutes);
app.use('/api/nonworkingdays', nonWorkingDayRoutes);
app.get('/', (req, res) => {
  res.send('API is running');
});


mongoose.connect('mongodb://127.0.0.1:27017/leave_app')
  .then(() => console.log('MongoDB connected'))
  .catch(err => console.error(err));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});