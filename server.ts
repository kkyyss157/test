import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = 3000;
const DATA_DIR = path.resolve(__dirname, 'data');
const SITE_DATA_FILE = path.join(DATA_DIR, 'site-data.json');
const INQUIRIES_FILE = path.join(DATA_DIR, 'inquiries.json');

function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function readJsonFile<T>(filePath: string): T | null {
  try {
    if (!fs.existsSync(filePath)) return null;
    const raw = fs.readFileSync(filePath, 'utf-8');
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

function writeJsonFile(filePath: string, data: unknown) {
  ensureDataDir();
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf-8');
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '15mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  app.get('/api/site-data', (_req, res) => {
    const data = readJsonFile(SITE_DATA_FILE);
    if (!data) {
      res.status(200).json({ exists: false, data: null });
      return;
    }
    res.json({ exists: true, data });
  });

  app.put('/api/site-data', (req, res) => {
    const payload = req.body;
    if (!payload || typeof payload !== 'object') {
      res.status(400).json({ error: '유효하지 않은 데이터 형식입니다.' });
      return;
    }
    writeJsonFile(SITE_DATA_FILE, payload);
    res.json({ ok: true, updatedAt: new Date().toISOString() });
  });

  app.post('/api/site-data/reset', (_req, res) => {
    if (fs.existsSync(SITE_DATA_FILE)) {
      fs.unlinkSync(SITE_DATA_FILE);
    }
    res.json({ ok: true });
  });

  app.get('/api/inquiries', (_req, res) => {
    const list = readJsonFile<unknown[]>(INQUIRIES_FILE) ?? [];
    res.json({ inquiries: list });
  });

  app.post('/api/inquiries', (req, res) => {
    const { name, company, email, phone, serviceType, budget, message } = req.body ?? {};
    if (!name || !email || !message) {
      res.status(400).json({ error: '성함, 이메일, 프로젝트 내용은 필수 입력 항목입니다.' });
      return;
    }
    const existing = readJsonFile<Array<Record<string, unknown>>>(INQUIRIES_FILE) ?? [];
    const newInquiry = {
      id: `inq_${Date.now()}`,
      name: String(name).trim(),
      company: String(company ?? '').trim(),
      email: String(email).trim(),
      phone: String(phone ?? '').trim(),
      serviceType: String(serviceType ?? '로고 · 브랜드 아이덴티티').trim(),
      budget: String(budget ?? '협의').trim(),
      message: String(message).trim(),
      status: 'new',
      createdAt: new Date().toISOString(),
    };
    const updated = [newInquiry, ...existing];
    writeJsonFile(INQUIRIES_FILE, updated);
    res.status(201).json({ ok: true, inquiry: newInquiry });
  });

  app.patch('/api/inquiries/:id', (req, res) => {
    const { id } = req.params;
    const { status } = req.body ?? {};
    const existing = readJsonFile<Array<Record<string, unknown>>>(INQUIRIES_FILE) ?? [];
    const idx = existing.findIndex((item) => item.id === id);
    if (idx === -1) {
      res.status(404).json({ error: '문의를 찾을 수 없습니다.' });
      return;
    }
    existing[idx] = { ...existing[idx], status };
    writeJsonFile(INQUIRIES_FILE, existing);
    res.json({ ok: true, inquiry: existing[idx] });
  });

  app.delete('/api/inquiries/:id', (req, res) => {
    const { id } = req.params;
    const existing = readJsonFile<Array<Record<string, unknown>>>(INQUIRIES_FILE) ?? [];
    const filtered = existing.filter((item) => item.id !== id);
    writeJsonFile(INQUIRIES_FILE, filtered);
    res.json({ ok: true });
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Ding Studio server running at http://localhost:${PORT}`);
  });
}

startServer();
