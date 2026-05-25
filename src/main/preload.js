const { contextBridge, ipcRenderer, webUtils } = require("electron");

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

    // Bulk Deployer API
    getAllTeams: (token, org) => ipcRenderer.invoke("get-all-teams", token, org),
    githubCreateTeam: (token, org, name) => ipcRenderer.invoke("github-create-team", token, org, name),
    githubCreateRepo: (token, org, name, isPrivate) => ipcRenderer.invoke("github-create-repo", token, org, name, isPrivate),
    githubAddRepoToTeam: (token, org, teamSlug, repoName, permission) => ipcRenderer.invoke("github-add-repo-to-team", token, org, teamSlug, repoName, permission),
    scanDirectory: (folderPath) => ipcRenderer.invoke("scan-directory", folderPath),
    promptOverwrite: (folderName) => ipcRenderer.invoke("prompt-overwrite", folderName),
    gitPushFolder: (params) => ipcRenderer.invoke("git-push-folder", params),
    getFilePath: (file) => webUtils.getPathForFile(file),

    // Window controls
    windowMinimize: () => ipcRenderer.invoke("window-minimize"),
    windowMaximize: () => ipcRenderer.invoke("window-maximize"),
    windowClose: () => ipcRenderer.invoke("window-close"),
});
