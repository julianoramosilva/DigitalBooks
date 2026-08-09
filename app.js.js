// src/app.js
import express from 'express';
import cors from 'cors';
import livroRoutes from './routes/livroRoutes.js';
import { errorHandler } from './middlewares/errorHandler.js';

const app = express();

app.use(cors());
app.use(express.json());

// Rotas do Microsserviço
app.use('/api/v1/books', livroRoutes);

// Middleware de Exceptions Global (Deve ser o ÚLTIMO app.use)
app.use(errorHandler);

export default app;