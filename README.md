<div align="center">

# 🏙️ CitizenFix Platform

### Nền Tảng Civic-Tech Báo Cáo Sự Cố Hạ Tầng Đô Thị

[![Next.js](https://img.shields.io/badge/Next.js-14-black?style=for-the-badge&logo=next.js)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.3-blue?style=for-the-badge&logo=typescript)](https://www.typescriptlang.org/)
[![Node.js](https://img.shields.io/badge/Node.js-18+-green?style=for-the-badge&logo=node.js)](https://nodejs.org/)
[![Docker](https://img.shields.io/badge/Docker-Ready-2496ED?style=for-the-badge&logo=docker)](https://www.docker.com/)
[![SQL Server](https://img.shields.io/badge/SQL_Server-2022-CC2927?style=for-the-badge&logo=microsoft-sql-server)](https://www.microsoft.com/sql-server)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg?style=for-the-badge)](https://opensource.org/licenses/MIT)

**Kết nối người dân và chính quyền để xây dựng đô thị hoàn hảo**

[🚀 Demo](#-quick-start) • [📖 Tài liệu](#-cấu-trúc-dự-án) • [🛠️ Cài đặt](#️-cài-đặt) • [📱 Tính năng](#-tính-năng-chính)

</div>

---

## 📋 Giới Thiệu

**CitizenFix** là nền tảng civic-tech hiện đại cho phép người dân báo cáo các sự cố hạ tầng đô thị (ổ gà, đèn hỏng, ngập nước...) và theo dõi quá trình xử lý từ các cơ quan chức năng.

### ✨ Tính Năng Chính

| Người dân | Cơ quan quản lý |
|-----------|-----------------|
| 📱 Báo cáo sự cố với ảnh/video | 📊 Dashboard thống kê real-time |
| 📍 Định vị GPS tự động | 🗺️ Bản đồ phân bố sự cố |
| 🔔 Theo dõi tiến độ xử lý | 📋 Phân công & quản lý tổ chức |
| 🏆 Tích điểm, xếp hạng cống hiến | 📈 Báo cáo hiệu suất xử lý |
| 💬 Nhận phản hồi từ cơ quan | 👥 Quản lý nhân viên |

---

## 🚀 Quick Start

### Yêu Cầu Hệ Thống

- **Node.js** v18+ ([Download](https://nodejs.org/))
- **Docker Desktop** ([Download](https://www.docker.com/products/docker-desktop/))
- **Git** (khuyên dùng)

### 🔧 Cài Đặt

```bash
# 1. Clone repository
git clone https://github.com/nphu211206/citizenfix-monorepo.git
cd citizenfix-monorepo

# 2. Cài đặt tất cả (tự động: dependencies + database + migrations + seed data)
npm run setup

# 3. Chạy ứng dụng
npm run dev
```

### 🌐 Truy Cập

| Service | URL | Mô tả |
|---------|-----|-------|
| 🖥️ **Web App** | http://localhost:3000 | Giao diện người dùng |
| ⚡ **API** | http://localhost:4000 | Backend API |
| 📚 **API Docs** | http://localhost:4000/api-docs | Swagger Documentation |

### 🔑 Tài Khoản Demo

| Vai trò | Email | Mật khẩu |
|---------|-------|----------|
| 👑 Admin | `admin@citizenfix.vn` | `Admin@123` |
| 👷 Staff | `staff1.gtvt@gov.vn` | `123456` |

---

## 🏗️ Cấu Trúc Dự Án

```
citizenfix-monorepo/
├── 📁 apps/
│   ├── 🎨 frontend/          # Next.js 14 + Tailwind CSS + Framer Motion
│   └── ⚙️ backend/           # Express + TypeScript + Swagger
├── 📁 packages/
│   └── 🗄️ db/                # Database migrations & schemas
├── 📁 infra/
│   └── 🐳 docker/            # Docker Compose configs
└── 📄 package.json           # Monorepo workspace config
```

### 🛠️ Tech Stack

<table>
<tr>
<td align="center" width="96">
<img src="https://skillicons.dev/icons?i=nextjs" width="48" height="48" alt="Next.js" />
<br>Next.js 14
</td>
<td align="center" width="96">
<img src="https://skillicons.dev/icons?i=ts" width="48" height="48" alt="TypeScript" />
<br>TypeScript
</td>
<td align="center" width="96">
<img src="https://skillicons.dev/icons?i=tailwind" width="48" height="48" alt="Tailwind" />
<br>Tailwind CSS
</td>
<td align="center" width="96">
<img src="https://skillicons.dev/icons?i=express" width="48" height="48" alt="Express" />
<br>Express.js
</td>
<td align="center" width="96">
<img src="https://skillicons.dev/icons?i=docker" width="48" height="48" alt="Docker" />
<br>Docker
</td>
</tr>
</table>

---

## 📜 Các Lệnh NPM

| Lệnh | Mô tả |
|------|-------|
| `npm run setup` | 🔧 Cài đặt hoàn chỉnh (lần đầu) |
| `npm run dev` | ▶️ Chạy Frontend + Backend |
| `npm run dev:frontend` | 🎨 Chỉ chạy Frontend |
| `npm run dev:backend` | ⚙️ Chỉ chạy Backend |
| `npm run db:up` | 🐳 Bật Docker Database |
| `npm run db:down` | ⏹️ Tắt Docker Database |
| `npm run db:migrate` | 📊 Chạy migrations |
| `npm run db:seed` | 🌱 Thêm dữ liệu mẫu |
| `npm run db:reset` | ⚠️ Reset toàn bộ database |
| `npm run build` | 📦 Build production |
| `npm run lint` | 🔍 Kiểm tra code style |

---

## 📱 Screenshots

<details>
<summary>📸 Xem Screenshots</summary>

### Trang chủ
> Giao diện hiện đại với ULTRA PRO effects

### Dashboard Admin
> Command Center với thống kê real-time

### Quản lý báo cáo
> Glassmorphism UI với animations mượt mà

</details>

---

## 🤝 Đóng Góp

Mọi đóng góp đều được chào đón! Vui lòng:

1. Fork repository
2. Tạo branch mới (`git checkout -b feature/AmazingFeature`)
3. Commit changes (`git commit -m 'Add AmazingFeature'`)
4. Push to branch (`git push origin feature/AmazingFeature`)
5. Mở Pull Request

---

## 📄 License

Dự án được phân phối dưới giấy phép **MIT**. Xem file [LICENSE](LICENSE) để biết thêm chi tiết.

---

<div align="center">

**Made with ❤️ by CitizenFix Team**

⭐ Nếu dự án hữu ích, hãy cho một Star nhé!

</div>
