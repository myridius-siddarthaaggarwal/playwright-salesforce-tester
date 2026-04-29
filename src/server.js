import path from 'path';

import dotenv from 'dotenv';
import express from 'express';

import apiRouter from './routes/api.js';

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT || 4300);

app.use(express.json({ limit: '2mb' }));
app.use('/api', apiRouter);
app.use(express.static(path.resolve(process.cwd(), 'src/public')));

app.get('*', (_req, res) => {
  res.sendFile(path.resolve(process.cwd(), 'src/public/index.html'));
});

app.listen(PORT, () => {
  // eslint-disable-next-line no-console
  console.log(`Salesforce MCP tester running at http://localhost:${PORT}`);
});
