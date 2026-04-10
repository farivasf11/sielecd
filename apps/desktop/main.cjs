"use strict";

const { app, BrowserWindow, dialog } = require("electron");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
const { spawn, spawnSync } = require("node:child_process");

const isDev = !app.isPackaged;
const API_PORT = process.env.PORT || "4000";

/** @type {import('child_process').ChildProcess | null} */
let apiChild = null;
let apiStderrTail = "";

function apiRootPath() {
  if (app.isPackaged) {
    return path.join(process.resourcesPath, "api");
  }
  return path.resolve(__dirname, "..", "..", "backend");
}

/**
 * Prisma SQLite: on Windows use file:C:/... (not always reliable with file:/// + spaces).
 * On macOS/Linux use a proper file URL.
 */
function databaseUrl() {
  const dbPath = path.resolve(path.join(app.getPath("userData"), "sielecd.db"));
  if (process.platform === "win32") {
    return "file:" + dbPath.replace(/\\/g, "/");
  }
  return pathToFileURL(dbPath).href;
}

function runPrismaMigrate(apiRoot, dbUrl) {
  const prismaCli = path.join(
    apiRoot,
    "node_modules",
    "prisma",
    "build",
    "index.js"
  );
  const result = spawnSync(process.execPath, [prismaCli, "migrate", "deploy"], {
    cwd: apiRoot,
    env: {
      ...process.env,
      ELECTRON_RUN_AS_NODE: "1",
      DATABASE_URL: dbUrl,
    },
    stdio: "pipe",
    encoding: "utf8",
  });
  const errText = [result.stderr, result.stdout].filter(Boolean).join("\n");
  if (result.status !== 0) {
    throw new Error(
      `Prisma migrate deploy falló (código ${result.status}).\n${errText || "(sin salida)"}`
    );
  }
  return true;
}

async function waitForApi() {
  const url = `http://127.0.0.1:${API_PORT}/api/healthcheck`;
  for (let i = 0; i < 100; i++) {
    if (
      apiChild &&
      apiChild.exitCode !== null &&
      apiChild.exitCode !== 0
    ) {
      throw new Error(
        `La API cerró antes de arrancar (código ${apiChild.exitCode}).\n${apiStderrTail || "(sin detalles en stderr)"}`
      );
    }
    try {
      const r = await fetch(url);
      if (r.ok) return;
    } catch {
      /* retry */
    }
    await new Promise((r) => setTimeout(r, 150));
  }
  throw new Error(
    "La API no respondió a tiempo en el puerto " +
      API_PORT +
      (apiStderrTail ? "\n" + apiStderrTail : "")
  );
}

function startBundledApiChild(apiRoot, dbUrl) {
  const entry = path.join(apiRoot, "src", "index.js");
  apiStderrTail = "";
  apiChild = spawn(process.execPath, [entry], {
    cwd: apiRoot,
    env: {
      ...process.env,
      ELECTRON_RUN_AS_NODE: "1",
      ELECTRON_RUN: "1",
      PORT: String(API_PORT),
      DATABASE_URL: dbUrl,
    },
    stdio: ["ignore", "ignore", "pipe"],
  });

  apiChild.stderr?.on("data", (chunk) => {
    const s = String(chunk);
    apiStderrTail += s;
    if (apiStderrTail.length > 6000) {
      apiStderrTail = apiStderrTail.slice(-4000);
    }
  });

  apiChild.on("error", (err) => {
    apiStderrTail += `\nspawn error: ${err.message}`;
  });

  return apiChild;
}

async function startBundledApi() {
  const apiRoot = apiRootPath();
  const dbUrl = databaseUrl();
  runPrismaMigrate(apiRoot, dbUrl);
  startBundledApiChild(apiRoot, dbUrl);
  await waitForApi();
}

function createWindow() {
  const win = new BrowserWindow({
    width: 1280,
    height: 800,
    webPreferences: {
      preload: path.join(__dirname, "preload.cjs"),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  if (isDev) {
    win.loadURL("http://127.0.0.1:5173");
    win.webContents.openDevTools({ mode: "detach" });
  } else {
    win.loadFile(path.join(process.resourcesPath, "renderer", "index.html"));
  }
  return win;
}

function showFatalError(err) {
  const msg = err && err.message ? err.message : String(err);
  const detail = err && err.stack ? err.stack : "";
  dialog.showErrorBox(
    "SIELECD — error al iniciar",
    msg + (detail ? "\n\n" + detail : "")
  );
}

app.whenReady().then(async () => {
  try {
    if (!isDev) {
      await startBundledApi();
    } else {
      process.env.ELECTRON_RUN = "1";
      process.env.PORT = String(API_PORT);
      await waitForApi();
    }
    createWindow();
  } catch (e) {
    console.error(e);
    showFatalError(e);
    app.quit();
  }
});

app.on("before-quit", () => {
  if (apiChild && !apiChild.killed) {
    apiChild.kill();
    apiChild = null;
  }
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") {
    app.quit();
  }
});

app.on("activate", () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});
