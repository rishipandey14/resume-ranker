import express from "express";
import { readDB } from "../db/db.js";

const router = express.Router();

router.get("/", (req, res) => {
  const db = readDB();
  res.json(db.candidates);
});

router.get('/:id', (req, res) => {
  const db = readDB();
  const cand = db.candidates.find(c => c.id === req.params.id);
  if (!cand) return res.status(404).json({ error: 'Not found' });
  res.json(cand);
});

export default router;