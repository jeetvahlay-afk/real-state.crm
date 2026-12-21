import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { LeadModel, PropertyModel, DealModel } from './models/crmModels.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const distPath = path.resolve(__dirname, '../dist');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors({ origin: process.env.CORS_ORIGIN || 'http://localhost:5173' }));
app.use(express.json());

app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    service: 'real-estate-crm-api',
    dbConnected: mongoose.connection.readyState === 1,
  });
});

// Lightweight REST endpoints backed by MongoDB when connected
app.get('/api/leads', async (_req, res) => {
  const leads = await LeadModel.find().sort({ createdAt: -1 }).lean();
  res.json(leads);
});

app.post('/api/leads', async (req, res) => {
  const created = await LeadModel.create(req.body);
  res.status(201).json(created);
});

app.get('/api/properties', async (_req, res) => {
  const props = await PropertyModel.find().sort({ createdAt: -1 }).lean();
  res.json(props);
});

app.post('/api/properties', async (req, res) => {
  const created = await PropertyModel.create(req.body);
  res.status(201).json(created);
});

app.get('/api/deals', async (_req, res) => {
  const deals = await DealModel.find().sort({ updatedAt: -1 }).lean();
  res.json(deals);
});

app.patch('/api/deals/:id/stage', async (req, res) => {
  const updated = await DealModel.findByIdAndUpdate(
    req.params.id,
    { stage: req.body.stage, lostReason: req.body.lostReason || '' },
    { new: true }
  );
  if (!updated) return res.status(404).json({ message: 'Deal not found' });
  res.json(updated);
});

if (fs.existsSync(distPath)) {
  app.use(express.static(distPath));
  app.get('*', (_req, res) => {
    res.sendFile(path.join(distPath, 'index.html'));
  });
}

async function start() {
  const uri = process.env.MONGODB_URI;
  if (uri) {
    try {
      await mongoose.connect(uri);
      console.log('Connected to MongoDB');
    } catch (err) {
      console.warn('MongoDB unavailable; running API without DB connection:', err.message);
    }
  }
  app.listen(PORT, () => {
    console.log(`CRM API server listening on port ${PORT}`);
  });
}

start();
