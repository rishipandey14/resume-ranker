import { parseResume } from "../services/parserService.js";
import { readDB, writeDB } from "../db/db.js";
import { v4 as uuid } from "uuid";
import path from "path";

const queue = [];
const jobs = new Map(); // jobId -> job
let activeWorkers = 0;

const MAX_CONCURRENT = Number(process.env.MAX_CONCURRENT || 5);

export function addToQueue(filePath, options = {}) {
  const job = {
    id: uuid(),
    filePath: path.resolve(filePath),
    status: "queued",
    createdAt: Date.now(),
    updatedAt: Date.now()
  };

  // attach options
  job.skipIntegration = Boolean(options.skipIntegration);
  job.metadata = options.metadata || {};

  queue.push(job);
  jobs.set(job.id, job);
  processQueue();

  return job;
}

export function getJob(id) {
  return jobs.get(id) || null;
}

function processQueue() {
  if (activeWorkers >= MAX_CONCURRENT) return;
  if (queue.length === 0) return;

  const job = queue.shift();
  activeWorkers++;

  processJob(job)
    .then(() => {
      activeWorkers--;
      processQueue(); // process next
    })
    .catch(() => {
      activeWorkers--;
      processQueue();
    });
}

async function notifyIntegration(candidate) {
  const url = process.env.TASK_TRACKER_CANDIDATE_URL; // e.g. http://localhost:7000/integrations/candidates
  if (!url) return;

  try {
    if (typeof fetch === "undefined") {
      // Node <18 fallback: try dynamic import of node-fetch
      const { default: fetchFn } = await import('node-fetch');
      await fetchFn(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(candidate)
      });
    } else {
      await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(candidate)
      });
    }
  } catch (err) {
    console.warn('Integration POST failed:', err?.message || err);
  }
}

async function processJob(job) {
  try {
    job.status = "processing";
    job.updatedAt = Date.now();

    const parsed = await parseResume(job.filePath);

    const db = readDB();

    const candidate = {
      id: uuid(),
      ...parsed,
      ...job.metadata,
      score: 0,
      rank: null,
      createdAt: new Date().toISOString()
    };

    db.candidates.push(candidate);
    writeDB(db);

    // attempt to notify external system (optional)
    if (!job.skipIntegration) {
      await notifyIntegration(candidate);
    }

    job.status = "done";
    job.result = { candidateId: candidate.id };
    job.updatedAt = Date.now();
    jobs.set(job.id, job);
  } catch (err) {
    job.status = "failed";
    job.error = err?.message || String(err);
    job.updatedAt = Date.now();
    jobs.set(job.id, job);
    console.error("Job failed:", err);
  }
}