import express from 'express';
import { calculateScore } from '../services/scoringService.js';

const router = express.Router();

router.post('/', (req, res) => {
  const { job, candidates } = req.body;
  if (!job || !Array.isArray(candidates)) return res.status(400).json({ error: 'job and candidates required' });

  const out = candidates.map(c => {
    const score = calculateScore(c, job);
    return { ...c, score };
  });

  res.json(out);
});

export default router;
