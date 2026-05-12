import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DB_PATH = path.resolve(__dirname, "db.json");

export function readDB() {
  try {
    return JSON.parse(fs.readFileSync(DB_PATH));
  } catch (err) {
    // If DB doesn't exist or is invalid, return default structure
    return { candidates: [] };
  }
}

export function writeDB(data) {
  fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2));
}