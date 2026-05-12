import express from "express";
import { getJob } from "../queue/resumeQueue.js";

const router = express.Router();

router.get("/:id", (req, res) => {
  const id = req.params.id;
  const job = getJob(id);
  if (!job) return res.status(404).json({ error: "Job not found" });
  res.json(job);
});

export default router;
