const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("electronAPI", {
    // Cấu hình
    getConfig: () => ipcRenderer.invoke("get-config"),
    saveConfig: (config) => ipcRenderer.invoke("save-config", config),

    // Kiểm tra kết nối
    testConnection: (token, org) =>
        ipcRenderer.invoke("test-connection", token, org),

    // Lấy danh sách Teams
    getExistingTeams: (token, org) =>
        ipcRenderer.invoke("get-existing-teams", token, org),

    // Bắt đầu tạo Sessions
    startCreation: (params) => ipcRenderer.invoke("start-creation", params),

    // Lắng nghe log từ main process
    onLog: (callback) => {
        ipcRenderer.on("log-message", (_event, data) => callback(data));
    },

    // Lắng nghe tiến trình
    onProgress: (callback) => {
        ipcRenderer.on("progress-update", (_event, data) => callback(data));
    },

    // Window controls
    windowMinimize: () => ipcRenderer.invoke("window-minimize"),
    windowMaximize: () => ipcRenderer.invoke("window-maximize"),
    windowClose: () => ipcRenderer.invoke("window-close"),
});
