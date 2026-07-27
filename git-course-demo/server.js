import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import 'dotenv/config';

import subjectsRouter from './routes/subjects.js';
import chatRouter from './routes/chat.js';
import historyRouter from './routes/history.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const port = Number(process.env.PORT || 3000);

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

app.get('/api/health', (_req, res) => {
  res.json({ ok: true });
});

app.use('/api/subjects', subjectsRouter);
app.use('/api/chat', chatRouter);
app.use('/api/history', historyRouter);

app.listen(port, () => {
  console.log(`Subject AI listening on http://localhost:${port}`);
});
