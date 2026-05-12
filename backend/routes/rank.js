import express from "express";
import { readDB, writeDB } from "../db/db.js";
import { calculateScore } from "../services/scoringService.js";

const router = express.Router();

router.post("/", (req, res) => {
  const job = req.body;
  const db = readDB();

  db.candidates.forEach(c => {
    c.score = calculateScore(c, job);
  });

  db.candidates.sort((a, b) => b.score - a.score);

  db.candidates.forEach((c, i) => {
    c.rank = i + 1;
  });

  writeDB(db);

  res.json(db.candidates);
});

export default router;