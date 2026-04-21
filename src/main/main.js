const { app, BrowserWindow, ipcMain } = require("electron");
const path = require("path");
const Store = require("electron-store");
const { GitHubAPI, sleep } = require("./github-api");

const store = new Store({
    defaults: {
        token: "",
        org: "",
    },
});

let mainWindow;

function createWindow() {
    mainWindow = new BrowserWindow({
        width: 900,
        height: 680,
        minWidth: 800,
        minHeight: 600,
        icon: path.join(__dirname, "../../assets/icon.png"),
        frame: false,
        transparent: false,
        backgroundColor: "#0a0e1a",
        webPreferences: {
            preload: path.join(__dirname, "preload.js"),
            nodeIntegration: false,
            contextIsolation: true,
        },
    });

    mainWindow.loadFile(path.join(__dirname, "../renderer/index.html"));
}

app.whenReady().then(createWindow);

app.on("window-all-closed", () => {
    if (process.platform !== "darwin") app.quit();
});

// ========== IPC Handlers ==========

// Lấy cấu hình đã lưu
ipcMain.handle("get-config", () => {
    return {
        token: store.get("token"),
        org: store.get("org"),
    };
});

// Lưu cấu hình
ipcMain.handle("save-config", (_event, config) => {
    if (config.token) store.set("token", config.token);
    if (config.org) store.set("org", config.org);
    return { success: true };
});

// Kiểm tra kết nối
ipcMain.handle("test-connection", async (_event, token, org) => {
    const github = new GitHubAPI(token, org);
    return await github.testConnection();
});

// Lấy danh sách Teams hiện có
ipcMain.handle("get-existing-teams", async (_event, token, org) => {
    const github = new GitHubAPI(token, org);
    return await github.getExistingTeams();
});

// Bắt đầu quá trình tạo Sessions
ipcMain.handle("start-creation", async (event, params) => {
    const { token, org, startFrom, sessions, exercises } = params;
    const github = new GitHubAPI(token, org);

    const sendLog = (type, message) => {
        mainWindow.webContents.send("log-message", { type, message });
    };

    const sendProgress = (current, total, label) => {
        mainWindow.webContents.send("progress-update", {
            current,
            total,
            label,
        });
    };

    // Tính tổng số bước: mỗi session = 1 team + N exercises + 1 generalPractice
    const totalSteps = sessions * (1 + exercises + 1);
    let currentStep = 0;

    // Lấy danh sách teams đã tồn tại
    const existingResult = await github.getExistingTeams();
    const existing = existingResult.teams || [];

    sendLog("info", `🔍 Đang kiểm tra Sessions trong Org [${org}]...`);

    for (let i = 0; i < sessions; i++) {
        const sessionIndex = startFrom + i;
        const sessionName = `SESSION-${String(sessionIndex).padStart(2, "0")}`;

        if (existing.includes(sessionName)) {
            sendLog("warn", `⏭ Bỏ qua Team ${sessionName} (đã tồn tại)`);
            currentStep += 1 + exercises + 1;
            sendProgress(currentStep, totalSteps, `Skipped ${sessionName}`);
            continue;
        }

        // Tạo Team
        sendLog("info", `📁 Đang tạo Team: ${sessionName}`);
        const teamResult = await github.createTeam(sessionName);
        currentStep++;
        await sleep(500);

        if (!teamResult.success) {
            sendLog(
                "error",
                `❌ Team ${sessionName}: ${teamResult.error}`,
            );
            currentStep += exercises + 1;
            sendProgress(currentStep, totalSteps, `Failed ${sessionName}`);
            continue;
        }

        sendLog("success", `✅ Team created: ${sessionName}`);

        // Tạo Exercises
        for (let j = 1; j <= exercises; j++) {
            const repoName = `${sessionName}-Exercise_${String(j).padStart(2, "0")}`;
            sendLog("info", `   📄 Đang tạo Repo: ${repoName}`);

            const repoResult = await github.createRepo(repoName);
            currentStep++;

            if (repoResult.success) {
                sendLog("success", `   ✅ Repo: ${repoName}`);
                await github.addRepoToTeam(teamResult.slug, repoName);
                sendLog(
                    "info",
                    `   🔗 Đã add ${repoName} vào team ${sessionName} (READ)`,
                );
            } else {
                sendLog(
                    "error",
                    `   ❌ Repo ${repoName}: ${repoResult.error}`,
                );
            }

            sendProgress(currentStep, totalSteps, repoName);
            await sleep(300);
        }

        // Tạo GeneralPractice
        const generalRepo = `${sessionName}-GeneralPractice`;
        sendLog("info", `   📄 Đang tạo Repo: ${generalRepo}`);

        const genResult = await github.createRepo(generalRepo);
        currentStep++;

        if (genResult.success) {
            sendLog("success", `   ✅ Repo: ${generalRepo}`);
            await github.addRepoToTeam(teamResult.slug, generalRepo);
            sendLog(
                "info",
                `   🔗 Đã add ${generalRepo} vào team ${sessionName} (READ)`,
            );
        } else {
            sendLog(
                "error",
                `   ❌ Repo ${generalRepo}: ${genResult.error}`,
            );
        }

        sendProgress(currentStep, totalSteps, generalRepo);
        await sleep(300);
    }

    sendLog("success", "🎉 Hoàn thành tất cả!");
    sendProgress(totalSteps, totalSteps, "Done!");

    return { success: true };
});

// Window controls (custom title bar)
ipcMain.handle("window-minimize", () => mainWindow.minimize());
ipcMain.handle("window-maximize", () => {
    if (mainWindow.isMaximized()) {
        mainWindow.unmaximize();
    } else {
        mainWindow.maximize();
    }
});
ipcMain.handle("window-close", () => mainWindow.close());
