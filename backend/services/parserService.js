import { execFile } from "child_process";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PARSER_PATH = path.resolve(__dirname, "..", "..", "python", "parser.py");

function tryExec(cmd, args, options) {
  return new Promise((resolve, reject) => {
    execFile(cmd, args, options, (error, stdout, stderr) => {
      if (error) return reject({ error, stderr });
      resolve(stdout);
    });
  });
}

export async function parseResume(filePath) {
  const absPath = path.resolve(filePath);
  const cwd = path.resolve(__dirname, "..", "..");

  // Try common python commands in order
  const candidates = [process.env.PYTHON_CMD || "python3", "python", "py"];

  let lastErr = null;
  for (const cmd of candidates) {
    try {
      const out = await tryExec(cmd, [PARSER_PATH, absPath], { cwd });
      try {
        return JSON.parse(out);
      } catch (err) {
        throw new Error("Invalid JSON from parser");
      }
    } catch (err) {
      lastErr = err;
      // try next candidate
    }
  }

  throw lastErr?.error || new Error("Failed to run parser: no python runtime found");
}