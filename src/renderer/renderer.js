// ========================================
// GitHub Session Creator — Renderer Logic
// ========================================

document.addEventListener("DOMContentLoaded", async () => {
    // === DOM Elements ===
    const inputToken = document.getElementById("inputToken");
    const inputOrg = document.getElementById("inputOrg");
    const inputStartFrom = document.getElementById("inputStartFrom");
    const inputSessions = document.getElementById("inputSessions");
    const inputExercises = document.getElementById("inputExercises");

    const btnToggleToken = document.getElementById("btnToggleToken");
    const btnSaveConfig = document.getElementById("btnSaveConfig");
    const btnTestConnection = document.getElementById("btnTestConnection");
    const btnStart = document.getElementById("btnStart");
    const btnClearLog = document.getElementById("btnClearLog");

    const connectionStatus = document.getElementById("connectionStatus");
    const progressContainer = document.getElementById("progressContainer");
    const progressLabel = document.getElementById("progressLabel");
    const progressPercent = document.getElementById("progressPercent");
    const progressFill = document.getElementById("progressFill");
    const logConsole = document.getElementById("logConsole");

    const iconEyeOff = document.getElementById("iconEyeOff");
    const iconEyeOn = document.getElementById("iconEyeOn");

    // Window control buttons
    const btnMinimize = document.getElementById("btnMinimize");
    const btnMaximize = document.getElementById("btnMaximize");
    const btnClose = document.getElementById("btnClose");

    // === Window Controls ===
    btnMinimize.addEventListener("click", () =>
        window.electronAPI.windowMinimize?.() ??
            window.electronAPI.invoke?.("window-minimize"),
    );
    btnMaximize.addEventListener("click", () =>
        window.electronAPI.windowMaximize?.() ??
            window.electronAPI.invoke?.("window-maximize"),
    );
    btnClose.addEventListener("click", () =>
        window.electronAPI.windowClose?.() ??
            window.electronAPI.invoke?.("window-close"),
    );

    // === Load Saved Config ===
    try {
        const config = await window.electronAPI.getConfig();
        if (config.token) inputToken.value = config.token;
        if (config.org) inputOrg.value = config.org;
    } catch (e) {
        // No saved config, ignore
    }

    // === Auto-detect next session ===
    async function autoDetectNextSession() {
        const token = inputToken.value.trim();
        const org = inputOrg.value.trim();
        if (!token || !org) return;

        try {
            const result = await window.electronAPI.getExistingTeams(
                token,
                org,
            );
            if (result.success && result.teams.length > 0) {
                const sessionNums = result.teams
                    .filter((name) => name.startsWith("SESSION-"))
                    .map((name) => parseInt(name.replace("SESSION-", "")))
                    .filter((n) => !isNaN(n));

                if (sessionNums.length > 0) {
                    const nextSession = Math.max(...sessionNums) + 1;
                    inputStartFrom.value = nextSession;
                    addLogEntry(
                        "info",
                        `Phát hiện ${sessionNums.length} Sessions. Tiếp tục từ SESSION-${String(nextSession).padStart(2, "0")}`,
                    );
                }
            }
        } catch (e) {
            // silently fail
        }
    }

    // === Toggle Token Visibility ===
    btnToggleToken.addEventListener("click", () => {
        const isPassword = inputToken.type === "password";
        inputToken.type = isPassword ? "text" : "password";
        iconEyeOff.style.display = isPassword ? "none" : "block";
        iconEyeOn.style.display = isPassword ? "block" : "none";
    });

    // === Save Config ===
    btnSaveConfig.addEventListener("click", async () => {
        const token = inputToken.value.trim();
        const org = inputOrg.value.trim();

        if (!token || !org) {
            showConnectionStatus(
                "error",
                "⚠️ Vui lòng nhập đủ Token và Organization",
            );
            return;
        }

        try {
            await window.electronAPI.saveConfig({ token, org });
            showConnectionStatus("success", "💾 Đã lưu cấu hình thành công!");
            addLogEntry("success", "Cấu hình đã được lưu vào hệ thống.");
        } catch (e) {
            showConnectionStatus("error", `❌ Lỗi: ${e.message}`);
        }
    });

    // === Test Connection ===
    btnTestConnection.addEventListener("click", async () => {
        const token = inputToken.value.trim();
        const org = inputOrg.value.trim();

        if (!token || !org) {
            showConnectionStatus(
                "error",
                "⚠️ Vui lòng nhập đủ Token và Organization",
            );
            return;
        }

        btnTestConnection.disabled = true;
        btnTestConnection.innerHTML =
            '<span class="btn-icon">⏳</span> Đang kiểm tra...';

        try {
            const result = await window.electronAPI.testConnection(token, org);
            if (result.success) {
                showConnectionStatus(
                    "success",
                    `✅ Kết nối thành công! Xin chào, ${result.user}`,
                );
                addLogEntry(
                    "success",
                    `Kết nối GitHub thành công — user: ${result.user}`,
                );

                // Auto-detect next session
                await autoDetectNextSession();
            } else {
                showConnectionStatus("error", `❌ ${result.error}`);
                addLogEntry("error", `Kết nối thất bại: ${result.error}`);
            }
        } catch (e) {
            showConnectionStatus("error", `❌ ${e.message}`);
        }

        btnTestConnection.disabled = false;
        btnTestConnection.innerHTML =
            '<span class="btn-icon">🔗</span> Test kết nối';
    });

    // === Start Creation ===
    let isRunning = false;

    btnStart.addEventListener("click", async () => {
        if (isRunning) return;

        const token = inputToken.value.trim();
        const org = inputOrg.value.trim();
        const startFrom = parseInt(inputStartFrom.value);
        const sessions = parseInt(inputSessions.value);
        const exercises = parseInt(inputExercises.value);

        if (!token || !org) {
            showConnectionStatus(
                "error",
                "⚠️ Vui lòng nhập Token và Organization trước",
            );
            return;
        }
        if (!startFrom || !sessions || !exercises) {
            showConnectionStatus(
                "error",
                "⚠️ Vui lòng điền đầy đủ thông số Session",
            );
            return;
        }

        isRunning = true;
        btnStart.classList.add("btn-running");
        btnStart.innerHTML =
            '<span class="btn-icon">⏳</span><span>Đang xử lý...</span>';
        btnStart.disabled = true;

        // Show progress
        progressContainer.style.display = "block";
        progressFill.style.width = "0%";
        progressPercent.textContent = "0%";

        try {
            await window.electronAPI.startCreation({
                token,
                org,
                startFrom,
                sessions,
                exercises,
            });
        } catch (e) {
            addLogEntry("error", `Lỗi hệ thống: ${e.message}`);
        }

        isRunning = false;
        btnStart.classList.remove("btn-running");
        btnStart.innerHTML =
            '<span class="btn-icon">🚀</span><span>Bắt đầu tạo</span>';
        btnStart.disabled = false;
    });

    // === Clear Log ===
    btnClearLog.addEventListener("click", () => {
        logConsole.innerHTML = "";
        addLogEntry("info", "Console đã được xóa.");
    });

    // === Listen for log messages from main process ===
    window.electronAPI.onLog((data) => {
        addLogEntry(data.type, data.message);
    });

    // === Listen for progress updates ===
    window.electronAPI.onProgress((data) => {
        const percent = Math.round((data.current / data.total) * 100);
        progressFill.style.width = `${percent}%`;
        progressPercent.textContent = `${percent}%`;
        progressLabel.textContent = data.label;
    });

    // === Utility Functions ===

    function addLogEntry(type, message) {
        const now = new Date();
        const time = now.toLocaleTimeString("vi-VN", { hour12: false });

        const entry = document.createElement("div");
        entry.className = `log-entry log-${type}`;
        entry.innerHTML = `
            <span class="log-time">${time}</span>
            <span class="log-text">${escapeHtml(message)}</span>
        `;

        logConsole.appendChild(entry);
        // Auto-scroll to bottom
        logConsole.scrollTop = logConsole.scrollHeight;
    }

    function showConnectionStatus(type, message) {
        connectionStatus.className = `connection-status show status-${type}`;
        connectionStatus.textContent = message;

        // Auto-hide after 5 seconds
        setTimeout(() => {
            connectionStatus.classList.remove("show");
        }, 5000);
    }

    function escapeHtml(text) {
        const div = document.createElement("div");
        div.textContent = text;
        return div.innerHTML;
    }
});
