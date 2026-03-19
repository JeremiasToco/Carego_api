import cors from 'cors';
import express from 'express';
import morgan from 'morgan';
import path from 'path';
import { env } from './config/env.js';
import apiRouter from './routes/index.js';

const app = express();

app.use(cors());
app.use(express.json());
app.use(morgan('dev'));
app.use('/uploads', express.static(path.resolve('uploads')));

app.get('/health', (_, res) => {
  res.json({ status: 'ok', service: 'carego-api', timestamp: new Date().toISOString() });
});

app.use('/api', apiRouter);

app.use((req, res) => {
  res.status(404).json({ error: `Rota não encontrada: ${req.method} ${req.originalUrl}` });
});

app.use((error, req, res, next) => {
  console.error(error);
  if (res.headersSent) {
    return next(error);
  }

  return res.status(500).json({ error: 'Erro interno no servidor.' });
});

app.listen(env.port, () => {
  console.log(`CAREGO API online na porta ${env.port}`);
});
