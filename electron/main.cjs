const { app, BrowserWindow, shell } = require("electron");
const { spawn } = require("node:child_process");
const path = require("node:path");
const http = require("node:http");

const PORT = process.env.STREAKFLOW_PORT || "3000";
const APP_URL = `http://127.0.0.1:${PORT}`;
let nextProcess = null;

function resolveProjectRoot() {
  return app.isPackaged ? process.resourcesPath + "\\app" : path.resolve(__dirname, "..");
}

function waitForServer(url, timeoutMs = 45000) {
  const deadline = Date.now() + timeoutMs;

  return new Promise((resolve, reject) => {
    const poll = () => {
      const request = http.get(`${url}/api/health`, (response) => {
        response.resume();
        if (response.statusCode && response.statusCode >= 200 && response.statusCode < 500) {
          resolve();
          return;
        }
        retry();
      });

      request.on("error", retry);
      request.setTimeout(2000, () => {
        request.destroy();
        retry();
      });
    };

    const retry = () => {
      if (Date.now() > deadline) {
        reject(new Error("Timed out waiting for StreakFlow server"));
        return;
      }
      setTimeout(poll, 600);
    };

    poll();
  });
}

function startNextServer() {
  const projectRoot = resolveProjectRoot();
  const nextBin = path.join(projectRoot, "node_modules", "next", "dist", "bin", "next");
  const command = process.execPath;
  const args = [nextBin, app.isPackaged ? "start" : "dev", "-p", PORT];

  nextProcess = spawn(command, args, {
    cwd: projectRoot,
    env: { ...process.env, NEXT_TELEMETRY_DISABLED: "1" },
    stdio: app.isPackaged ? "ignore" : "inherit",
    windowsHide: true
  });

  nextProcess.on("exit", () => {
    nextProcess = null;
  });
}

async function createWindow() {
  startNextServer();
  await waitForServer(APP_URL);

  const window = new BrowserWindow({
    width: 1240,
    height: 860,
    minWidth: 980,
    minHeight: 700,
    backgroundColor: "#F7FBFF",
    title: "StreakFlow",
    webPreferences: {
      preload: path.join(__dirname, "preload.cjs"),
      contextIsolation: true,
      nodeIntegration: false
    }
  });

  window.webContents.setWindowOpenHandler(({ url }) => {
    shell.openExternal(url);
    return { action: "deny" };
  });

  await window.loadURL(APP_URL);
}

app.whenReady().then(createWindow);

app.on("window-all-closed", () => {
  if (nextProcess) nextProcess.kill();
  if (process.platform !== "darwin") app.quit();
});

app.on("activate", () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});
