import express from 'express';
import cors from 'cors';
import fs from 'node:fs/promises';
import path from 'node:path';

const app = express();
const PORT = Number(process.env.PORT || 3001);
const DATA_DIR = path.resolve(process.cwd(), 'data');

app.use(cors());
app.use(express.json({ limit: '25mb' }));

// ensure local repo directories exist
async function ensureStorage() {
  await fs.mkdir(path.join(DATA_DIR, 'projects'), { recursive: true });
  await fs.mkdir(path.join(DATA_DIR, 'library'), { recursive: true });
  await fs.mkdir(path.join(DATA_DIR, 'revisions'), { recursive: true });
}

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, service: 'ai-web-cad-studio-server', hasLlmKey: Boolean(process.env.LLM_API_KEY) });
});

app.get('/api/projects', async (_req, res) => {
  const files = await fs.readdir(path.join(DATA_DIR, 'projects'));
  res.json({ projects: files.filter((f) => f.endsWith('.json')) });
});

app.post('/api/projects/:name', async (req, res) => {
  const safeName = req.params.name.replace(/[^a-zA-Z0-9_-]/g, '_');
  const filePath = path.join(DATA_DIR, 'projects', `${safeName}.json`);
  await fs.writeFile(filePath, JSON.stringify(req.body, null, 2), 'utf-8');
  res.json({ saved: true, path: filePath });
});

app.post('/api/revisions/:project', async (req, res) => {
  const safeName = req.params.project.replace(/[^a-zA-Z0-9_-]/g, '_');
  const revId = `rev_${Date.now()}`;
  const filePath = path.join(DATA_DIR, 'revisions', `${safeName}_${revId}.json`);
  await fs.writeFile(filePath, JSON.stringify({ id: revId, ...req.body }, null, 2), 'utf-8');
  res.json({ ok: true, revId });
});

app.post('/api/library/step', async (req, res) => {
  const { filename, content } = req.body as { filename: string; content: string };
  const safeFile = path.basename(filename).replace(/[^a-zA-Z0-9._-]/g, '_');
  const filePath = path.join(DATA_DIR, 'library', safeFile);
  await fs.writeFile(filePath, content, 'utf-8');
  res.json({ ok: true, path: `library/${safeFile}` });
});

// secure server-side llm proxy so api keys never touch browser
app.post('/api/ai/chat', async (req, res) => {
  const apiKey = process.env.LLM_API_KEY;
  const baseUrl = process.env.LLM_BASE_URL || 'https://api.openai.com/v1';
  if (!apiKey) {
    res.status(503).json({
      error: 'LLM_API_KEY not configured on server. Use built-in local tool agent or set LLM_API_KEY.',
    });
    return;
  }
  try {
    const upstream = await fetch(`${baseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify(req.body),
    });
    const data = await upstream.json();
    res.status(upstream.status).json(data);
  } catch (err) {
    res.status(500).json({ error: String(err) });
  }
});

ensureStorage().then(() => {
  app.listen(PORT, () => {
    console.log(`ai-web-cad-studio backend listening on http://localhost:${PORT}`);
  });
});
