import fs from 'fs/promises';
import path from 'path';

import express from 'express';
import multer from 'multer';

import { parseInputFile } from '../services/importer.js';
import { generateModuleScripts } from '../services/scriptGenerator.js';
import { runGeneratedTests } from '../services/runner.js';
import { getDataset, getRun, listDatasets, listRuns, saveDataset, saveRun, updateRun } from '../services/store.js';

const router = express.Router();
const upload = multer({ dest: path.resolve(process.cwd(), 'uploads') });

router.get('/health', (_req, res) => {
  res.json({ status: 'ok', ts: new Date().toISOString() });
});

router.get('/datasets', (_req, res) => {
  res.json({ datasets: listDatasets() });
});

router.post('/import', upload.single('file'), async (req, res) => {
  const uploadedPath = req.file?.path;
  try {
    if (!req.file)
      return res.status(400).json({ error: 'File is required' });

    const dataset = await parseInputFile(req.file.path, req.file.originalname);
    saveDataset(dataset);

    return res.status(201).json({ dataset });
  } catch (error) {
    return res.status(400).json({ error: error.message });
  } finally {
    if (uploadedPath) {
      await fs.unlink(uploadedPath).catch(() => {});
    }
  }
});

router.get('/datasets/:id', (req, res) => {
  const dataset = getDataset(req.params.id);
  if (!dataset)
    return res.status(404).json({ error: 'Dataset not found' });
  return res.json({ dataset });
});

router.post('/generate', async (req, res) => {
  try {
    const { datasetId, mode = 'review' } = req.body || {};
    const dataset = getDataset(datasetId);
    if (!dataset)
      return res.status(404).json({ error: 'Dataset not found' });

    const generated = await generateModuleScripts(dataset, { mode });
    let run = null;

    if (mode === 'auto') {
      const execution = runGeneratedTests({});
      saveRun({
        id: execution.runId,
        status: 'running',
        module: 'all',
        createdAt: new Date().toISOString(),
      });

      execution.completion.then(result => {
        updateRun(result.runId, {
          ...result,
          status: result.code === 0 ? 'passed' : 'failed',
        });
      });

      run = { id: execution.runId, status: 'running' };
    }

    return res.json({ generated, run });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

router.post('/run', async (req, res) => {
  try {
    const { moduleName } = req.body || {};
    const execution = runGeneratedTests({ moduleName });
    saveRun({
      id: execution.runId,
      status: 'running',
      module: moduleName || 'all',
      createdAt: new Date().toISOString(),
    });

    execution.completion.then(result => {
      updateRun(result.runId, {
        ...result,
        status: result.code === 0 ? 'passed' : 'failed',
      });
    });

    return res.status(202).json({ runId: execution.runId, status: 'running' });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

router.get('/runs', (_req, res) => {
  res.json({ runs: listRuns() });
});

router.get('/runs/:id', (req, res) => {
  const run = getRun(req.params.id);
  if (!run)
    return res.status(404).json({ error: 'Run not found' });
  return res.json({ run });
});

export default router;
