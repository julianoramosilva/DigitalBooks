import express from 'express';
import cors from 'cors';
import path from 'path';
import livroRoutes from './routes/livroRoutes.js';
import { errorHandler } from './middlewares/errorHandler.js';

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Servindo os arquivos de capa estáticos na rota /uploads
app.use('/uploads', express.static(path.resolve('public/uploads')));

// Rotas da API
app.use('/api/v1/books', livroRoutes);

app.use(errorHandler);

export default app;