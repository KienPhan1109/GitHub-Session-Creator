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

    // === Bulk Deployer Logic ===
    const tabBtns = document.querySelectorAll('.tab-btn');
    const views = document.querySelectorAll('.view');
    tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            tabBtns.forEach(b => b.classList.remove('active'));
            views.forEach(v => v.classList.remove('active'));
            btn.classList.add('active');
            document.getElementById(btn.dataset.target + 'View').classList.add('active');
            if (btn.dataset.target === 'bulkDeployer') {
                loadTeams();
            }
        });
    });

    const dropZone = document.getElementById('dropZone');
    const folderInput = document.getElementById('folderInput');
    const btnSelectFolder = document.getElementById('btnSelectFolder');
    const stagingTbody = document.getElementById('stagingTbody');
    const inputTeamName = document.getElementById('inputTeamName');
    const selectTeam = document.getElementById('selectTeam');
    const btnDeployBulk = document.getElementById('btnDeployBulk');
    const checkAutoIgnore = document.getElementById('checkAutoIgnore');
    const bulkProgressWrapper = document.querySelector('.bulk-progress-wrapper');
    const bulkProgressFill = document.getElementById('bulkProgressFill');
    const bulkStatusText = document.getElementById('bulkStatusText');

    let stagedItems = [];

    async function loadTeams() {
        const token = inputToken.value.trim();
        const org = inputOrg.value.trim();
        if (!token || !org) return;
        
        selectTeam.innerHTML = '<option value="">...Loading...</option>';
        const result = await window.electronAPI.getAllTeams(token, org);
        selectTeam.innerHTML = '<option value="">-- Chọn Team đã có --</option>';
        if (result.success && result.teams) {
            result.teams.forEach(t => {
                const opt = document.createElement('option');
                opt.value = t.slug;
                opt.textContent = t.name;
                selectTeam.appendChild(opt);
            });
        }
    }

    selectTeam.addEventListener('change', (e) => {
        if (e.target.value) {
            inputTeamName.value = e.target.options[e.target.selectedIndex].text;
        }
    });

    btnSelectFolder.addEventListener('click', () => { folderInput.click(); });
    folderInput.addEventListener('change', async (e) => {
        if (e.target.files.length > 0) {
            // Because input[webkitdirectory] returns all subfiles, there's no native clear way to get the dropped folder's exact path gracefully without parsing paths. 
            // We will display an alert directing user to drag and drop instead for the best experience.
            alert("Vui lòng kéo & thả thư mục trực tiếp vào ô vuông thay vì chọn nút (nút chọn sẽ quét quá sâu vào tất cả file).");
            folderInput.value = "";
        }
    });

    dropZone.addEventListener('dragover', e => { e.preventDefault(); dropZone.classList.add('dragover'); });
    dropZone.addEventListener('dragleave', e => { e.preventDefault(); dropZone.classList.remove('dragover'); });
    dropZone.addEventListener('drop', async e => {
        e.preventDefault();
        dropZone.classList.remove('dragover');
        const files = e.dataTransfer.files;
        if (files.length === 1) {
            const file = files[0];
            let folderPath = file.path;
            if (!folderPath && window.electronAPI.getFilePath) {
                folderPath = window.electronAPI.getFilePath(file);
            }
            await scanFolder(folderPath);
        } else {
            alert("Chỉ hỗ trợ kéo 1 thư mục mẹ vào");
        }
    });

    async function scanFolder(folderPath) {
        const result = await window.electronAPI.scanDirectory(folderPath);
        if (!result.success) {
            alert("Lỗi: " + result.error);
            return;
        }
        
        stagedItems = result.items;
        renderStagedItems();
    }

    function renderStagedItems() {
        stagingTbody.innerHTML = '';
        if (stagedItems.length === 0) {
            stagingTbody.innerHTML = '<tr><td colspan="6" class="table-empty">Không tìm thấy thư mục con nào phù hợp</td></tr>';
            btnDeployBulk.disabled = true;
            return;
        }
        
        stagedItems.forEach(item => {
            const tr = document.createElement('tr');
            
            // Git status
            const iconTd = document.createElement('td');
            iconTd.style.textAlign = 'center';
            iconTd.innerHTML = item.hasGit ? '<span title="Đã có Git origin! Có thể sẽ ghi đè" style="color:var(--warning);font-size:16px;">⚠️</span>' : '<span style="color:var(--success);font-size:16px;">✅</span>';
            
            // Original folder
            const origTd = document.createElement('td');
            origTd.textContent = item.name;
            
            // Target name
            const nameTd = document.createElement('td');
            const nameInput = document.createElement('input');
            nameInput.type = 'text';
            nameInput.value = item.name;
            nameInput.onchange = (e) => { item.targetName = e.target.value; };
            item.targetName = item.name;
            nameTd.appendChild(nameInput);
            
            // Privacy
            const privTd = document.createElement('td');
            privTd.style.textAlign = 'center';
            const privCheck = document.createElement('input');
            privCheck.type = 'checkbox';
            privCheck.checked = false; // default false = public
            privCheck.onchange = (e) => { item.isPrivate = e.target.checked; };
            item.isPrivate = false;
            privTd.appendChild(privCheck);
            
            // Perms
            const permTd = document.createElement('td');
            const permSel = document.createElement('select');
            ['pull', 'push', 'admin'].forEach(p => {
                const op = document.createElement('option');
                op.value = p; op.textContent = p.toUpperCase();
                permSel.appendChild(op);
            });
            permSel.onchange = (e) => { item.permission = e.target.value; };
            item.permission = 'pull';
            permTd.appendChild(permSel);
            
            // Action
            const actTd = document.createElement('td');
            actTd.style.textAlign = 'center';
            const delBtn = document.createElement('button');
            delBtn.innerHTML = '❌';
            delBtn.style.background = 'none'; delBtn.style.border = 'none'; delBtn.style.cursor = 'pointer';
            delBtn.style.fontSize = '14px';
            delBtn.onclick = () => {
                stagedItems = stagedItems.filter(i => i.id !== item.id);
                renderStagedItems();
            };
            actTd.appendChild(delBtn);
            
            tr.append(iconTd, origTd, nameTd, privTd, permTd, actTd);
            stagingTbody.appendChild(tr);
        });
        
        btnDeployBulk.disabled = false;
    }

    btnDeployBulk.addEventListener('click', async () => {
        const token = inputToken.value.trim();
        const org = inputOrg.value.trim();
        const teamName = inputTeamName.value.trim();
        const autoIgnore = checkAutoIgnore.checked;
        
        if(!token || !org) { alert("Vui lòng nhập Token và Organization ở tab Auto Creator trước"); return; }
        if(!teamName) { alert("Chưa chọn Team đích"); return; }
        if(stagedItems.length === 0) return;
        
        btnDeployBulk.disabled = true;
        bulkProgressWrapper.style.display = 'flex';
        
        try {
            let total = stagedItems.length;
            let p = 0;
            
            bulkStatusText.textContent = `Đang thiết lập Team ${teamName}...`;
            const teamResult = await window.electronAPI.githubCreateTeam(token, org, teamName);
            let teamSlug = '';
            if (teamResult.success) {
                teamSlug = teamResult.slug;
            } else {
                teamSlug = teamName.toLowerCase().replace(/[^a-z0-9]+/g, '-');
            }
            
            for (const item of stagedItems) {
                p++;
                bulkProgressFill.style.width = Math.round((p/total)*100) + '%';
                bulkStatusText.textContent = `Deploying ${item.targetName} (${p}/${total})...`;
                
                // Prompt if exist git conflict
                if (item.hasGit) {
                    const choice = await window.electronAPI.promptOverwrite(item.targetName);
                    if (choice === 'cancel') {
                        addLogEntry('warn', 'Người dùng hủy toàn bộ quá trình do xung đột Git');
                        throw new Error("Người dùng hủy lệnh deploy");
                    }
                    if (choice === 'skip') {
                        addLogEntry('info', `Đã bỏ qua thư mục ${item.targetName}`);
                        continue;
                    }
                }
                
                await window.electronAPI.githubCreateRepo(token, org, item.targetName, item.isPrivate);
                await window.electronAPI.githubAddRepoToTeam(token, org, teamSlug, item.targetName, item.permission);
                
                const res = await window.electronAPI.gitPushFolder({
                    folderPath: item.fullPath,
                    token,
                    org,
                    repoName: item.targetName,
                    autoIgnore
                });
                
                if (!res.success) {
                    addLogEntry('error', `Lỗi git sync ${item.targetName}: ${res.error}`);
                } else {
                    addLogEntry('success', `Đã đẩy xong code ${item.targetName}`);
                }
            }
            
            bulkStatusText.textContent = "Deploy hoàn tất!";
            alert("Hoàn tất quá trình Bulk Deploy!");
        } catch (e) {
            bulkStatusText.textContent = "Lỗi trong quá trình Deploy";
            addLogEntry('error', `Lỗi Bulk Deploy: ${e.message}`);
        }
        
        btnDeployBulk.disabled = false;
    });
});