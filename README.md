# 🚀 GitHub Session Creator

<p align="center">
  <img src="assets/icon.png" alt="Logo" width="120" />
</p>

<p align="center">
  <strong>Công cụ Desktop tự động tạo Teams & Repositories cho GitHub Organization</strong>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/platform-Windows-blue?style=flat-square&logo=windows" />
  <img src="https://img.shields.io/badge/electron-35.x-47848F?style=flat-square&logo=electron" />
  <img src="https://img.shields.io/badge/license-ISC-green?style=flat-square" />
</p>

---

## ✨ Tính năng

- 🖥️ **Giao diện Desktop hiện đại** — Dark mode, Glassmorphism, micro-animations
- 🔐 **Lưu trữ cấu hình an toàn** — Token & Organization được ghi nhớ trên máy
- 📊 **Tiến trình trực quan** — Progress bar và Console log theo thời gian thực
- ⚡ **Tự động phát hiện** — Nhận diện SESSION tiếp theo cần tạo
- 📦 **Portable** — Chỉ cần 1 file `.exe`, không cần cài đặt
- 🚢 **Bulk Deployer** — Kéo thả thư mục, tự động tạo repo & push code hàng loạt

---

## 📥 Tải về & Sử dụng

### Cách nhanh (Khuyến nghị)

👉 Tải file **`GitHubSessionCreator.exe`** tại trang [**Releases**](https://github.com/KienPhan1109/GitHub-Session-Creator/releases/latest) và chạy trực tiếp — không cần cài đặt.

> **Lưu ý:** Windows Defender có thể cảnh báo vì app chưa được ký số (code signing). Nhấn **"More info" → "Run anyway"** để bỏ qua.

### Cách chạy từ Source Code

```bash
# 1. Clone repo
git clone https://github.com/KienPhan1109/GitHub-Session-Creator.git
cd GitHub-Session-Creator

# 2. Cài đặt dependencies
npm install

# 3. Chạy app
npm start
```

---

## 🛠️ Hướng dẫn sử dụng

### Tab 1 — Auto Creator

Tự động tạo **Team + Repos** theo cấu trúc SESSION.

1. **Mở app** → Nhập **GitHub Personal Access Token** và **Organization Name**
2. Nhấn **"Lưu cấu hình"** để app ghi nhớ cho lần sau
3. Nhấn **"Test kết nối"** để xác minh Token hợp lệ
4. Cấu hình:
   - **Bắt đầu từ SESSION**: Số thứ tự session bắt đầu (app sẽ tự phát hiện)
   - **Số lượng SESSION**: Số session muốn tạo
   - **Exercises / SESSION**: Số bài tập mỗi session
5. Nhấn **"Bắt đầu tạo"** và theo dõi tiến trình

### Tab 2 — Bulk Deployer

Đẩy code hàng loạt từ máy tính lên GitHub Organization.

1. Chọn hoặc tạo **Team** đích
2. **Kéo & thả** thư mục mẹ chứa các project con vào ô Drop Zone
3. Chỉnh sửa tên repo đích, quyền truy cập (PULL / PUSH / ADMIN), chế độ Private
4. Bật **Auto .gitignore** nếu muốn tự động thêm template `.gitignore`
5. Nhấn **"Deploy All"** — app sẽ tạo repo, add vào team, và push code tự động

---

### Cách tạo GitHub Token

1. Truy cập [GitHub Settings → Tokens](https://github.com/settings/tokens)
2. Chọn **"Generate new token (classic)"**
3. Cấp quyền: `repo`, `admin:org`, `write:org`, `read:org`
4. Copy token và dán vào app

---

## 📋 Mỗi SESSION tạo gì?

| Thành phần | Tên | Mô tả |
|---|---|---|
| **Team** | `SESSION-XX` | Team trong Organization |
| **Repos** | `SESSION-XX-Exercise_01` ... `Exercise_NN` | Repo bài tập |
| **Repo** | `SESSION-XX-GeneralPractice` | Repo thực hành chung |

> Tất cả repos được tự động add vào Team tương ứng với quyền **READ**.

**Ví dụ:** Với `SESSION-03` và 5 exercises, app sẽ tạo:

```
SESSION-03                  ← Team
SESSION-03-Exercise_01      ← Repo
SESSION-03-Exercise_02      ← Repo
SESSION-03-Exercise_03      ← Repo
SESSION-03-Exercise_04      ← Repo
SESSION-03-Exercise_05      ← Repo
SESSION-03-GeneralPractice  ← Repo
```

---

## 📁 Cấu trúc dự án

```
GitHub-Session-Creator/
├── 📁 assets/
│   └── icon.png                          # Logo app
├── 📁 src/
│   ├── 📁 main/
│   │   ├── main.js                       # Electron main process
│   │   ├── preload.js                    # IPC bridge (contextBridge)
│   │   ├── github-api.js                 # GitHub REST API module
│   │   └── 📁 constants/
│   │       └── gitignore-template.js     # Template .gitignore tự động
│   └── 📁 renderer/
│       ├── index.html                    # Giao diện chính
│       ├── style.css                     # Styling (dark mode, glassmorphism)
│       └── renderer.js                   # UI logic (Auto Creator + Bulk Deployer)
├── 📁 release/
│   └── GitHubSessionCreator.exe          # File .exe portable
├── .gitignore
├── package.json
└── README.md
```

---

## 🔧 Build lại file .exe

```bash
# Build cho Windows (portable .exe)
npm run build
```

File output sẽ nằm tại thư mục `dist/`.

Để copy vào `release/`:

```bash
copy "dist\GitHub Session Creator 1.0.0.exe" "release\GitHubSessionCreator.exe"
```

---

## ⚙️ Công nghệ sử dụng

| Công nghệ | Vai trò |
|---|---|
| [Electron](https://www.electronjs.org/) | Desktop app framework |
| [Axios](https://axios-http.com/) | HTTP client cho GitHub API |
| [electron-store](https://github.com/sindresorhus/electron-store) | Lưu trữ cấu hình local |
| [electron-builder](https://www.electron.build/) | Đóng gói `.exe` portable |

---

## 📌 Lịch sử phiên bản

| Phiên bản | Ngày | Thay đổi |
|---|---|---|
| **v1.0.0** | 21/04/2026 | 🎉 Phiên bản đầu tiên — Auto Creator: tạo Sessions/Repos, lưu cấu hình, đóng gói `.exe` |
| **v1.1.0** | 25/05/2026 | 🚢 Bulk Deployer — Kéo thả thư mục, tạo repo & push code hàng loạt, auto `.gitignore` |

---

## 👨‍💻 Người phát triển

<table align="center">
  <tr>
    <td align="center">
      <a href="https://github.com/KienPhan1109">
        <img src="https://github.com/KienPhan1109.png" width="100" style="border-radius:50%" alt="KienPhan1109" />
        <br />
        <sub><b>Kien Phan</b></sub>
      </a>
      <br />
      <a href="https://github.com/KienPhan1109">@KienPhan1109</a>
    </td>
  </tr>
</table>
