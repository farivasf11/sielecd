import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

if (!process.env.DATABASE_URL) {
  const dbFile = path.join(__dirname, "..", "prisma", "dev.db");
  process.env.DATABASE_URL = pathToFileURL(dbFile).href;
}

if (!process.env.PORT) {
  process.env.PORT = "4000";
}
