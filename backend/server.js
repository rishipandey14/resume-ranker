import express from "express";
import cors from "cors";

import uploadRoutes from "./routes/upload.js";
import candidateRoutes from "./routes/candidates.js";
import rankRoutes from "./routes/rank.js";
import queueRoutes from "./routes/queue.js";
import scoreRoutes from "./routes/score.js";

const app = express();
app.use(cors());
app.use(express.json());

app.use("/upload", uploadRoutes);
app.use("/candidates", candidateRoutes);
app.use("/rank", rankRoutes);
app.use("/queue", queueRoutes);
app.use("/score", scoreRoutes);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));