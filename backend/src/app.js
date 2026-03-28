import express from 'express';
import cookieParser from 'cookie-parser';
import authRoutes from './routes/auth.routes.js';
import musicRoutes from './routes/music.routes.js';
import cors from 'cors';

  
const app = express()

app.use(cors({
   origin: 'http://localhost:5173', 
   credentials: true 
}))
app.use(express.json());
app.use(cookieParser());




app.use('/api/auth', authRoutes);
app.use('/api/music', musicRoutes);

export default app;