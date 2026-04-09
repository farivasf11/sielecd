"use strict";

const { app, BrowserWindow } = require("electron");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
const { spawnSync } = require("node:child_process");

const isDev = !app.isPackaged;
const API_PORT = process.env.PORT || "4000";

function apiRootPath() {
  if (app.isPackaged) {
    return path.join(process.resourcesPath, "api");
  }
  return path.resolve(__dirname, "..", "..", "backend");
}

function databaseUrl() {
  const dbPath = path.join(app.getPath("userData"), "sielecd.db");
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
    stdio: "inherit",
  });
  return result.status === 0;
}

async function waitForApi() {
  const url = `http://127.0.0.1:${API_PORT}/api/healthcheck`;
  for (let i = 0; i < 100; i++) {
    try {
      const r = await fetch(url);
      if (r.ok) return;
    } catch {
      /* retry */
    }
    await new Promise((r) => setTimeout(r, 150));
  }
  throw new Error("La API no respondió a tiempo en el puerto " + API_PORT);
}

async function startBundledApi() {
  const apiRoot = apiRootPath();
  const dbUrl = databaseUrl();
  process.env.ELECTRON_RUN = "1";
  process.env.PORT = API_PORT;
  process.env.DATABASE_URL = dbUrl;
  process.chdir(apiRoot);

  if (!runPrismaMigrate(apiRoot, dbUrl)) {
    console.error("prisma migrate deploy falló; la app podría no arrancar bien.");
  }

  const entry = path.join(apiRoot, "src", "index.js");
  await import(pathToFileURL(entry).href);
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

app.whenReady().then(async () => {
  try {
    if (!isDev) {
      await startBundledApi();
    } else {
      await waitForApi();
    }
    createWindow();
  } catch (e) {
    console.error(e);
    app.quit();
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
