// Configuration from the environment (.env file). Secrets never live in the code.
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";

export const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");

// reads a secret from the environment or, if missing, creates one and keeps it on this machine only
function secret(dataDir, envName, fileName) {
  if (process.env[envName]) return process.env[envName];
  const file = path.join(dataDir, fileName);
  if (!fs.existsSync(file)) fs.writeFileSync(file, crypto.randomBytes(32).toString("hex"), { mode: 0o600 });
  return fs.readFileSync(file, "utf8").trim();
}

export function loadConfig() {
  const envFile = path.join(ROOT, ".env");
  if (fs.existsSync(envFile)) process.loadEnvFile(envFile);

  const dataDir = path.resolve(ROOT, process.env.DATA_DIR || ".data");
  fs.mkdirSync(dataDir, { recursive: true, mode: 0o700 });

  return {
    host: process.env.HOST || "127.0.0.1",
    port: Number(process.env.PORT) || 4173,
    trustProxy: process.env.TRUST_PROXY === "1",
    githubUser: process.env.GITHUB_USER || "",
    dataDir,
    visitorSecret: secret(dataDir, "VISITOR_SECRET", "secret"),
    statusToken: secret(dataDir, "STATUS_TOKEN", "agent-token"),
  };
}
