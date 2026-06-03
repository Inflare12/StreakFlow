const { contextBridge } = require("electron");

contextBridge.exposeInMainWorld("streakflowDesktop", {
  platform: process.platform
});
