import express from "express";
import multer from "multer";
import path from "path";
import fs from "fs";
import { addToQueue } from "../queue/resumeQueue.js";

const router = express.Router();

// ✅ Storage config with extension
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    const uploadDir = path.resolve("backend", "uploads");
    // ensure directory exists
    try {
      fs.mkdirSync(uploadDir, { recursive: true });
    } catch (err) {
      // ignore
    }
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    const ext = path.extname(file.originalname); // .pdf / .docx
    const filename = Date.now() + ext;
    cb(null, filename);
  }
});

const upload = multer({ storage });

router.post("/", upload.single("resume"), async (req, res) => {
  try {
    console.log("FILE OBJECT:", req.file); // 👈 important

    if (!req.file) {
      return res.status(400).json({ error: "No file received" });
    }

    const skipIntegration = req.headers['x-skip-integration'] === 'true' || req.query.skipIntegration === 'true';
    const metadata = {
      candidateId: req.body?.candidateId,
      companyCode: req.body?.companyCode,
      jobId: req.body?.jobId,
      name: req.body?.name,
      email: req.body?.email,
      phone: req.body?.phone,
      coverLetter: req.body?.coverLetter,
      resume_url: req.body?.resume_url,
    };
    const job = addToQueue(req.file.path, { skipIntegration, metadata });

    const base = process.env.RESUME_RANKER_BASE_URL || `http://localhost:${process.env.PORT || 5000}`;

    res.json({
      message: "Resume added to queue",
      jobId: job.id,
      statusUrl: `${base}/queue/${job.id}`
    });
  } catch (err) {
    console.error("UPLOAD ERROR:", err); // 👈 see this in terminal
    res.status(500).json({ error: err.message });
  }
});

export default router;