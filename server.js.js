// server.js
import app from './src/app.js';
import Database from './src/config/database.js';
import dotenv from 'dotenv';

dotenv.config();

// Inicialização DINÂMICA do Singleton do Database
Database.initialize({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || 'password',
  database: process.env.DB_NAME || 'digital_books',
  port: Number(process.env.DB_PORT) || 3306
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`🚀 Microsserviço de Digital Books rodando na porta ${PORT}`);
});